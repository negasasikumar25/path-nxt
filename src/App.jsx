import { useState, useEffect, useRef, useCallback } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────
const NODES = {
  entrance: { id: "entrance", label: "Main Entrance", x: 400, y: 520, type: "entrance", icon: "🚪" },
  library: { id: "library", label: "Central Library", x: 200, y: 320, type: "academic", icon: "📚" },
  cafeteria: { id: "cafeteria", label: "Cafeteria", x: 600, y: 400, type: "food", icon: "🍽️" },
  lab_cs: { id: "lab_cs", label: "CS Lab", x: 160, y: 180, type: "lab", icon: "💻" },
  lab_physics: { id: "lab_physics", label: "Physics Lab", x: 350, y: 140, type: "lab", icon: "🔬" },
  hostel_a: { id: "hostel_a", label: "Hostel A", x: 700, y: 200, type: "hostel", icon: "🏠" },
  hostel_b: { id: "hostel_b", label: "Hostel B", x: 760, y: 340, type: "hostel", icon: "🏠" },
  admin: { id: "admin", label: "Admin Block", x: 420, y: 260, type: "admin", icon: "🏛️" },
  auditorium: { id: "auditorium", label: "Auditorium", x: 580, y: 170, type: "event", icon: "🎭" },
  medical: { id: "medical", label: "Medical Centre", x: 280, y: 460, type: "health", icon: "🏥" },
  sports: { id: "sports", label: "Sports Complex", x: 660, y: 500, type: "sports", icon: "⚽" },
  parking: { id: "parking", label: "Parking", x: 500, y: 570, type: "utility", icon: "🅿️" },
  junction1: { id: "junction1", label: "", x: 300, y: 380, type: "junction", icon: "" },
  junction2: { id: "junction2", label: "", x: 500, y: 300, type: "junction", icon: "" },
  junction3: { id: "junction3", label: "", x: 580, y: 420, type: "junction", icon: "" },
};

const EDGES = [
  ["entrance", "medical", 3], ["entrance", "parking", 2], ["entrance", "junction1", 4],
  ["junction1", "library", 3], ["junction1", "medical", 2], ["junction1", "junction2", 3],
  ["junction2", "admin", 2], ["junction2", "lab_physics", 4], ["junction2", "auditorium", 4],
  ["junction2", "junction3", 2], ["junction3", "cafeteria", 2], ["junction3", "sports", 3],
  ["library", "lab_cs", 2], ["library", "admin", 3], ["admin", "lab_physics", 3],
  ["auditorium", "hostel_a", 3], ["hostel_a", "hostel_b", 2], ["hostel_b", "cafeteria", 3],
  ["parking", "sports", 2], ["parking", "entrance", 2],
];

const LANGS = {
  en: { name: "English", search: "Search destination...", from: "From", to: "To", navigate: "Navigate", ar: "AR Mode", faculty: "Faculty Finder", clear: "Clear Route", offline: "Offline", finding: "Finding path...", steps: "Navigation Steps", eta: "ETA", min: "min", distance: "Distance", m: "m", welcome: "Welcome to PathNxt", subtitle: "AI-Powered Smart Campus Navigation" },
  hi: { name: "हिंदी", search: "गंतव्य खोजें...", from: "से", to: "तक", navigate: "नेविगेट करें", ar: "AR मोड", faculty: "फैकल्टी फाइंडर", clear: "मार्ग साफ करें", offline: "ऑफलाइन", finding: "रास्ता खोज रहे हैं...", steps: "नेविगेशन चरण", eta: "अनुमानित समय", min: "मिनट", distance: "दूरी", m: "मी", welcome: "PathNxt में आपका स्वागत है", subtitle: "AI-संचालित स्मार्ट कैंपस नेविगेशन" },
  ta: { name: "தமிழ்", search: "இலக்கை தேடுங்கள்...", from: "இருந்து", to: "வரை", navigate: "வழிசெலுத்து", ar: "AR பயன்முறை", faculty: "ஆசிரியர் கண்டுபிடிப்பு", clear: "வழியை அழி", offline: "ஆஃப்லைன்", finding: "பாதை கண்டுபிடிக்கிறது...", steps: "வழிசெலுத்தல் படிகள்", eta: "மதிப்பிடப்பட்ட நேரம்", min: "நிமிடம்", distance: "தூரம்", m: "மீ", welcome: "PathNxt-க்கு வரவேற்கிறோம்", subtitle: "AI-இயக்கப்படும் ஸ்மார்ட் கேம்பஸ் வழிகாட்டி" },
  de: { name: "Deutsch", search: "Ziel suchen...", from: "Von", to: "Nach", navigate: "Navigieren", ar: "AR-Modus", faculty: "Dozenten-Finder", clear: "Route löschen", offline: "Offline", finding: "Pfad wird gesucht...", steps: "Navigationsschritte", eta: "Geschätzte Zeit", min: "Min", distance: "Entfernung", m: "m", welcome: "Willkommen bei PathNxt", subtitle: "KI-gestützte Campus-Navigation" },
};

