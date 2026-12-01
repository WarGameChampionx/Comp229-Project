const test = require("node:test");
const assert = require("node:assert/strict");
const { buildPlayerDirectory, rankLeaderboard } = require("../services/playerDirectory");

test("competition ranking shares ties and skips positions", () => {
  const ranked = rankLeaderboard([
    { value: 9000 }, { value: 8500 }, { value: 8500 }, { value: 7200 },
  ]);
  assert.deepEqual(ranked.map((item) => item.rank), [1, 2, 2, 4]);
});

test("player summary counts challenges and tied first-place finishes", () => {
  const users = [
    { _id: "u1", username: "Alice", email: "hidden@example.com" },
    { _id: "u2", username: "Bob" },
    { _id: "u3", username: "NoScores" },
  ];
  const rankedScores = [
    { userId: "u1", rank: 1 },  // including shared first place
    { userId: "u2", rank: 1 },
    { userId: "u1", rank: 1 },  // another challenge
    { userId: "u1", rank: 3 },
    { userId: "u2", rank: 2 },
  ];
  const result = buildPlayerDirectory(users, rankedScores);
  assert.deepEqual(result[0], {
    id: "u1", username: "Alice", challengesPlayed: 3,
    firstPlaceFinishes: 2, bestRank: 1,
  });
  assert.equal(result[1].challengesPlayed, 2);
  assert.equal(result[1].firstPlaceFinishes, 1);
  assert.equal(result[2].challengesPlayed, 0);
  assert.equal(result[2].bestRank, null);
  assert.equal(JSON.stringify(result).includes("hidden@example.com"), false);
});

test("orphaned score records are ignored", () => {
  const result = buildPlayerDirectory(
    [{ _id: "u1", username: "Alice" }],
    [{ userId: "deleted-user", rank: 1 }, { userId: "u1", rank: 2 }],
  );
  assert.equal(result[0].challengesPlayed, 1);
  assert.equal(result[0].bestRank, 2);
});
