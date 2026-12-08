import React, { useEffect, useState } from "react";
import {
  Activity,
  Coins,
  CreditCard,
  LogOut,
  Shield,
  Trophy,
  Users,
} from "lucide-react";
import { api } from "./api";
import {
  AdminOverview,
  PlayerCard,
  Tournament,
  TransactionRecord,
  User,
} from "./types";

type Tab = "overview" | "users" | "tournaments" | "cards" | "transactions";

export default function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("fv_admin_token")
  );
  const [tab, setTab] = useState<Tab>("overview");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [cards, setCards] = useState<PlayerCard[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  // Tournament creation form
  const [tName, setTName] = useState("");
  const [tType, setTType] = useState("weekly_cup");
  const [tEntry, setTEntry] = useState(1500);
  const [tPrizeGems, setTPrizeGems] = useState(500);

  // Card creation form
  const [cName, setCName] = useState("");
  const [cPos, setCPos] = useState("ST");
  const [cRating, setCRating] = useState(85);
  const [cRarity, setCRarity] = useState("Elite");
  const [cAbility, setCAbility] = useState("Power Shot");

  const loadData = async () => {
    try {
      const [ov, us, tr, cd, tx] = await Promise.all([
        api.getOverview(),
        api.getUsers(),
        api.getTournaments(),
        api.getCards(),
        api.getTransactions(),
      ]);
      setOverview(ov);
      setUsers(us);
      setTournaments(tr);
      setCards(cd);
      setTransactions(tx);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load admin data");
    }
  };

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.login(username, password);
      if (res.user.role !== "admin") {
        setError("Staff admin role required");
        return;
      }
      localStorage.setItem("fv_admin_token", res.access_token);
      setToken(res.access_token);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fv_admin_token");
    setToken(null);
  };

  const handleGrant = async (userId: number) => {
    await api.grantRewards(userId, 10000, 250, 200, "Admin Dashboard Bonus");
    await loadData();
  };

  const handleToggleBan = async (userId: number) => {
    await api.toggleBan(userId);
    await loadData();
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim()) return;
    await api.createTournament({
      name: tName,
      tournament_type: tType,
      entry_fee_coins: Number(tEntry),
      prize_gems: Number(tPrizeGems),
      prize_coins: 25000,
      max_participants: 16,
    });
    setTName("");
    await loadData();
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    await api.createCard({
      name: cName,
      nationality: "International",
      position: cPos,
      rating: Number(cRating),
      rarity: cRarity,
      pace: 85,
      shooting: 84,
      passing: 82,
      dribbling: 85,
      defending: 60,
      physical: 80,
      style: "All-Rounder",
      special_ability: cAbility,
      price_coins: cRating >= 85 ? 0 : 12000,
      price_gems: cRating >= 85 ? 500 : 0,
    });
    setCName("");
    await loadData();
  };

  if (!token) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <form
          onSubmit={handleLogin}
          className="card"
          style={{ width: 380, display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div className="brand" style={{ border: "none", padding: 0, margin: 0 }}>
            FOOTBALL<span>VERSE</span> ADMIN
          </div>
          <p style={{ color: "var(--muted)", fontSize: 13, margin: 0 }}>
            Sign in with staff credentials to manage players, tournaments & economy.
          </p>
          {error && (
            <div className="badge badge-red" style={{ padding: "8px 12px", borderRadius: 8 }}>
              {error}
            </div>
          )}
          <input
            className="input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn" type="submit" style={{ padding: "12px" }}>
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          FOOTBALL<span>VERSE</span>
        </div>
        <button
          className={`nav-btn ${tab === "overview" ? "active" : ""}`}
          onClick={() => setTab("overview")}
        >
          <Activity size={17} /> Overview
        </button>
        <button
          className={`nav-btn ${tab === "users" ? "active" : ""}`}
          onClick={() => setTab("users")}
        >
          <Users size={17} /> Players & Clubs
        </button>
        <button
          className={`nav-btn ${tab === "tournaments" ? "active" : ""}`}
          onClick={() => setTab("tournaments")}
        >
          <Trophy size={17} /> Tournaments
        </button>
        <button
          className={`nav-btn ${tab === "cards" ? "active" : ""}`}
          onClick={() => setTab("cards")}
        >
          <Shield size={17} /> Player Cards
        </button>
        <button
          className={`nav-btn ${tab === "transactions" ? "active" : ""}`}
          onClick={() => setTab("transactions")}
        >
          <CreditCard size={17} /> Economy & Ledger
        </button>
        <div style={{ marginTop: "auto" }}>
          <button className="nav-btn" onClick={handleLogout} style={{ width: "100%" }}>
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="header">
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>
              {tab === "overview" && "Live Operations Overview"}
              {tab === "users" && "Players & Club Managers"}
              {tab === "tournaments" && "Tournaments & Weekly Cups"}
              {tab === "cards" && "Player Card Catalog"}
              {tab === "transactions" && "Payments & Transaction Ledger"}
            </h1>
          </div>
          <button className="btn btn-secondary" onClick={loadData}>
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="badge badge-red" style={{ marginBottom: 16, padding: "10px 14px" }}>
            {error}
          </div>
        )}

        {tab === "overview" && overview && (
          <>
            <div className="kpi-grid">
              <div className="card">
                <div className="kpi-label">Registered Players</div>
                <div className="kpi-value">{overview.total_users}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Active Clubs</div>
                <div className="kpi-value">{overview.total_clubs}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Matches Played</div>
                <div className="kpi-value">{overview.total_matches}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Open Tournaments</div>
                <div className="kpi-value">{overview.active_tournaments}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Coins in Circulation</div>
                <div className="kpi-value" style={{ color: "var(--gold)" }}>
                  {overview.total_coins_circulation.toLocaleString()}
                </div>
              </div>
              <div className="card">
                <div className="kpi-label">Gems in Circulation</div>
                <div className="kpi-value" style={{ color: "var(--cyan)" }}>
                  {overview.total_gems_circulation.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Recent Validated Matches</h3>
              <table className="table-wrap">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Mode</th>
                    <th>Opponent</th>
                    <th>Score</th>
                    <th>Coins Rewarded</th>
                    <th>ELO Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recent_matches.map((m) => (
                    <tr key={m.id}>
                      <td>#{m.id}</td>
                      <td>
                        <span className="badge badge-gold">{m.mode.toUpperCase()}</span>
                      </td>
                      <td>{m.away_club_name}</td>
                      <td>
                        <strong>
                          {m.home_score} - {m.away_score}
                        </strong>
                      </td>
                      <td>+{m.coins_rewarded}</td>
                      <td>{m.elo_delta >= 0 ? `+${m.elo_delta}` : m.elo_delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "users" && (
          <div className="card">
            <table className="table-wrap">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Country</th>
                  <th>ELO</th>
                  <th>Coins</th>
                  <th>Gems</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td>
                      <strong>{u.username}</strong>{" "}
                      <span style={{ color: "var(--muted)", fontSize: 12 }}>({u.role})</span>
                    </td>
                    <td>{u.country}</td>
                    <td>{u.elo_rating}</td>
                    <td style={{ color: "var(--gold)" }}>{u.coins.toLocaleString()}</td>
                    <td style={{ color: "var(--cyan)" }}>{u.gems.toLocaleString()}</td>
                    <td>
                      {u.is_banned ? (
                        <span className="badge badge-red">Banned</span>
                      ) : (
                        <span className="badge badge-green">Active</span>
                      )}
                    </td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <button className="btn" onClick={() => handleGrant(u.id)}>
                        <Coins size={13} style={{ verticalAlign: "middle" }} /> +10k / +250
                      </button>
                      {u.role !== "admin" && (
                        <button
                          className="btn btn-danger"
                          onClick={() => handleToggleBan(u.id)}
                        >
                          {u.is_banned ? "Unban" : "Ban"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "tournaments" && (
          <>
            <form className="card" onSubmit={handleCreateTournament} style={{ marginBottom: 20 }}>
              <h3 style={{ marginTop: 0 }}>Create Tournament / League</h3>
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Tournament Name"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                />
                <select
                  className="input"
                  value={tType}
                  onChange={(e) => setTType(e.target.value)}
                >
                  <option value="weekly_cup">Weekly Cup</option>
                  <option value="club_league">Club League</option>
                </select>
                <input
                  className="input"
                  type="number"
                  placeholder="Entry Fee (Coins)"
                  value={tEntry}
                  onChange={(e) => setTEntry(Number(e.target.value))}
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Prize (Gems)"
                  value={tPrizeGems}
                  onChange={(e) => setTPrizeGems(Number(e.target.value))}
                />
              </div>
              <button className="btn" type="submit">
                Launch Tournament
              </button>
            </form>

            <div className="card">
              <table className="table-wrap">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Entry Fee</th>
                    <th>Prize Pool</th>
                    <th>Participants</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tournaments.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.name}</strong>
                      </td>
                      <td>{t.tournament_type}</td>
                      <td>{t.entry_fee_coins.toLocaleString()} Coins</td>
                      <td>
                        {t.prize_gems} Gems + {t.prize_coins.toLocaleString()} Coins
                      </td>
                      <td>
                        {t.participant_count} / {t.max_participants}
                      </td>
                      <td>
                        <span className="badge badge-green">{t.status.toUpperCase()}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "cards" && (
          <>
            <form className="card" onSubmit={handleCreateCard} style={{ marginBottom: 20 }}>
              <h3 style={{ marginTop: 0 }}>Add Player Card</h3>
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Player Name"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                />
                <select className="input" value={cPos} onChange={(e) => setCPos(e.target.value)}>
                  {["GK", "LB", "CB", "RB", "CM", "CAM", "LW", "RW", "ST"].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  type="number"
                  min={50}
                  max={99}
                  value={cRating}
                  onChange={(e) => setCRating(Number(e.target.value))}
                />
                <select
                  className="input"
                  value={cRarity}
                  onChange={(e) => setCRarity(e.target.value)}
                >
                  {["Bronze", "Silver", "Gold", "Elite", "Icon", "Legend"].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  className="input"
                  value={cAbility}
                  onChange={(e) => setCAbility(e.target.value)}
                >
                  {["None", "Power Shot", "Speed Burst", "Precision Pass", "Defensive Wall"].map(
                    (a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    )
                  )}
                </select>
              </div>
              <button className="btn" type="submit">
                Publish Card
              </button>
            </form>

            <div className="card">
              <table className="table-wrap">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Pos</th>
                    <th>OVR</th>
                    <th>Rarity</th>
                    <th>Ability</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name}</strong>
                      </td>
                      <td>{c.position}</td>
                      <td>
                        <strong>{c.rating}</strong>
                      </td>
                      <td>
                        <span className="badge badge-gold">{c.rarity}</span>
                      </td>
                      <td>{c.special_ability}</td>
                      <td>
                        {c.price_gems > 0
                          ? `${c.price_gems} Gems`
                          : `${c.price_coins.toLocaleString()} Coins`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "transactions" && (
          <div className="card">
            <table className="table-wrap">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User ID</th>
                  <th>Currency</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>#{tx.id}</td>
                    <td>User #{tx.user_id}</td>
                    <td>{tx.currency.toUpperCase()}</td>
                    <td
                      style={{
                        color: tx.amount >= 0 ? "var(--green)" : "var(--red)",
                        fontWeight: 700,
                      }}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                    </td>
                    <td>{tx.balance_after.toLocaleString()}</td>
                    <td>{tx.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
