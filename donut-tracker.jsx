import { useState, useEffect, useCallback } from "react";

const API_BASE = "https://api.donutsmp.net/v1";
const API_KEY  = "9d61cb31b71d4cceae3ae18af0091cb0";
const BOT_URL  = "https://discord.com/oauth2/authorize?client_id=1504103425313345626&permissions=8&integration_type=0&scope=bot";
const HEADERS  = { "Authorization": API_KEY, "Content-Type": "application/json" };

const LEADERBOARD_TYPES = [
  { key: "money",        label: "Money" },
  { key: "kills",        label: "Kills" },
  { key: "deaths",       label: "Deaths" },
  { key: "playtime",     label: "Playtime" },
  { key: "mobskilled",   label: "Mobs Killed" },
  { key: "brokenblocks", label: "Blocks Broken" },
  { key: "placedblocks", label: "Blocks Placed" },
  { key: "shards",       label: "Shards" },
  { key: "sell",         label: "Sell" },
  { key: "shop",         label: "Shop" },
];

function fmtNum(n) {
  if (n === undefined || n === null) return "—";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + "K";
  return Number(n).toLocaleString();
}

function fmtTime(seconds) {
  if (!seconds) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function Avatar({ name, size = 36 }) {
  return (
    <img
      src={`https://mc-heads.net/avatar/${encodeURIComponent(name)}/${size}`}
      alt={name}
      style={{ width: size, height: size, borderRadius: 6, imageRendering: "pixelated", flexShrink: 0 }}
      onError={e => { e.target.style.display = "none"; }}
    />
  );
}

function StatCard({ label, value }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 10, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 4,
    }}>
      <span style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
      <span style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "'Space Mono', monospace" }}>{value}</span>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "3rem", color: "#f97316" }}>
      <svg width="32" height="32" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="3"
          strokeDasharray="50 26" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate"
            from="0 16 16" to="360 16 16" dur="0.8s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return (
    <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
      borderRadius: 10, padding: "1rem 1.25rem", color: "#f87171", margin: "1rem 0" }}>
      ⚠ {msg}
    </div>
  );
}

// ── Contact/tip banner shown at the very top of every page ──
function ContactBanner() {
  return (
    <div style={{
      background: "rgba(249,115,22,0.07)",
      borderBottom: "1px solid rgba(249,115,22,0.18)",
      padding: "9px 1.5rem",
      textAlign: "center",
      fontSize: 13,
      color: "#aaa",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      flexWrap: "wrap",
    }}>
      <span>💬 Want to tip or get a professional bot?</span>
      <span style={{ color: "#f97316", fontWeight: 700 }}>Contact .exe007a on Discord</span>
    </div>
  );
}

function BotButton({ size = "normal" }) {
  const small = size === "small";
  return (
    <a href={BOT_URL} target="_blank" rel="noreferrer" style={{
      display: "inline-flex", alignItems: "center", gap: small ? 5 : 7,
      background: "#5865f2", borderRadius: small ? 8 : 9,
      padding: small ? "6px 13px" : "10px 20px",
      color: "#fff", textDecoration: "none", fontWeight: 700,
      fontSize: small ? 13 : 14, whiteSpace: "nowrap", flexShrink: 0,
    }}>
      🤖 {small ? "+ Add Bot" : "+ Add Discord Bot"}
    </a>
  );
}

