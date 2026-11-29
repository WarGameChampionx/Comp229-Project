"use strict";

const mongoose = require("mongoose");
const User = require("../models/User");
const Game = require("../models/Game");
const Challenge = require("../models/Challenge");
const Score = require("../models/Score");

// Explicit opt-in is required even when a DELETE endpoint is called directly.
function requireCascadeConfirmation(req, res) {
  if (req.query.confirmCascade !== "true") {
    res.status(400).json({
      message: "Confirm permanent deletion of the record and all related scores with confirmCascade=true."
    });
    return false;
  }
  return true;
}

function notFound(message) {
  const error = new Error(message);
  error.status = 404;
  return error;
}

function conflict(message) {
  const error = new Error(message);
  error.status = 409;
  return error;
}

// MongoDB transactions require Atlas or a replica set. All related writes
// commit together; errors cause the entire set of deletes to roll back.
async function cascadeDeleteUser(userId) {
  const session = await mongoose.startSession();
  let deletedScores = 0;
  try {
    await session.withTransaction(async () => {
      const user = await User.findById(userId).session(session);
      if (!user) throw notFound("User not found");

      // Game.createdBy is a required reference. Do not leave orphaned games.
      if (await Game.exists({ createdBy: userId }).session(session)) {
        throw conflict("This user created games. Reassign or delete those games before deleting the user.");
      }

      const scores = await Score.deleteMany({ userId }, { session });
      deletedScores = scores.deletedCount;
      await User.deleteOne({ _id: userId }, { session });
    });
  } finally {
    await session.endSession();
  }
  return { deletedScores };
}

async function cascadeDeleteChallenge(challengeId) {
  const session = await mongoose.startSession();
  let deletedScores = 0;
  try {
    await session.withTransaction(async () => {
      const challenge = await Challenge.findById(challengeId).session(session);
      if (!challenge) throw notFound("Challenge not found");
      const scores = await Score.deleteMany({ challengeId }, { session });
      deletedScores = scores.deletedCount;
      await Challenge.deleteOne({ _id: challengeId }, { session });
    });
  } finally {
    await session.endSession();
  }
  return { deletedScores };
}

async function cascadeDeleteGame(gameId) {
  const session = await mongoose.startSession();
  let deletedScores = 0;
  let deletedChallenges = 0;
  try {
    await session.withTransaction(async () => {
      const game = await Game.findById(gameId).session(session);
      if (!game) throw notFound("Game not found");

      const challenges = await Challenge.find({ gameId }).select("_id").session(session);
      const challengeIds = challenges.map(challenge => challenge._id);
      const scores = await Score.deleteMany({ challengeId: { $in: challengeIds } }, { session });
      deletedScores = scores.deletedCount;
      const challengeResult = await Challenge.deleteMany({ gameId }, { session });
      deletedChallenges = challengeResult.deletedCount;
      await Game.deleteOne({ _id: gameId }, { session });
    });
  } finally {
    await session.endSession();
  }
  return { deletedChallenges, deletedScores };
}

module.exports = {
  requireCascadeConfirmation,
  cascadeDeleteUser,
  cascadeDeleteChallenge,
  cascadeDeleteGame
};
