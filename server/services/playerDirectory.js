/**
 * Builds the public read-only Players directory from public username records and
 * challenge-ranked personal best scores. This is NOT the admin user listing.
 * Each challenge is a separate competition; raw scores are never compared
 * across different games or challenges.
 */
function buildPlayerDirectory(users, rankedScores) {
  const players = new Map(users.map((user) => [String(user._id), {
    id: String(user._id),
    username: user.username,
    challengesPlayed: 0,
    firstPlaceFinishes: 0,
    bestRank: null,
  }]));

  // Score has a unique index on (userId, challengeId), so one score represents
  // one distinct challenge played by that user.
  for (const score of rankedScores) {
    const player = players.get(String(score.userId));
    if (!player || !Number.isInteger(score.rank) || score.rank < 1) continue;
    player.challengesPlayed += 1;
    if (score.rank === 1) player.firstPlaceFinishes += 1;
    player.bestRank = player.bestRank === null
      ? score.rank
      : Math.min(player.bestRank, score.rank);
  }

  return Array.from(players.values()).sort((a, b) =>
    a.username.localeCompare(b.username) || a.id.localeCompare(b.id));
}

/** Standard competition ranking: 1, 2, 2, 4 for descending scores. */
function rankLeaderboard(scores) {
  let previousValue;
  let rank = 0;
  return scores.map((score, index) => {
    if (index === 0 || score.value !== previousValue) rank = index + 1;
    previousValue = score.value;
    return { ...score, rank };
  });
}

module.exports = { buildPlayerDirectory, rankLeaderboard };
