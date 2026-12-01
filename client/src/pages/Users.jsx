import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw, Trophy, UsersRound, Search } from "lucide-react";
import API from "../services/api";
import "./Users.css";

/** Public Players directory; administrator account management is separate. */
function Users() {
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestController = useRef(null);

  const loadPlayers = useCallback(async () => {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/users/players", { signal: controller.signal });
      if (!Array.isArray(data.players)) throw new Error("Unexpected players response");
      setPlayers(data.players);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        setError(err.response?.data?.message || err.message || "Unable to load players.");
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial load; cancel requests when navigating away.
    loadPlayers();
    return () => requestController.current?.abort();
  }, [loadPlayers]);

  const visiblePlayers = useMemo(() => players.filter((p) =>
    p.username.toLowerCase().includes(search.trim().toLowerCase())
  ), [players, search]);

  return (
    <section className="players-page">
      <div className="players-container">
        <header className="players-header">
          <UsersRound size={37} aria-hidden="true" />
          <h1>GameZone Players</h1>
          <p>Meet the GameZone community and explore player achievements.</p>
        </header>

        <div className="players-toolbar">
          <h2>Registered Players <span>({players.length})</span></h2>
          <div className="players-actions">
            <label className="players-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search players by username</span>
              <input
                type="search"
                value={search}
                placeholder="Search players..."
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <button type="button" onClick={loadPlayers} disabled={loading}>
              <RefreshCw size={17} aria-hidden="true" /> Refresh
            </button>
          </div>
        </div>

        {error && <p className="players-error" role="alert">{error}</p>}
        {loading ? (
          <p className="players-status" role="status">Loading players...</p>
        ) : !error && visiblePlayers.length === 0 ? (
          <p className="players-status">{search ? "No matching players." : "No players have registered yet."}</p>
        ) : !error && (
          <div className="players-list" aria-label="Registered players and achievements">
            {visiblePlayers.map((player) => (
              <article className="players-card" key={player.id}>
                <div className="players-avatar" aria-hidden="true">{player.username.slice(0, 2).toUpperCase()}</div>
                <div className="players-identity">
                  <h3>{player.username}</h3>
                  <span>{player.challengesPlayed} {player.challengesPlayed === 1 ? "challenge" : "challenges"} played</span>
                </div>
                <div className="players-metrics">
                  <div className="players-metric">
                    <span className="players-metric-value">
                      <Trophy size={17} aria-hidden="true" /> {player.firstPlaceFinishes}
                    </span>
                    <span className="players-metric-label">1st place {player.firstPlaceFinishes === 1 ? "finish" : "finishes"}</span>
                  </div>
                  <div className="players-metric">
                    <span className="players-metric-value">{player.bestRank === null ? "—" : `#${player.bestRank}`}</span>
                    <span className="players-metric-label">Best rank</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="players-note">
          Rankings are calculated separately for each challenge. Players with equal scores share a rank.
          No other players' private account details are displayed.
        </p>
      </div>
    </section>
  );
}

export default Users;
