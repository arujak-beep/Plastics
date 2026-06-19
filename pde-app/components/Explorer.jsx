"use client";

import React, { useState, useMemo } from "react";

// ════════════════════════════════════════════════════════════════
// THE GROUND TRUTH — Plastic Degradation Explorer (Dashboard build)
// Five technologies. Real quantitative metrics. Recent developments.
// Figures from public reporting (2024–2026). Dimension scores are
// editorial 1–100 ratings for visual comparison, not lab values.
// ════════════════════════════════════════════════════════════════

const METHODS = [
  {
    id: "mechanical",
    name: "Mechanical Recycling",
    short: "Mechanical",
    color: "#6aa8f0",
    category: "Recycling",
    problem: "The plastic we already collect and sort",
    oneLiner: "Melt it, reshape it. The only method running at true global scale.",
    metrics: {
      processTemp: "150–280 °C",
      processTime: "Continuous (minutes)",
      throughput: "~20 Mt/yr global capacity",
      outputType: "Recycled pellets (rPET, rHDPE)",
      outputValue: "$755–1,351 /t rPET (Q4 2025, by region)",
      capex: "~$1,000 /t annual capacity",
      energyVsVirgin: "Lowest of all methods",
      co2: "Lowest process emissions",
      polymers: "Mainly PET (#1), HDPE (#2)",
      maturity: "Mature / commercial",
      yieldLoss: "Quality drops each cycle",
    },
    scores: { speed: 95, cost: 90, quality: 35, readiness: 100, environmental: 65, scalability: 85 },
    how: "Sort by polymer, wash, shred, melt, re-pelletize. No chemistry involved. The molecules stay intact but polymer chains shorten with every pass, so quality steadily falls.",
    handles: "Clean, single-polymer streams. Realistically just PET bottles and HDPE.",
    limits: "It is downcycling, not closed-loop. Contamination and mixed polymers break it. rPET runs roughly 80% above virgin PET in Europe, so economics lean on mandates and taxes, not the market.",
    players: "Thousands of incumbent processors (≈1,000+ rPET plants, ~20 Mt capacity). Banyan Nation and Recykal add traceability and standardization to informal collection in India.",
    verdict: "Circular in name. In practice it usually just delays landfill by a cycle or two.",
    stat: { big: "~9%", label: "of all plastic ever made has been recycled" },
  },
  {
    id: "enzymatic",
    name: "Enzymatic Depolymerization",
    short: "Enzymatic",
    color: "#3dd9c4",
    category: "Recycling",
    problem: "Clean PET that deserves a true closed loop",
    oneLiner: "Engineered enzymes cut PET back to monomers. Infinite loop, for one polymer.",
    metrics: {
      processTemp: "50–72 °C",
      processTime: "~10 hrs (90% depolymerized)",
      throughput: "50,000 t/yr (Carbios Longlaville, planned)",
      outputType: "Virgin-grade PET monomers",
      outputValue: "$1.51 /kg modeled (NREL 2025)",
      capex: "$4,500–5,000 /t annual capacity",
      energyVsVirgin: "30–65% lower energy than chemical routes",
      co2: "Lower than virgin; needs clean feedstock",
      polymers: "PET only (one enzyme, one bond)",
      maturity: "First commercial plant in build",
      yieldLoss: "None — true virgin-grade output",
    },
    scores: { speed: 55, cost: 55, quality: 100, readiness: 50, environmental: 80, scalability: 45 },
    how: "Engineered enzymes (the PETase lineage, FAST-PETase) hydrolyze PET into its monomers at low temperature. Those monomers rebuild into virgin-quality plastic with no quality loss.",
    handles: "PET specifically. One enzyme works on one bond type — the central constraint of the whole field.",
    limits: "No enzyme touches PE or PP, the highest-volume plastics. Needs warm, fairly clean, preprocessed feedstock. ML narrows the mutation search but needs bench data first.",
    players: "Carbios + Indorama: 50,000 t/yr plant in France, ~€230M, now H1 2028. Samsara Eco: 20,000 t/yr in Australia. Apratima Biosolutions: India, informal-stream PET, semi-rational enzyme engineering.",
    verdict: "The real closed loop — but only for one polymer, and only once it is clean.",
    stat: { big: "$1.51", label: "/kg modeled, ~19% below US virgin PET" },
  },
  {
    id: "pyrolysis",
    name: "Catalytic Pyrolysis",
    short: "Pyrolysis",
    color: "#f0a868",
    category: "Recovery",
    problem: "Mixed and dirty plastic nothing else will take",
    oneLiner: "Heat without oxygen cracks plastic back into oil-like feedstock.",
    metrics: {
      processTemp: "450–600 °C",
      processTime: "Continuous",
      throughput: "50,000 t/yr (LYB MoReTec-1, Wesseling)",
      outputType: "Pyrolysis oil + gas feedstock",
      outputValue: "$600–900 /t oil; +$200–400/t if ISCC-certified",
      capex: "High; petrochemical-scale",
      energyVsVirgin: "Energy-intensive",
      co2: "~40% lower vs virgin per some LCAs; contested",
      polymers: "PE, PP, PS, mixed; PVC excluded, PET poor fit",
      maturity: "Scaling to commercial",
      yieldLoss: "60–85% to oil; rest gas/char",
    },
    scores: { speed: 80, cost: 55, quality: 70, readiness: 75, environmental: 35, scalability: 75 },
    how: "Heat mixed plastics without oxygen, with a catalyst. Polymers crack into hydrocarbon feedstock chemically indistinguishable from crude-derived material.",
    handles: "Mixed, contaminated, multi-polymer waste that mechanical recycling rejects. Not PVC, not PET.",
    limits: "Output is feedstock, not finished plastic — much ends up burned as fuel. Margins swing with oil prices and contamination. Energy- and emissions-heavy.",
    players: "LyondellBasell MoReTec at Wesseling (50,000 t/yr). BASF, Shell, SABIC, ExxonMobil, Dow, TotalEnergies — $10B+ committed through 2030.",
    verdict: "Solves the sorting problem. Whether it is recycling or laundered incineration depends entirely on where the output goes.",
    stat: { big: "$10B+", label: "committed by petrochem majors through 2030" },
  },
  {
    id: "supercritical",
    name: "Supercritical Water",
    short: "Supercritical",
    color: "#c08ce0",
    category: "Recovery",
    problem: "The contaminated residuals every method rejects",
    oneLiner: "Water hot and pressurized enough to dissolve almost anything.",
    metrics: {
      processTemp: ">374 °C, >220 bar",
      processTime: "~25–30 min per batch",
      throughput: "20,000 t/yr first plant (Mura Teesside)",
      outputType: "Virgin-equivalent hydrocarbon feedstock",
      outputValue: "Petrochemical feedstock pricing",
      capex: "High; modular reactors (20kt, 50kt)",
      energyVsVirgin: "Claimed ~80% CO2 saving vs virgin",
      co2: "Lower than pyrolysis (no char); LCA-dependent",
      polymers: "Multilayer films, mixed, contaminated",
      maturity: "Early commercial",
      yieldLoss: "High yield, no char by-product",
    },
    scores: { speed: 60, cost: 40, quality: 75, readiness: 45, environmental: 55, scalability: 60 },
    how: "Above 374 °C and 220 bar, water becomes a near-universal solvent. It cracks multilayer films, contaminated composites, and mixed waste into hydrocarbon feedstock in ~25 minutes, with no char.",
    handles: "The roughly 20% of global plastic waste classed as hard-to-recycle — multilayer packaging, films, composites.",
    limits: "Extreme conditions mean high energy and capex. Still needs pre-sorted waste, and not all output returns to plastic. Scales by project finance, not software-style growth.",
    players: "Mura Technology (HydroPRS / Hydro-PRT): first 20,000 t/yr plant at Teesside, UK; partnered with Dow and KBR, targeting 1.5 Mt/yr in operation or development by 2032.",
    verdict: "The last-mile option for waste no one else will take. Real, but expensive and still unproven at full scale.",
    stat: { big: "~20%", label: "of global plastic waste is 'hard-to-recycle'" },
  },
  {
    id: "biotech",
    name: "Biotech Remediation",
    short: "Remediation",
    color: "#5ce0a8",
    category: "Remediation",
    problem: "Plastic that has already escaped into the environment",
    oneLiner: "Organisms that degrade plastic where it sits — soil, water, sludge.",
    metrics: {
      processTemp: "Ambient",
      processTime: "Visible breakdown in ~5 days; full degradation being engineered down from months toward days/hours",
      throughput: "Pre-commercial (lab + pilot)",
      outputType: "CO2, water, biomass (no material recovered)",
      outputValue: "No resale value — funded by avoided cost",
      capex: "Low capital; long timeline",
      energyVsVirgin: "Ambient — minimal energy",
      co2: "Mineralizes plastic; no incineration",
      polymers: "Polyolefins, polyesters, polyamides",
      maturity: "Seed-stage R&D",
      yieldLoss: "N/A — removal, not recovery",
    },
    scores: { speed: 45, cost: 60, quality: 10, readiness: 30, environmental: 100, scalability: 40 },
    how: "Naturally occurring or engineered organisms degrade plastic in ambient conditions, with no collection, sorting, or preprocessing. The goal is removal of contamination, not material recovery.",
    handles: "Plastic already in the environment — including microplastics in water, soil, and sewage sludge that no collection system can retrieve.",
    limits: "Produces no recoverable material, so there is no resale to fund it. Field deployment is hard to control. Competes against fines and cleanup cost, not virgin prices. The engineering work now is speed and field robustness, not whether it works.",
    players: "Breaking — Wyss Institute / Colossal spinout; organism X-32 degrades polyolefins, polyesters, polyamides; $10.5M seed (2024); backed by George Church, Don Ingber, Ben Lamm.",
    verdict: "The only category tackling plastic that has already escaped. A contamination problem, not a recycling one.",
    stat: { big: "Days", label: "for X-32 to start breaking plastic down" },
  },
];