const FACULTY = [
  { name: "Dr. Aisha Patel", dept: "Computer Science", room: "CS Lab", status: "available", avatar: "👩‍🏫" },
  { name: "Prof. Raj Kumar", dept: "Physics", room: "Physics Lab", status: "in-meeting", avatar: "👨‍🔬" },
  { name: "Dr. Sarah Chen", dept: "Administration", room: "Admin Block", status: "available", avatar: "👩‍💼" },
  { name: "Prof. Mohan Das", dept: "Mathematics", room: "Library", status: "away", avatar: "👨‍🏫" },
];

const TYPE_COLORS = {
  academic: "#4ade80", lab: "#60a5fa", hostel: "#f59e0b", food: "#f97316",
  admin: "#a78bfa", health: "#f43f5e", sports: "#22d3ee", event: "#e879f9",
  entrance: "#34d399", utility: "#94a3b8", junction: "#334155",
};

// ─── Dijkstra ─────────────────────────────────────────────────────────────────
function dijkstra(nodes, edges, start, end) {
  const graph = {};
  Object.keys(nodes).forEach(n => graph[n] = []);
  edges.forEach(([a, b, w]) => { graph[a].push([b, w]); graph[b].push([a, w]); });

  const dist = {}, prev = {}, visited = new Set();
  Object.keys(nodes).forEach(n => { dist[n] = Infinity; prev[n] = null; });
  dist[start] = 0;

  while (true) {
    let u = null;
    Object.keys(dist).forEach(n => { if (!visited.has(n) && (u === null || dist[n] < dist[u])) u = n; });
    if (!u || dist[u] === Infinity || u === end) break;
    visited.add(u);
    graph[u].forEach(([v, w]) => { if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } });
  }

  const path = [];
  let cur = end;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  return { path: path[0] === start ? path : [], cost: dist[end] };
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function PathNxt() {
  const [lang, setLang] = useState("en");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [route, setRoute] = useState(null);
  const [finding, setFinding] = useState(false);
  const [tab, setTab] = useState("map"); // map | ar | faculty
  const [arStep, setArStep] = useState(0);
  const [pulse, setPulse] = useState(null);
  const [offlineMode, setOfflineMode] = useState(false);
  const [fromSearch, setFromSearch] = useState("");
  const [toSearch, setToSearch] = useState("");
  const [showFromDrop, setShowFromDrop] = useState(false);
  const [showToDrop, setShowToDrop] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [animProgress, setAnimProgress] = useState(0);
  const svgRef = useRef(null);
  const t = LANGS[lang];

  const namedNodes = Object.values(NODES).filter(n => n.type !== "junction");

  const filteredFrom = namedNodes.filter(n => n.label.toLowerCase().includes(fromSearch.toLowerCase()));
  const filteredTo = namedNodes.filter(n => n.label.toLowerCase().includes(toSearch.toLowerCase()));

  const navigate = useCallback(() => {
    if (!from || !to || from === to) return;
    setFinding(true);
    setRoute(null);
    setAnimProgress(0);
    setTimeout(() => {
      const result = dijkstra(NODES, EDGES, from, to);
      setRoute(result);
      setFinding(false);
      setPulse(to);
      setTimeout(() => setPulse(null), 2000);
      // Animate path
      let p = 0;
      const interval = setInterval(() => {
        p += 2;
        setAnimProgress(Math.min(p, 100));
        if (p >= 100) clearInterval(interval);
      }, 20);
    }, 1200);
  }, [from, to]);

  // AR step advance
  useEffect(() => {
    if (tab !== "ar" || !route?.path?.length) return;
    setArStep(0);
    const iv = setInterval(() => setArStep(s => Math.min(s + 1, route.path.length - 1)), 2000);
    return () => clearInterval(iv);
  }, [tab, route]);

  const getPathSegments = () => {
    if (!route?.path?.length) return [];
    return route.path.slice(0, -1).map((id, i) => {
      const a = NODES[id], b = NODES[route.path[i + 1]];
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
  };

  const totalDist = route ? route.cost * 50 : 0;
  const eta = route ? Math.ceil(route.cost * 0.8) : 0;

  return (
    <div style={{ fontFamily: "'Syne', 'DM Sans', sans-serif", background: "#030712", minHeight: "100vh", color: "#e2e8f0", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0f172a; } ::-webkit-scrollbar-thumb { background: #1e40af; border-radius: 2px; }
        .node-dot { cursor: pointer; transition: all .2s; }
        .node-dot:hover { filter: brightness(1.4) drop-shadow(0 0 8px currentColor); }
        @keyframes pulse-ring { 0%{r:12;opacity:.8} 100%{r:28;opacity:0} }
        @keyframes dash { to { stroke-dashoffset: 0; } }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes glow { 0%,100%{opacity:.5} 50%{opacity:1} }
        @keyframes scanline { 0%{top:0} 100%{top:100%} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .btn { cursor: pointer; border: none; transition: all .2s; }
        .btn:hover { transform: translateY(-1px); }
        .btn:active { transform: translateY(0); }
        .tab-btn { background: transparent; border: none; cursor: pointer; padding: 8px 16px; font-family: inherit; font-size: 13px; font-weight: 600; letter-spacing: .5px; transition: all .2s; border-radius: 6px; }
        .tab-btn.active { background: #1d4ed8; color: #fff; }
        .tab-btn:not(.active) { color: #64748b; }
        .tab-btn:not(.active):hover { color: #94a3b8; background: #0f172a; }
        input { background: #0f172a; border: 1px solid #1e293b; color: #e2e8f0; font-family: inherit; padding: 10px 14px; border-radius: 8px; width: 100%; outline: none; font-size: 14px; transition: border-color .2s; }
        input:focus { border-color: #1d4ed8; }
        .dropdown { position: absolute; top: 100%; left: 0; right: 0; background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; z-index: 50; max-height: 180px; overflow-y: auto; margin-top: 4px; }
        .drop-item { padding: 9px 14px; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 8px; transition: background .15s; }
        .drop-item:hover { background: #1e293b; }
        .ar-overlay { position: relative; background: #000; border-radius: 12px; overflow: hidden; aspect-ratio: 16/9; }
        .scanline { position: absolute; left: 0; right: 0; height: 2px; background: linear-gradient(90deg,transparent,rgba(96,165,250,.6),transparent); animation: scanline 3s linear infinite; pointer-events: none; }
        .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; }
        @keyframes stepIn { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
        .step-item { animation: stepIn .3s ease forwards; }
      `}</style>

      {/* Header */}
      <header style={{ padding: "16px 24px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#030712" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#1d4ed8,#7c3aed)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, animation: "float 3s ease-in-out infinite" }}>🧭</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, fontFamily: "Syne", letterSpacing: "-0.5px", background: "linear-gradient(90deg,#60a5fa,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PathNxt</div>
            <div style={{ fontSize: 10, color: "#475569", letterSpacing: "1.5px", textTransform: "uppercase", fontWeight: 600 }}>Smart Campus AI</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Offline toggle */}
          <button className="btn" onClick={() => setOfflineMode(!offlineMode)} style={{ padding: "6px 12px", borderRadius: 6, background: offlineMode ? "#14532d" : "#1e293b", color: offlineMode ? "#4ade80" : "#64748b", fontSize: 12, fontFamily: "inherit", fontWeight: 600, border: `1px solid ${offlineMode ? "#15803d" : "#334155"}` }}>
            {offlineMode ? "📶 " : "📡 "}{t.offline}
          </button>
          {/* Language */}
          <select value={lang} onChange={e => setLang(e.target.value)} style={{ background: "#0f172a", border: "1px solid #1e293b", color: "#94a3b8", padding: "6px 10px", borderRadius: 6, fontSize: 12, fontFamily: "inherit", cursor: "pointer", outline: "none" }}>
            {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden", height: "calc(100vh - 68px)" }}>
        {/* Sidebar */}
        <aside style={{ width: 300, borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column", padding: 16, gap: 12, overflow: "auto", background: "#030712" }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 4, background: "#0a0f1a", borderRadius: 8, padding: 4 }}>
            {["map", "ar", "faculty"].map(t2 => (
              <button key={t2} className={`tab-btn ${tab === t2 ? "active" : ""}`} onClick={() => setTab(t2)} style={{ flex: 1, fontSize: 11 }}>
                {t2 === "map" ? "🗺 Map" : t2 === "ar" ? "🔮 " + t.ar : "👤 " + t.faculty}
              </button>
            ))}
          </div>

          {tab === "faculty" ? (
            <FacultyPanel faculty={FACULTY} nodes={NODES} setFrom={setFrom} setTo={setTo} setFromSearch={setFromSearch} setToSearch={setToSearch} />
          ) : (
            <>
              {/* From */}
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 11, color: "#475569", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>{t.from}</div>
                <input placeholder={t.search} value={fromSearch} onChange={e => { setFromSearch(e.target.value); setShowFromDrop(true); }} onFocus={() => setShowFromDrop(true)} onBlur={() => setTimeout(() => setShowFromDrop(false), 150)} />
                {showFromDrop && fromSearch && (
                  <div className="dropdown">
                    {filteredFrom.map(n => (
                      <div key={n.id} className="drop-item" onMouseDown={() => { setFrom(n.id); setFromSearch(n.label); setShowFromDrop(false); }}>
                        <span>{n.icon}</span><span>{n.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* To */}
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 11, color: "#475569", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>{t.to}</div>
                <input placeholder={t.search} value={toSearch} onChange={e => { setToSearch(e.target.value); setShowToDrop(true); }} onFocus={() => setShowToDrop(true)} onBlur={() => setTimeout(() => setShowToDrop(false), 150)} />
                {showToDrop && toSearch && (
                  <div className="dropdown">
                    {filteredTo.map(n => (
                      <div key={n.id} className="drop-item" onMouseDown={() => { setTo(n.id); setToSearch(n.label); setShowToDrop(false); }}>
                        <span>{n.icon}</span><span>{n.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Navigate btn */}
              <button className="btn" onClick={navigate} disabled={!from || !to || finding} style={{ padding: "12px", borderRadius: 10, background: (!from || !to) ? "#1e293b" : "linear-gradient(135deg,#1d4ed8,#7c3aed)", color: (!from || !to) ? "#475569" : "#fff", fontFamily: "Syne", fontWeight: 700, fontSize: 15, letterSpacing: "0.5px", width: "100%" }}>
                {finding ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin .8s linear infinite" }}></span>{t.finding}</span> : `🧭 ${t.navigate}`}
              </button>

              {route && (
                <button className="btn" onClick={() => { setRoute(null); setFrom(""); setTo(""); setFromSearch(""); setToSearch(""); }} style={{ padding: "8px", borderRadius: 8, background: "#1e293b", color: "#94a3b8", fontFamily: "inherit", fontSize: 13, width: "100%" }}>✕ {t.clear}</button>
              )}

              {/* Stats */}
              {route?.path?.length > 0 && (
                <div style={{ display: "flex", gap: 8 }}>
                  <div className="card" style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 4 }}>{t.eta}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "Syne", color: "#60a5fa" }}>{eta}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{t.min}</div>
                  </div>
                  <div className="card" style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 4 }}>{t.distance}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "Syne", color: "#a78bfa" }}>{totalDist}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{t.m}</div>
                  </div>
                </div>
              )}

              {/* Steps */}
              {route?.path?.length > 0 && (
                <div className="card" style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10, fontWeight: 700 }}>{t.steps}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {route.path.filter(id => NODES[id].type !== "junction").map((id, i, arr) => (
                      <div key={id} className="step-item" style={{ animationDelay: `${i * 60}ms`, display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: i === 0 ? "#1d4ed8" : i === arr.length - 1 ? "#7c3aed" : "#1e293b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, border: i === 0 || i === arr.length - 1 ? "none" : "1px solid #334155" }}>
                          {NODES[id].icon || "📍"}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: i === 0 ? "#60a5fa" : i === arr.length - 1 ? "#a78bfa" : "#e2e8f0" }}>{NODES[id].label}</div>
                          {i < arr.length - 1 && <div style={{ fontSize: 10, color: "#475569" }}>↓ continue ahead</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legend */}
              <div className="card">
                <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 8, fontWeight: 700 }}>Legend</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" }}>
                  {Object.entries(TYPE_COLORS).filter(([k]) => k !== "junction").map(([type, color]) => (
                    <div key={type} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#64748b" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }}></div>
                      <span style={{ textTransform: "capitalize" }}>{type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>

        {/* Main */}
        <main style={{ flex: 1, overflow: "hidden", position: "relative", background: "#030712" }}>
          {tab === "ar" ? (
            <ARView route={route} arStep={arStep} nodes={NODES} t={t} />
          ) : (
            <MapView
              nodes={NODES} edges={EDGES} route={route} from={from} to={to}
              pulse={pulse} hoveredNode={hoveredNode} setHoveredNode={setHoveredNode}
              animProgress={animProgress} svgRef={svgRef}
              setFrom={setFrom} setTo={setTo} setFromSearch={setFromSearch} setToSearch={setToSearch}
              t={t}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ─── Map View ─────────────────────────────────────────────────────────────────
function MapView({ nodes, edges, route, from, to, pulse, hoveredNode, setHoveredNode, animProgress, svgRef, setFrom, setTo, setFromSearch, setToSearch, t }) {
  const pathSegs = route?.path?.length ? route.path.slice(0, -1).map((id, i) => {
    const a = nodes[id], b = nodes[route.path[i + 1]];
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  }) : [];

  const totalLen = pathSegs.reduce((acc, s) => acc + Math.hypot(s.x2 - s.x1, s.y2 - s.y1), 0);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* Grid background */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.06 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#60a5fa" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      <svg ref={svgRef} viewBox="50 100 850 530" style={{ width: "100%", height: "100%" }}>
        {/* Campus boundary */}
        <rect x="80" y="120" width="810" height="500" rx="20" fill="#0a0f1a" stroke="#1e293b" strokeWidth="1.5" />
        <text x="460" y="155" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="700" letterSpacing="3" fontFamily="Syne">CAMPUS MAP</text>

        {/* Green areas */}
        <ellipse cx="450" cy="370" rx="80" ry="50" fill="#0d2010" opacity="0.6" />
        <ellipse cx="320" cy="250" rx="40" ry="25" fill="#0d2010" opacity="0.5" />

        {/* Edges */}
        {edges.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
            stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        ))}
        {edges.map(([a, b], i) => (
          <line key={`r${i}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
            stroke="#0f172a" strokeWidth="3" strokeLinecap="round" strokeDasharray="4,6" />
        ))}

        {/* Route highlight */}
        {pathSegs.map((s, i) => {
          const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
          return (
            <g key={i}>
              <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#3b82f6" strokeWidth="10" strokeLinecap="round" opacity="0.2" />
              <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="url(#routeGrad)" strokeWidth="5" strokeLinecap="round"
                strokeDasharray={len} strokeDashoffset={len * (1 - animProgress / 100)}
                style={{ transition: "stroke-dashoffset 0.05s linear" }} />
            </g>
          );
        })}

        <defs>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
          {Object.entries(TYPE_COLORS).map(([type, color]) => (
            <radialGradient key={type} id={`grad_${type}`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor={color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={color} stopOpacity="0.5" />
            </radialGradient>
          ))}
        </defs>

        {/* Nodes */}
        {Object.values(nodes).map(n => {
          if (n.type === "junction") return (
            <circle key={n.id} cx={n.x} cy={n.y} r={4} fill="#1e293b" stroke="#334155" strokeWidth={1} />
          );
          const isFrom = n.id === from, isTo = n.id === to;
          const isHov = hoveredNode === n.id;
          const isPulse = pulse === n.id;
          const isOnRoute = route?.path?.includes(n.id);
          const color = TYPE_COLORS[n.type] || "#94a3b8";

          return (
            <g key={n.id} className="node-dot" onClick={() => {
              if (!from) { setFrom(n.id); setFromSearch(n.label); }
              else if (!to && n.id !== from) { setTo(n.id); setToSearch(n.label); }
            }} onMouseEnter={() => setHoveredNode(n.id)} onMouseLeave={() => setHoveredNode(null)}>
              {isPulse && <circle cx={n.x} cy={n.y} r={12} fill="none" stroke={color} strokeWidth={2} style={{ animation: "pulse-ring 1s ease-out 3" }} />}
              {(isFrom || isTo) && <circle cx={n.x} cy={n.y} r={22} fill={color} opacity={0.15} />}
              {isOnRoute && !isFrom && !isTo && <circle cx={n.x} cy={n.y} r={18} fill="#3b82f6" opacity={0.1} />}

              <circle cx={n.x} cy={n.y} r={isFrom || isTo ? 20 : isHov ? 18 : 16} fill={`url(#grad_${n.type})`} stroke={isFrom ? "#60a5fa" : isTo ? "#a78bfa" : isOnRoute ? "#3b82f6" : "#1e293b"} strokeWidth={isFrom || isTo ? 2.5 : 1.5} />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={isFrom || isTo ? 16 : 14}>{n.icon}</text>

              {(isHov || isFrom || isTo || isOnRoute) && (
                <g>
                  <rect x={n.x - 45} y={n.y + 23} width={90} height={20} rx={4} fill="#0f172a" stroke={isFrom ? "#1d4ed8" : isTo ? "#7c3aed" : "#1e293b"} strokeWidth={1} />
                  <text x={n.x} y={n.y + 36} textAnchor="middle" fontSize={9} fontWeight="600" fill={isFrom ? "#60a5fa" : isTo ? "#a78bfa" : "#94a3b8"} fontFamily="Syne">{n.label.length > 12 ? n.label.slice(0, 12) + "…" : n.label}</text>
                </g>
              )}

              {isFrom && <text x={n.x + 18} y={n.y - 14} fontSize={9} fontWeight="800" fill="#60a5fa" fontFamily="Syne">FROM</text>}
              {isTo && <text x={n.x + 18} y={n.y - 14} fontSize={9} fontWeight="800" fill="#a78bfa" fontFamily="Syne">TO</text>}
            </g>
          );
        })}

        {/* Instructions */}
        {!from && (
          <g>
            <rect x="300" y="590" width="310" height="28" rx="8" fill="#0f172a" stroke="#1e293b" />
            <text x="455" y="608" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="DM Sans">👆 Click a node to set FROM, then click TO</text>
          </g>
        )}
      </svg>
    </div>
  );
}

// ─── AR View ──────────────────────────────────────────────────────────────────
function ARView({ route, arStep, nodes, t }) {
  const path = route?.path?.filter(id => nodes[id].type !== "junction") || [];
  const current = path[arStep];
  const next = path[arStep + 1];

  const mockScene = [
    { type: "building", x: "20%", w: "200px", h: "140px", color: "#1a1f2e", label: "Block A" },
    { type: "building", x: "55%", w: "160px", h: "100px", color: "#151a27", label: "Block B" },
    { type: "path", y: "65%", w: "100%", h: "18%" },
    { type: "tree", x: "42%", size: 50 },
    { type: "tree", x: "10%", size: 40 },
    { type: "tree", x: "75%", size: 45 },
  ];

  return (
    <div style={{ padding: 24, height: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 13, color: "#475569", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase" }}>🔮 Augmented Reality Navigation</div>
      <div className="ar-overlay" style={{ flex: 1 }}>
        <div className="scanline"></div>

        {/* Fake AR scene */}
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg,#0a1628 0%,#0f2040 30%,#1a3060 65%,#2a3a50 65%)", position: "relative" }}>
          {/* Sky gradient */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#000810 0%,#001428 50%,transparent 100%)", pointerEvents: "none" }}></div>

          {/* Stars */}
          {[...Array(30)].map((_, i) => (
            <div key={i} style={{ position: "absolute", width: 1.5, height: 1.5, background: "#fff", borderRadius: "50%", left: `${(i * 37) % 100}%`, top: `${(i * 23) % 55}%`, opacity: 0.4 + Math.random() * 0.4, animation: `glow ${1 + Math.random() * 2}s ease-in-out infinite ${Math.random()}s` }}></div>
          ))}

          {/* Buildings */}
          <div style={{ position: "absolute", left: "12%", bottom: "32%", width: 200, height: 130, background: "linear-gradient(180deg,#1a2744,#0f1a2f)", borderTop: "2px solid #1e3a6e" }}>
            {[...Array(4)].map((_, i) => <div key={i} style={{ position: "absolute", width: 18, height: 14, background: i % 2 === 0 ? "#f59e0b22" : "#1e293b", border: "1px solid #1e3a6e", left: 12 + i * 28, top: 16 }}></div>)}
            <div style={{ position: "absolute", bottom: -1, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "#334155", fontWeight: 700, letterSpacing: "1px" }}>MAIN BLOCK</div>
          </div>
          <div style={{ position: "absolute", right: "14%", bottom: "32%", width: 140, height: 90, background: "linear-gradient(180deg,#1d2b42,#0d1520)", borderTop: "2px solid #1e3a6e" }}></div>

          {/* Ground / path */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "35%", background: "linear-gradient(180deg,#1e3550,#0a1830)" }}>
            <div style={{ position: "absolute", left: "35%", right: "35%", top: 0, bottom: 0, background: "linear-gradient(180deg,#1d4ed840,#1d4ed810)", borderLeft: "2px dashed #1d4ed880", borderRight: "2px dashed #1d4ed880" }}></div>
          </div>

          {/* AR Arrow overlay */}
          {current && (
            <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
              <div style={{ fontSize: 48, filter: "drop-shadow(0 0 20px #60a5fa)", animation: "float 1.5s ease-in-out infinite" }}>⬆</div>
            </div>
          )}

          {/* AR HUD */}
          <div style={{ position: "absolute", top: 12, left: 12, right: 12, display: "flex", justifyContent: "space-between" }}>
            <div style={{ background: "rgba(0,0,0,.7)", border: "1px solid #1d4ed860", borderRadius: 8, padding: "6px 12px", backdropFilter: "blur(4px)" }}>
              <div style={{ fontSize: 9, color: "#60a5fa80", letterSpacing: "2px", textTransform: "uppercase" }}>Location</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#60a5fa", fontFamily: "Syne" }}>{current ? nodes[current]?.label : "—"}</div>
            </div>
            <div style={{ background: "rgba(0,0,0,.7)", border: "1px solid #7c3aed60", borderRadius: 8, padding: "6px 12px", backdropFilter: "blur(4px)" }}>
              <div style={{ fontSize: 9, color: "#a78bfa80", letterSpacing: "2px", textTransform: "uppercase" }}>Next</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#a78bfa", fontFamily: "Syne" }}>{next ? nodes[next]?.label : "Destination"}</div>
            </div>
          </div>

          {/* Progress bar */}
          {path.length > 0 && (
            <div style={{ position: "absolute", bottom: 12, left: 12, right: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginBottom: 4 }}>
                <span>Step {arStep + 1} of {path.length}</span>
                <span>{Math.round((arStep / Math.max(path.length - 1, 1)) * 100)}%</span>
              </div>
              <div style={{ height: 3, background: "#1e293b", borderRadius: 2 }}>
                <div style={{ height: "100%", width: `${(arStep / Math.max(path.length - 1, 1)) * 100}%`, background: "linear-gradient(90deg,#1d4ed8,#7c3aed)", borderRadius: 2, transition: "width .5s ease" }}></div>
              </div>
            </div>
          )}

          {!route && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 40, opacity: 0.3 }}>🔮</div>
              <div style={{ color: "#475569", fontSize: 13, fontWeight: 600 }}>Set a route to start AR navigation</div>
            </div>
          )}

          {/* Corner decorations */}
          {["tl", "tr", "bl", "br"].map(corner => (
            <div key={corner} style={{ position: "absolute", width: 20, height: 20, borderColor: "#60a5fa40", borderStyle: "solid", borderWidth: corner.includes("t") ? "2px 0 0 0" : "0 0 2px 0", ...(corner.includes("l") ? { left: 8, borderLeftWidth: 2 } : { right: 8, borderRightWidth: 2 }), ...(corner.includes("t") ? { top: 8 } : { bottom: 8 }) }}></div>
          ))}
        </div>
      </div>

      {/* AR Steps list */}
      {path.length > 0 && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {path.map((id, i) => (
            <div key={id} style={{ flexShrink: 0, padding: "8px 14px", borderRadius: 8, background: i === arStep ? "linear-gradient(135deg,#1d4ed8,#7c3aed)" : "#0f172a", border: `1px solid ${i === arStep ? "transparent" : "#1e293b"}`, fontSize: 12, fontWeight: 600, color: i === arStep ? "#fff" : i < arStep ? "#334155" : "#64748b", display: "flex", alignItems: "center", gap: 6, transition: "all .3s" }}>
              <span>{nodes[id].icon}</span><span>{nodes[id].label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Faculty Panel ─────────────────────────────────────────────────────────────
function FacultyPanel({ faculty, nodes, setFrom, setTo, setFromSearch, setToSearch }) {
  const [search, setSearch] = useState("");
  const filtered = faculty.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.dept.toLowerCase().includes(search.toLowerCase()));
  const statusColor = { available: "#4ade80", "in-meeting": "#f59e0b", away: "#f43f5e" };

  const navigate = (f) => {
    const roomNode = Object.values(nodes).find(n => n.label === f.room);
    if (roomNode) { setTo(roomNode.id); setToSearch(roomNode.label); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <input placeholder="Search faculty..." value={search} onChange={e => setSearch(e.target.value)} />
      {filtered.map((f, i) => (
        <div key={i} className="card" style={{ cursor: "pointer", transition: "border-color .2s" }} onMouseEnter={e => e.currentTarget.style.borderColor = "#1d4ed8"} onMouseLeave={e => e.currentTarget.style.borderColor = "#1e293b"}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#1e293b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{f.avatar}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", fontFamily: "Syne" }}>{f.name}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>{f.dept}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>📍 {f.room}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor[f.status], boxShadow: `0 0 6px ${statusColor[f.status]}` }}></div>
                <span style={{ fontSize: 10, color: statusColor[f.status], textTransform: "capitalize", fontWeight: 600 }}>{f.status}</span>
              </div>
              <button onClick={() => navigate(f)} style={{ padding: "4px 10px", borderRadius: 6, background: "#1d4ed8", color: "#fff", border: "none", cursor: "pointer", fontSize: 11, fontFamily: "Syne", fontWeight: 700 }}>Navigate</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}