// ─── HOME ────────────────────────────────────────────────────────────────────
function HomePage({ navigate }) {
  const [query, setQuery] = useState("");
  const suggestions = ["DrDonutt", "Dream", "Technoblade", "xQc"];

  function handleSearch(e) {
    e.preventDefault();
    if (query.trim()) navigate("stats", query.trim());
  }

  return (
    <div style={{ textAlign: "center", padding: "4rem 1rem 3rem" }}>
      <span style={{ display: "inline-block", color: "#f97316", fontSize: 12, fontWeight: 700,
        letterSpacing: 3, textTransform: "uppercase", marginBottom: 14 }}>
        DonutSMP Tracker
      </span>

      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.4rem)", fontWeight: 800, color: "#fff",
        margin: 0, lineHeight: 1.15, fontFamily: "'Space Mono', monospace" }}>
        Track every<br /><span style={{ color: "#f97316" }}>DonutSMP</span> player.
      </h1>

      <p style={{ color: "#777", fontSize: 16, maxWidth: 480, margin: "16px auto 0" }}>
        Stats, Auction House prices, leaderboards. Java &amp; Bedrock usernames supported.
      </p>

      <form onSubmit={handleSearch} style={{ maxWidth: 480, margin: "2.5rem auto 1.25rem", display: "flex", gap: 10 }}>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Enter player username…"
          style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(249,115,22,0.35)",
            borderRadius: 10, padding: "12px 16px", color: "#fff", fontSize: 15, outline: "none" }} />
        <button type="submit" style={{ background: "#f97316", border: "none", borderRadius: 10,
          padding: "12px 22px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
          Search
        </button>
      </form>

      <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ color: "#444", fontSize: 13 }}>Try:</span>
        {suggestions.map(s => (
          <button key={s} onClick={() => navigate("stats", s)} style={{
            background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)",
            borderRadius: 6, padding: "3px 10px", color: "#f97316", fontSize: 13, cursor: "pointer",
          }}>{s}</button>
        ))}
      </div>

      {/* Feature cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 14, maxWidth: 700, margin: "3rem auto 0" }}>
        {[
          { icon: "👤", title: "Player Stats",   desc: "Money, kills, K/D, playtime, shards & more", page: "stats", arg: "DrDonutt" },
          { icon: "🏷️", title: "Auction House", desc: "Browse live AH listings, sort by price",      page: "auction" },
          { icon: "🏆", title: "Leaderboards",   desc: "Top players across 10 categories, live",      page: "leaderboards" },
        ].map(card => (
          <button key={card.title} onClick={() => navigate(card.page, card.arg)} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14, padding: "1.5rem 1.25rem", textAlign: "left", cursor: "pointer",
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(249,115,22,0.4)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
          >
            <div style={{ fontSize: 28, marginBottom: 10 }}>{card.icon}</div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{card.title}</div>
            <div style={{ color: "#666", fontSize: 13, lineHeight: 1.5 }}>{card.desc}</div>
          </button>
        ))}
      </div>

      {/* Bot banner */}
      <div style={{
        background: "linear-gradient(135deg, rgba(88,101,242,0.14), rgba(88,101,242,0.04))",
        border: "1px solid rgba(88,101,242,0.28)", borderRadius: 14,
        padding: "1.25rem 1.5rem", display: "flex", alignItems: "center",
        gap: 16, flexWrap: "wrap", maxWidth: 700, margin: "2.5rem auto 0", textAlign: "left",
      }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ color: "#818cf8", fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
            🤖 The best DonutSMP Giveaway &amp; Stats Bot
          </div>
          <div style={{ color: "#555", fontSize: 13 }}>
            Hosted giveaways, /stats lookup, live AH, auto leaderboards — free, zero setup.
          </div>
        </div>
        <BotButton />
      </div>
    </div>
  );
}