const AXES = [
  { key: "speed", label: "Speed" },
  { key: "cost", label: "Cost efficiency" },
  { key: "quality", label: "Output quality" },
  { key: "readiness", label: "Commercial readiness" },
  { key: "environmental", label: "Environmental benefit" },
  { key: "scalability", label: "Scalability" },
];

const METRIC_ROWS = [
  ["problem", "Problem it owns", (m) => m.problem],
  ["processTemp", "Process temperature", (m) => m.metrics.processTemp],
  ["processTime", "Process time", (m) => m.metrics.processTime],
  ["throughput", "Throughput / capacity", (m) => m.metrics.throughput],
  ["polymers", "Polymers handled", (m) => m.metrics.polymers],
  ["outputType", "Output", (m) => m.metrics.outputType],
  ["outputValue", "Output value", (m) => m.metrics.outputValue],
  ["capex", "Capex intensity", (m) => m.metrics.capex],
  ["energyVsVirgin", "Energy", (m) => m.metrics.energyVsVirgin],
  ["co2", "CO\u2082 profile", (m) => m.metrics.co2],
  ["yieldLoss", "Yield / quality", (m) => m.metrics.yieldLoss],
  ["maturity", "Maturity", (m) => m.metrics.maturity],
];

const DEVELOPMENTS = [
  { date: "Mar 2026", method: "enzymatic", text: "Carbios Longlaville commissioning outlook moves to H1 2028; pre-commercial contracts reported to cover close to half of planned capacity." },
  { date: "Feb 2026", method: "supercritical", text: "Mura updates target to 1.5 Mt/yr of capacity in operation or development by 2032, via own-build sites plus KBR licensing." },
  { date: "Nov 2025", method: "enzymatic", text: "Carbios and Wankai sign a binding agreement for a 50,000 t/yr enzymatic PET plant in China — first large-scale enzymatic facility planned for Asia." },
  { date: "Sep 2025", method: "enzymatic", text: "France decree introduces a \u20ac1,000/t bonus for biorecycled plastic in sensitive-contact packaging — a direct demand lever for enzymatic output." },
  { date: "Sep 2025", method: "enzymatic", text: "Carbios H1 2025 operating loss narrows to \u20ac17.6M from \u20ac20M; \u20ac72M cash on hand, seeking ~\u20ac86M more under France's project-guarantee scheme." },
  { date: "2025", method: "enzymatic", text: "NREL modeling puts enzyme-recycled PET at $1.51/kg — about 19% below US virgin PET — on 65% lower energy and 74% lower running costs." },
  { date: "2025", method: "mechanical", text: "rPET stays structurally expensive: ~\u20ac1,800/t in Europe vs ~\u20ac1,000/t virgin, keeping demand mandate-driven rather than market-driven." },
  { date: "Feb 2025", method: "supercritical", text: "Mura's Teesside plant (20,000 t/yr) profiled as operational; ~30-min process, but still requires pre-sorted feedstock." },
  { date: "Jan 2025", method: "pyrolysis", text: "Reviews put pyrolysis oil yield at 60–85% and a claimed ~40% GHG reduction vs virgin — with energy intensity and output end-use as the open questions." },
  { date: "2024", method: "biotech", text: "Breaking emerges from stealth with $10.5M seed and organism X-32, degrading polyolefins, polyesters, and polyamides to CO\u2082, water, and biomass." },
  { date: "2024", method: "pyrolysis", text: "LyondellBasell progresses MoReTec-1 at Wesseling, Germany (50,000 t/yr) toward a stated 2M t/yr advanced-recycling goal by 2030." },
];

