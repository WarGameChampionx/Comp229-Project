const User = require("../models/User");
const Score = require("../models/Score");
const { buildPlayerDirectory } = require("../services/playerDirectory");

/**
 * GET /api/users/players — public read-only players directory.
 * Return only display names and aggregate participation statistics.
 * Never return emails, roles, passwords, hashes, or other account details.
 */
async function getPlayerDirectory(req, res, next) {
  try {
    const [users, rankedScores] = await Promise.all([
      User.find({}, "_id username").lean(),
      Score.aggregate([
        // Compute each score's rank in its own challenge, including tied scores.
        {
          $setWindowFields: {
            partitionBy: "$challengeId",
            sortBy: { value: -1 },
            output: { rank: { $rank: {} } },
          },
        },
        // No need to join games or expose scores in this summary directory.
        { $project: { _id: 0, userId: 1, rank: 1 } },
      ]),
    ]);

    const players = buildPlayerDirectory(users, rankedScores);
    res.status(200).json({ players, totalPlayers: players.length });
  } catch (error) {
    next(error);
  }
}

module.exports = { getPlayerDirectory };