// ─── STATS ───────────────────────────────────────────────────────────────────
function StatsPage({ initialQuery }) {
  const [query, setQuery]       = useState(initialQuery || "");
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [searched, setSearched] = useState(initialQuery || "");

  const fetchStats = useCallback(async (name) => {
    if (!name) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await fetch(`${API_BASE}/stats/${encodeURIComponent(name)}`, { headers: HEADERS });
      if (!res.ok) throw new Error(`Player not found (${res.status})`);
      setData(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (initialQuery) fetchStats(initialQuery); }, [initialQuery, fetchStats]);

  function handleSearch(e) {
    e.preventDefault();
    if (query.trim()) { setSearched(query.trim()); fetchStats(query.trim()); }
  }

  const p = data;
  const kd = p && p.deaths > 0 ? (p.kills / p.deaths).toFixed(2) : p ? String(p.kills || 0) : null;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ color: "#fff", fontFamily: "'Space Mono',monospace", marginBottom: "1.5rem" }}>Player Stats</h2>
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, marginBottom: "1.5rem" }}>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Enter username…"
          style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(249,115,22,0.35)",
            borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14, outline: "none" }} />
        <button type="submit" style={{ background: "#f97316", border: "none", borderRadius: 10,
          padding: "11px 20px", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Search</button>
      </form>

      {loading && <Spinner />}
      {error   && <ErrorMsg msg={error} />}

      {p && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: "1.5rem",
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14, padding: "1.25rem" }}>
            <Avatar name={searched} size={64} />
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 22, fontFamily: "'Space Mono',monospace" }}>
                {p.username || searched}
              </div>
              <div style={{ color: "#333", fontSize: 12, marginTop: 2 }}>{p.uuid || ""}</div>
              <div style={{ marginTop: 8 }}>
                {p.online !== undefined && (
                  <span style={{
                    background: p.online ? "rgba(34,197,94,0.12)" : "rgba(100,100,100,0.1)",
                    border: `1px solid ${p.online ? "rgba(34,197,94,0.3)" : "rgba(100,100,100,0.2)"}`,
                    color: p.online ? "#4ade80" : "#555",
                    fontSize: 11, padding: "2px 9px", borderRadius: 20, fontWeight: 600,
                  }}>{p.online ? "● Online" : "● Offline"}</span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
            <StatCard label="Money"         value={`$${fmtNum(p.money)}`} />
            <StatCard label="Kills"         value={fmtNum(p.kills)} />
            <StatCard label="Deaths"        value={fmtNum(p.deaths)} />
            <StatCard label="K/D Ratio"     value={kd || "—"} />
            <StatCard label="Mobs Killed"   value={fmtNum(p.mobsKilled   ?? p.mobs_killed)} />
            <StatCard label="Playtime"      value={fmtTime(p.playtime)} />
            <StatCard label="Shards"        value={fmtNum(p.shards)} />
            <StatCard label="Blocks Broken" value={fmtNum(p.blocksBroken ?? p.broken_blocks)} />
            <StatCard label="Blocks Placed" value={fmtNum(p.blocksPlaced ?? p.placed_blocks)} />
            <StatCard label="Shop Sales"    value={fmtNum(p.shop)} />
          </div>
        </div>
      )}

      {!loading && !error && !p && searched && (
        <div style={{ textAlign: "center", color: "#444", padding: "3rem" }}>
          No data found for "{searched}".
        </div>
      )}
    </div>
  );
}