const CATS = ["All", "Recycling", "Recovery", "Remediation"];
const CAT_NOTE = { Recycling: "Recovers material to use again", Recovery: "Recovers feedstock or energy", Remediation: "Removes plastic from the environment" };
const TABS = ["Overview", "Metrics", "Compare", "Developments", "AI Analyst"];

export default function App() {
  const [tab, setTab] = useState("Overview");
  const [active, setActive] = useState("enzymatic");
  const [axis, setAxis] = useState("readiness");
  const [catFilter, setCatFilter] = useState("All");
  const [devFilter, setDevFilter] = useState("all");
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const activeMethod = METHODS.find((m) => m.id === active);
  const ranked = useMemo(() => [...METHODS].sort((a, b) => b.scores[axis] - a.scores[axis]), [axis]);
  const shownMethods = useMemo(() => (catFilter === "All" ? METHODS : METHODS.filter((m) => m.category === catFilter)), [catFilter]);
  const shownDevs = useMemo(() => (devFilter === "all" ? DEVELOPMENTS : DEVELOPMENTS.filter((d) => d.method === devFilter)), [devFilter]);

  async function askAI(kind) {
    setAiLoading(true);
    setAiText("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setAiText(data.error || "Could not reach the analyst right now. Try again in a moment.");
      } else {
        setAiText(data.text || "No response generated.");
      }
    } catch (e) {
      setAiText("Could not reach the analyst right now. Try again in a moment.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div style={s.root}>
      <style>{css}</style>

      <header style={s.header}>
        <div style={s.eyebrow}>THE GROUND TRUTH · INTERACTIVE DASHBOARD</div>
        <h1 style={s.h1}>Plastic Degradation Explorer</h1>
        <p style={s.lede}>There is no single plastics problem. There are five, and five fundamentally different technologies, each solving a piece the others can’t touch. Real numbers, side by side.</p>
        <div style={s.kpis}>
          <Kpi n="5" l="distinct technologies" />
          <Kpi n="~9%" l="of plastic ever recycled" />
          <Kpi n="$10B+" l="committed to advanced recycling" />
          <Kpi n="1" l="category for escaped plastic" />
        </div>
      </header>

      <nav style={s.tabs}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ ...s.tab, ...(tab === t ? s.tabOn : {}) }}>{t}</button>
        ))}
      </nav>

      {tab === "Overview" && (
        <>
          <div style={s.catRow}>
            {CATS.map((c) => (
              <button key={c} onClick={() => setCatFilter(c)} style={{ ...s.catBtn, ...(catFilter === c ? s.catBtnOn : {}) }}>
                {c}{c !== "All" && <span style={s.catNote}> · {CAT_NOTE[c]}</span>}
              </button>
            ))}
          </div>
          <section style={s.lanes}>
            {shownMethods.map((m) => (
              <button key={m.id} style={{ ...s.lane, borderTop: `3px solid ${m.color}`, background: active === m.id ? `${m.color}14` : "#0a211d" }} onClick={() => setActive(m.id)}>
                <span style={{ ...s.laneCat, color: m.color }}>{m.category}</span>
                <h3 style={s.laneName}>{m.name}</h3>
                <p style={s.laneProblem}>{m.problem}</p>
                <p style={s.laneOne}>{m.oneLiner}</p>
                <div style={s.statBox}>
                  <span style={{ ...s.statBig, color: m.color }}>{m.stat.big}</span>
                  <span style={s.statLbl}>{m.stat.label}</span>
                </div>
              </button>
            ))}
          </section>

          {activeMethod && (
            <section style={{ ...s.detail, borderColor: `${activeMethod.color}55` }}>
              <div style={s.detailHead}>
                <h2 style={{ ...s.detailName, color: activeMethod.color }}>{activeMethod.name}</h2>
                <span style={s.detailCat}>{activeMethod.category} · {CAT_NOTE[activeMethod.category]}</span>
              </div>
              <div style={s.scoreRow}>
                {AXES.map((a) => (
                  <div key={a.key} style={s.scoreCell}>
                    <div style={s.scoreTop}><span style={s.scoreLabel}>{a.label}</span><span style={s.scoreNum}>{activeMethod.scores[a.key]}</span></div>
                    <div style={s.meter}><div style={{ ...s.meterFill, width: `${activeMethod.scores[a.key]}%`, background: activeMethod.color }} /></div>
                  </div>
                ))}
              </div>
              <div style={s.detailGrid}>
                <Block label="How it works" text={activeMethod.how} color={activeMethod.color} />
                <Block label="What it handles" text={activeMethod.handles} color={activeMethod.color} />
                <Block label="Where it breaks" text={activeMethod.limits} color={activeMethod.color} />
                <Block label="Key players" text={activeMethod.players} color={activeMethod.color} />
              </div>
              <div style={{ ...s.verdict, borderLeft: `3px solid ${activeMethod.color}` }}>
                <span style={s.verdictLabel}>The ground truth</span>{activeMethod.verdict}
              </div>
            </section>
          )}
        </>
      )}

      {tab === "Metrics" && (
        <section>
          <p style={s.tableHint}>Hard numbers, side by side. Scroll horizontally on mobile.</p>
          <div style={s.tableScroll}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={{ ...s.th, textAlign: "left", minWidth: 150 }}></th>
                  {METHODS.map((m) => (<th key={m.id} style={{ ...s.th, color: m.color, minWidth: 175 }}>{m.short}</th>))}
                </tr>
              </thead>
              <tbody>
                {METRIC_ROWS.map(([key, label, fn], ri) => (
                  <tr key={key} style={{ background: ri % 2 ? "#08201c" : "transparent" }}>
                    <td style={s.tdLabel}>{label}</td>
                    {METHODS.map((m) => (<td key={m.id} style={s.td}>{fn(m)}</td>))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "Compare" && (
        <section>
          <div style={s.compareHead}>
            <h2 style={s.h2}>Rank all five on one axis</h2>
            <div style={s.axisBtns}>
              {AXES.map((a) => (<button key={a.key} onClick={() => setAxis(a.key)} style={{ ...s.axisBtn, ...(axis === a.key ? s.axisBtnOn : {}) }}>{a.label}</button>))}
            </div>
          </div>
          <div style={s.bars}>
            {ranked.map((m) => (
              <div key={m.id} style={s.barRow}>
                <span style={s.barName}>{m.name}</span>
                <div style={s.barTrack}><div style={{ ...s.barFill, width: `${m.scores[axis]}%`, background: m.color }} /></div>
                <span style={s.barVal}>{m.scores[axis]}</span>
              </div>
            ))}
          </div>
          <h2 style={{ ...s.h2, marginTop: 44, marginBottom: 8 }}>Full profile, all axes</h2>
          <p style={s.tableHint}>Each card is one technology across all six dimensions.</p>
          <div style={s.profileGrid}>
            {METHODS.map((m) => (
              <div key={m.id} style={{ ...s.profileCard, borderTop: `3px solid ${m.color}` }}>
                <h4 style={{ ...s.profileName, color: m.color }}>{m.short}</h4>
                {AXES.map((a) => (
                  <div key={a.key} style={s.profileAxis}>
                    <span style={s.profileAxisLabel}>{a.label}</span>
                    <div style={s.miniMeter}><div style={{ ...s.miniFill, width: `${m.scores[a.key]}%`, background: m.color }} /></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p style={s.scoreCaveat}>Scores are normalized 1–100 editorial ratings for visual comparison, not lab measurements. The hard figures live in the Metrics tab.</p>
        </section>
      )}

      {tab === "Developments" && (
        <section>
          <div style={s.catRow}>
            <button onClick={() => setDevFilter("all")} style={{ ...s.catBtn, ...(devFilter === "all" ? s.catBtnOn : {}) }}>All</button>
            {METHODS.map((m) => (
              <button key={m.id} onClick={() => setDevFilter(m.id)} style={{ ...s.catBtn, ...(devFilter === m.id ? { ...s.catBtnOn, background: m.color, borderColor: m.color } : {}) }}>{m.short}</button>
            ))}
          </div>
          <div style={s.timeline}>
            {shownDevs.map((d, i) => {
              const m = METHODS.find((x) => x.id === d.method);
              return (
                <div key={i} style={s.tlRow}>
                  <div style={s.tlDate}>{d.date}</div>
                  <div style={{ ...s.tlDot, background: m.color }} />
                  <div style={s.tlBody}>
                    <span style={{ ...s.tlTag, color: m.color, borderColor: `${m.color}55` }}>{m.short}</span>
                    <p style={s.tlText}>{d.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p style={s.scoreCaveat}>Compiled from public reporting, 2024–2026. Dates reflect announcement or publication.</p>
        </section>
      )}

      {tab === "AI Analyst" && (
        <section style={s.ai}>
          <h2 style={s.h2}>Ask the analyst</h2>
          <p style={s.aiSub}>Generated live from the dataset above, in the publication’s voice.</p>
          <div style={s.aiBtns}>
            <button style={s.aiBtn} onClick={() => askAI("compare")} disabled={aiLoading}>Why aren’t these competitors?</button>
            <button style={s.aiBtn} onClick={() => askAI("whitespace")} disabled={aiLoading}>Where’s the white space?</button>
            <button style={s.aiBtn} onClick={() => askAI("economics")} disabled={aiLoading}>What’s the honest economics?</button>
            <button style={s.aiBtn} onClick={() => askAI("breaking")} disabled={aiLoading}>Why is Breaking different?</button>
          </div>
          <div style={s.aiOut}>
            {aiLoading ? <span style={s.aiMuted}>Thinking…</span> : aiText ? <p style={s.aiText}>{aiText}</p> : <span style={s.aiMuted}>Pick a question to generate an analysis.</span>}
          </div>
        </section>
      )}

      <footer style={s.footer}>Built for the three-part series on plastic degradation. Hard figures from public reporting (2024–2026); the 1–100 dimension scores are editorial ratings for orientation, not procurement. Correct us on any error.</footer>
    </div>
  );
}

function Kpi({ n, l }) {
  return (<div style={s.kpi}><span style={s.kpiN}>{n}</span><span style={s.kpiL}>{l}</span></div>);
}
function Block({ label, text, color }) {
  return (<div><span style={{ ...s.blockLabel, color }}>{label}</span><p style={s.blockText}>{text}</p></div>);
}

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-thumb { background: #1f4d47; border-radius: 4px; }
  button:focus-visible { outline: 2px solid #3dd9c4; outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
`;

const s = {
  root: { fontFamily: "'Space Grotesk', system-ui, sans-serif", background: "radial-gradient(120% 70% at 50% 0%, #0a2622 0%, #061613 55%, #04100e 100%)", color: "#e6f2ef", minHeight: "100vh", padding: "clamp(18px, 4vw, 48px)", maxWidth: 1220, margin: "0 auto" },
  header: { marginBottom: 26 },
  eyebrow: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: "0.22em", color: "#3dd9c4", marginBottom: 12 },
  h1: { fontSize: "clamp(30px, 6vw, 54px)", lineHeight: 1.03, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 14 },
  lede: { fontSize: 16.5, lineHeight: 1.6, color: "#9fc4bc", maxWidth: 760 },
  kpis: { display: "flex", flexWrap: "wrap", gap: 28, marginTop: 24 },
  kpi: { display: "flex", flexDirection: "column" },
  kpiN: { fontSize: 26, fontWeight: 700, letterSpacing: "-0.01em" },
  kpiL: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#6f9c94", letterSpacing: "0.04em", marginTop: 2 },
  tabs: { display: "flex", flexWrap: "wrap", gap: 4, borderBottom: "1px solid #16403a", marginBottom: 26 },
  tab: { fontFamily: "inherit", fontSize: 14, background: "transparent", color: "#9fc4bc", border: "none", borderBottom: "2px solid transparent", padding: "10px 16px", cursor: "pointer", transition: "all 0.15s", marginBottom: -1 },
  tabOn: { color: "#3dd9c4", borderBottom: "2px solid #3dd9c4", fontWeight: 600 },
  catRow: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 },
  catBtn: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, background: "transparent", color: "#9fc4bc", border: "1px solid #1c4a43", borderRadius: 999, padding: "6px 13px", cursor: "pointer", transition: "all 0.15s" },
  catBtnOn: { background: "#3dd9c4", color: "#04100e", borderColor: "#3dd9c4", fontWeight: 500 },
  catNote: { opacity: 0.7, fontWeight: 400 },
  lanes: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 28 },
  lane: { textAlign: "left", cursor: "pointer", color: "inherit", fontFamily: "inherit", border: "1px solid #16403a", borderRadius: 12, padding: "16px", transition: "background 0.18s", display: "flex", flexDirection: "column", minHeight: 250 },
  laneCat: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase" },
  laneName: { fontSize: 17, fontWeight: 600, margin: "10px 0 8px", lineHeight: 1.15 },
  laneProblem: { fontSize: 13, color: "#cfe8e2", fontStyle: "italic", marginBottom: 9, lineHeight: 1.4 },
  laneOne: { fontSize: 13, color: "#8db4ac", lineHeight: 1.5, flex: 1 },
  statBox: { display: "flex", flexDirection: "column", marginTop: 14, paddingTop: 12, borderTop: "1px solid #16403a" },
  statBig: { fontSize: 24, fontWeight: 700, letterSpacing: "-0.01em" },
  statLbl: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: "#6f9c94", lineHeight: 1.4, marginTop: 3 },
  detail: { border: "1px solid", borderRadius: 14, padding: "24px clamp(16px,3vw,28px)", background: "#07201ccc" },
  detailHead: { marginBottom: 20 },
  detailName: { fontSize: 24, fontWeight: 700, letterSpacing: "-0.01em" },
  detailCat: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.1em", color: "#7faaa2", textTransform: "uppercase" },
  scoreRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 24, paddingBottom: 22, borderBottom: "1px solid #16403a" },
  scoreCell: { display: "flex", flexDirection: "column", gap: 7 },
  scoreTop: { display: "flex", justifyContent: "space-between", alignItems: "baseline" },
  scoreLabel: { fontSize: 12, color: "#9fc4bc" },
  scoreNum: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: "#dcefe9" },
  meter: { height: 7, background: "#0e2c28", borderRadius: 4, overflow: "hidden" },
  meterFill: { height: "100%", borderRadius: 4, transition: "width 0.5s cubic-bezier(.2,.8,.2,1)" },
  detailGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 22, marginBottom: 22 },
  blockLabel: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 8 },
  blockText: { fontSize: 14.5, lineHeight: 1.6, color: "#cfe8e2" },
  verdict: { paddingLeft: 16, fontSize: 15.5, lineHeight: 1.6, color: "#e6f2ef", fontWeight: 500 },
  verdictLabel: { display: "block", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.14em", color: "#6f9c94", textTransform: "uppercase", marginBottom: 6 },
  tableHint: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#6f9c94", marginBottom: 14 },
  tableScroll: { overflowX: "auto", borderRadius: 12, border: "1px solid #16403a" },
  table: { borderCollapse: "collapse", width: "100%", fontSize: 13 },
  th: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", padding: "14px", textAlign: "left", borderBottom: "1px solid #1c4a43", background: "#0a211d", position: "sticky", top: 0 },
  tdLabel: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#7faaa2", padding: "12px 14px", letterSpacing: "0.04em", textTransform: "uppercase", verticalAlign: "top", borderRight: "1px solid #16403a" },
  td: { padding: "12px 14px", color: "#cfe8e2", verticalAlign: "top", lineHeight: 1.45 },
  compareHead: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14, marginBottom: 20 },
  h2: { fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" },
  axisBtns: { display: "flex", flexWrap: "wrap", gap: 6 },
  axisBtn: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, background: "transparent", color: "#9fc4bc", border: "1px solid #1c4a43", borderRadius: 999, padding: "5px 12px", cursor: "pointer", transition: "all 0.15s" },
  axisBtnOn: { background: "#3dd9c4", color: "#04100e", borderColor: "#3dd9c4", fontWeight: 500 },
  bars: { display: "flex", flexDirection: "column", gap: 12 },
  barRow: { display: "grid", gridTemplateColumns: "minmax(140px, 220px) 1fr 38px", alignItems: "center", gap: 14 },
  barName: { fontSize: 14, color: "#dcefe9" },
  barTrack: { height: 16, background: "#0e2c28", borderRadius: 8, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 8, transition: "width 0.5s cubic-bezier(.2,.8,.2,1)" },
  barVal: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: "#9fc4bc", textAlign: "right" },
  profileGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 },
  profileCard: { border: "1px solid #16403a", borderRadius: 12, padding: 16, background: "#0a211d" },
  profileName: { fontSize: 15, fontWeight: 600, marginBottom: 14 },
  profileAxis: { marginBottom: 11 },
  profileAxisLabel: { fontSize: 11.5, color: "#9fc4bc", display: "block", marginBottom: 5 },
  miniMeter: { height: 6, background: "#0e2c28", borderRadius: 3, overflow: "hidden" },
  miniFill: { height: "100%", borderRadius: 3, transition: "width 0.5s" },
  scoreCaveat: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: "#5f8a82", marginTop: 18, lineHeight: 1.5 },
  timeline: { position: "relative", paddingLeft: 4 },
  tlRow: { display: "grid", gridTemplateColumns: "72px 16px 1fr", gap: 12, alignItems: "start", paddingBottom: 22 },
  tlDate: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#7faaa2", paddingTop: 1, textAlign: "right" },
  tlDot: { width: 11, height: 11, borderRadius: "50%", marginTop: 4, border: "2px solid #04100e", boxShadow: "0 0 0 1px #16403a" },
  tlBody: { borderLeft: "1px solid #16403a", paddingLeft: 16, marginLeft: -8, paddingBottom: 4 },
  tlTag: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", border: "1px solid", borderRadius: 999, padding: "2px 8px", display: "inline-block", marginBottom: 7 },
  tlText: { fontSize: 14.5, lineHeight: 1.55, color: "#cfe8e2" },
  ai: { border: "1px solid #16403a", borderRadius: 14, padding: 24, background: "#07201c88" },
  aiSub: { fontSize: 13, color: "#6f9c94", margin: "6px 0 16px", fontFamily: "'IBM Plex Mono', monospace" },
  aiBtns: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 },
  aiBtn: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, background: "#0e2c28", color: "#e6f2ef", border: "1px solid #1c4a43", borderRadius: 10, padding: "9px 16px", cursor: "pointer", transition: "all 0.15s" },
  aiOut: { minHeight: 60 },
  aiText: { fontSize: 15.5, lineHeight: 1.7, color: "#cfe8e2", whiteSpace: "pre-wrap" },
  aiMuted: { fontSize: 14, color: "#5f8a82", fontFamily: "'IBM Plex Mono', monospace" },
  footer: { marginTop: 40, paddingTop: 20, borderTop: "1px solid #16403a", fontSize: 12, color: "#5f8a82", lineHeight: 1.6 },
};