// ─── LOOKUP ──────────────────────────────────────────────────────────────────
function LookupPage() {
  const [query, setQuery]     = useState("");
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await fetch(`${API_BASE}/lookup/${encodeURIComponent(query.trim())}`, { headers: HEADERS });
      if (!res.ok) throw new Error(`Player not found (${res.status})`);
      setData(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ color: "#fff", fontFamily: "'Space Mono',monospace", marginBottom: "0.5rem" }}>Player Lookup</h2>
      <p style={{ color: "#555", fontSize: 14, marginBottom: "1.5rem" }}>
        Find a player by username or UUID — like the /findplayer command.
      </p>
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, marginBottom: "1.5rem" }}>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Username or UUID…"
          style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(249,115,22,0.35)",
            borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14, outline: "none" }} />
        <button type="submit" style={{ background: "#f97316", border: "none", borderRadius: 10,
          padding: "11px 20px", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Lookup</button>
      </form>

      {loading && <Spinner />}
      {error   && <ErrorMsg msg={error} />}

      {data && (
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 14, padding: "1.5rem", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Avatar name={data.username || query} size={56} />
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 20, fontFamily: "'Space Mono',monospace" }}>
                {data.username}
              </div>
              <div style={{ color: "#333", fontSize: 12, marginTop: 3 }}>{data.uuid}</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 14, display: "grid", gap: 10 }}>
            {Object.entries(data).filter(([k]) => !["username","uuid"].includes(k)).map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "#666", textTransform: "capitalize" }}>{k.replace(/_/g, " ")}</span>
                <span style={{ color: "#ddd" }}>{String(v)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AUCTION ─────────────────────────────────────────────────────────────────
function AuctionPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [search, setSearch]     = useState("");
  const [sort, setSort]         = useState("price_asc");
  const [page, setPage]         = useState(1);

  useEffect(() => {
    async function load() {
      setLoading(true); setError("");
      try {
        const res = await fetch(`${API_BASE}/auction?page=${page}`, { headers: HEADERS });
        if (!res.ok) throw new Error(`API error (${res.status})`);
        const json = await res.json();
        const arr = Array.isArray(json) ? json : (json.listings || json.data || json.auctions || []);
        setListings(arr);
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    }
    load();
  }, [page]);

  const filtered = listings
    .filter(l => {
      const name = l.item || l.itemName || l.name || l.item_name || "";
      return name.toLowerCase().includes(search.toLowerCase());
    })
    .sort((a, b) => {
      const pa = a.price || a.buyPrice || a.buy_price || 0;
      const pb = b.price || b.buyPrice || b.buy_price || 0;
      return sort === "price_asc" ? pa - pb : pb - pa;
    });

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ color: "#fff", fontFamily: "'Space Mono',monospace", marginBottom: "1.5rem" }}>Auction House</h2>
      <div style={{ display: "flex", gap: 10, marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items…"
          style={{ flex: 1, minWidth: 160, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(249,115,22,0.35)",
            borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, outline: "none" }} />
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ background: "#1a1a1c",
          border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 14px",
          color: "#ddd", fontSize: 14, cursor: "pointer" }}>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
        </select>
      </div>

      {loading && <Spinner />}
      {error   && <ErrorMsg msg={error} />}

      {!loading && !error && (
        <>
          <div style={{ color: "#444", fontSize: 13, marginBottom: 12 }}>
            {filtered.length} listing{filtered.length !== 1 ? "s" : ""}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 12 }}>
            {filtered.map((l, i) => {
              const name   = l.item || l.itemName || l.name || l.item_name || "Unknown Item";
              const price  = l.price || l.buyPrice || l.buy_price;
              const seller = l.seller || l.sellerName || l.seller_name || "";
              const qty    = l.amount || l.quantity || l.qty || 1;
              return (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, padding: "1rem", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{name}</div>
                  {qty > 1 && <div style={{ color: "#666", fontSize: 12 }}>Qty: {qty}</div>}
                  <div style={{ color: "#f97316", fontWeight: 700, fontSize: 16, fontFamily: "'Space Mono',monospace" }}>
                    ${fmtNum(price)}
                  </div>
                  {seller && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                      <Avatar name={seller} size={18} />
                      <span style={{ color: "#555", fontSize: 12 }}>{seller}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", color: "#333", padding: "3rem" }}>No listings found.</div>
          )}
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: "2rem" }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, padding: "8px 18px", color: page === 1 ? "#333" : "#ddd",
                cursor: page === 1 ? "default" : "pointer", fontSize: 14 }}>← Prev</button>
            <span style={{ color: "#555", fontSize: 14, lineHeight: "36px" }}>Page {page}</span>
            <button onClick={() => setPage(p => p + 1)}
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, padding: "8px 18px", color: "#ddd", cursor: "pointer", fontSize: 14 }}>Next →</button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── LEADERBOARDS ────────────────────────────────────────────────────────────
function LeaderboardsPage() {
  const [type, setType]       = useState("money");
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true); setError(""); setData([]);
      try {
        const res = await fetch(`${API_BASE}/leaderboard/${type}/1`, { headers: HEADERS });
        if (!res.ok) throw new Error(`API error (${res.status})`);
        const json = await res.json();
        const arr = Array.isArray(json) ? json : (json.players || json.data || json.leaderboard || []);
        setData(arr);
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    }
    load();
  }, [type]);

  const medals = ["🥇", "🥈", "🥉"];

  function renderValue(row) {
    const val = row.value ?? row.score ?? row.money ?? row.kills ?? row.amount ?? row.playtime ?? null;
    if (val === null) return "—";
    if (type === "playtime") return fmtTime(val);
    if (["money", "sell", "shop"].includes(type)) return `$${fmtNum(val)}`;
    return fmtNum(val);
  }

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ color: "#fff", fontFamily: "'Space Mono',monospace", marginBottom: "1.5rem" }}>Leaderboards</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: "1.5rem" }}>
        {LEADERBOARD_TYPES.map(t => (
          <button key={t.key} onClick={() => setType(t.key)} style={{
            background: type === t.key ? "#f97316" : "rgba(255,255,255,0.06)",
            border: `1px solid ${type === t.key ? "#f97316" : "rgba(255,255,255,0.1)"}`,
            borderRadius: 8, padding: "6px 14px",
            color: type === t.key ? "#fff" : "#777",
            fontSize: 13, fontWeight: type === t.key ? 700 : 400, cursor: "pointer",
          }}>{t.label}</button>
        ))}
      </div>

      {loading && <Spinner />}
      {error   && <ErrorMsg msg={error} />}

      {!loading && !error && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.map((row, i) => {
            const name = row.username || row.name || row.player || `#${i + 1}`;
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 12,
                background: i < 3 ? "rgba(249,115,22,0.07)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${i < 3 ? "rgba(249,115,22,0.2)" : "rgba(255,255,255,0.07)"}`,
                borderRadius: 10, padding: "10px 14px",
              }}>
                <span style={{ width: 28, textAlign: "center", fontSize: i < 3 ? 18 : 13,
                  color: i < 3 ? "#f97316" : "#444", fontWeight: 700 }}>
                  {i < 3 ? medals[i] : `#${i + 1}`}
                </span>
                <Avatar name={name} size={30} />
                <span style={{ flex: 1, color: "#ddd", fontWeight: 600, fontSize: 15 }}>{name}</span>
                <span style={{ color: "#f97316", fontWeight: 700, fontFamily: "'Space Mono',monospace", fontSize: 14 }}>
                  {renderValue(row)}
                </span>
              </div>
            );
          })}
          {data.length === 0 && (
            <div style={{ textAlign: "center", color: "#333", padding: "3rem" }}>No data available.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── APP SHELL ───────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]       = useState("home");
  const [pageArg, setPageArg] = useState(null);

  function navigate(p, arg = null) { setPage(p); setPageArg(arg); }

  const navItems = [
    { key: "stats",        label: "Stats" },
    { key: "lookup",       label: "Lookup" },
    { key: "auction",      label: "Auction" },
    { key: "leaderboards", label: "Leaderboards" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0f", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#fff" }}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      {/* ── Contact banner — very top ── */}
      <ContactBanner />

      {/* ── Navbar ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(13,13,15,0.94)", backdropFilter: "blur(14px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        padding: "0 1.25rem", display: "flex", alignItems: "center", height: 54, gap: 4,
      }}>
        <button onClick={() => navigate("home")} style={{
          background: "none", border: "none", cursor: "pointer",
          color: "#f97316", fontWeight: 800, fontSize: 16,
          fontFamily: "'Space Mono', monospace", marginRight: 18, padding: 0, flexShrink: 0,
        }}>🍩 DonutTracker</button>

        <div style={{ display: "flex", flex: 1 }}>
          {navItems.map(n => (
            <button key={n.key} onClick={() => navigate(n.key)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: page === n.key ? "#f97316" : "#666",
              fontSize: 14, fontWeight: page === n.key ? 700 : 400,
              padding: "0 10px", height: 54,
              borderBottom: page === n.key ? "2px solid #f97316" : "2px solid transparent",
            }}>{n.label}</button>
          ))}
        </div>

        <BotButton size="small" />
      </nav>

      {/* ── Page ── */}
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 1rem" }}>
        {page === "home"         && <HomePage navigate={navigate} />}
        {page === "stats"        && <StatsPage key={pageArg} initialQuery={pageArg} />}
        {page === "lookup"       && <LookupPage />}
        {page === "auction"      && <AuctionPage />}
        {page === "leaderboards" && <LeaderboardsPage />}
      </div>

      {/* ── Footer ── */}
      <footer style={{
        marginTop: "5rem", borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "2.5rem 1rem", textAlign: "center",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      }}>
        <BotButton />
        <div style={{ fontSize: 13, lineHeight: 1.9 }}>
          <span style={{ color: "#ddd" }}>
            Made and Designed by <span style={{ color: "#f97316", fontWeight: 700 }}>Wiley</span>
          </span>
          <br />
          <span style={{ color: "#333" }}>
            Unofficial fan site · Data from the DonutSMP Public API · Not affiliated with DonutSMP
          </span>
        </div>
      </footer>
    </div>
  );
}
