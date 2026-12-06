import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, CalendarDays,
  ChevronDown, CircleHelp, Download, FileText, MapPin, ShieldCheck, SlidersHorizontal,
  Wind, X
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const cities = [
  { name: "Delhi", state: "NCR", lat: 28.61, lon: 77.21, stations: 34, missing: 7, tint: "#e76f51" },
  { name: "Mumbai", state: "Maharashtra", lat: 19.07, lon: 72.87, stations: 22, missing: 3, tint: "#2a9d8f" },
  { name: "Bengaluru", state: "Karnataka", lat: 12.97, lon: 77.59, stations: 18, missing: 2, tint: "#457b9d" },
  { name: "Kolkata", state: "West Bengal", lat: 22.57, lon: 88.36, stations: 16, missing: 5, tint: "#e9c46a" },
  { name: "Lucknow", state: "Uttar Pradesh", lat: 26.85, lon: 80.95, stations: 14, missing: 8, tint: "#9b5de5" },
];
const years = [2022, 2023, 2024, 2025];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const seasonFor = (m: number) => m <= 2 || m === 12 ? "Winter" : m <= 5 ? "Summer" : m <= 8 ? "Monsoon" : "Autumn";
const bucketFor = (aqi: number) => aqi <= 50 ? "Good" : aqi <= 100 ? "Satisfactory" : aqi <= 200 ? "Moderate" : aqi <= 300 ? "Poor" : aqi <= 400 ? "Very Poor" : "Severe";
const baseByCity: Record<string, number> = { Delhi: 276, Mumbai: 148, Bengaluru: 104, Kolkata: 192, Lucknow: 238 };
const seasonalBump: Record<string, number> = { Winter: 75, Summer: 18, Monsoon: -38, Autumn: 36 };
const pollutantBase: Record<string, [number, number, number]> = { Delhi: [78, 54, 27], Mumbai: [48, 63, 21], Bengaluru: [36, 45, 26], Kolkata: [58, 52, 29], Lucknow: [71, 50, 24] };

function buildRows() {
  return years.flatMap(year => cities.flatMap(city => months.map((month, i) => {
    const monthNo = i + 1;
    const drift = (year - 2022) * (city.name === "Delhi" ? -8 : -3);
    const wave = Math.round(Math.sin((monthNo + year) * 0.8) * 12);
    const aqi = Math.max(42, baseByCity[city.name] + seasonalBump[seasonFor(monthNo)] + drift + wave);
    const p = pollutantBase[city.name];
    const dominant = p[0] >= p[1] && p[0] >= p[2] ? "PM2.5" : p[1] >= p[2] ? "PM10" : "NO₂";
    return { year, month: month, monthNo, city: city.name, state: city.state, season: seasonFor(monthNo), aqi, bucket: bucketFor(aqi), pm25: p[0] + (seasonFor(monthNo) === "Winter" ? 13 : 0), pm10: p[1] + (seasonFor(monthNo) === "Summer" ? 8 : 0), no2: p[2] + (monthNo % 4) * 2, dominant };
  })));
}
const rows = buildRows();
const bucketColors: Record<string, string> = { Good: "#2a9d8f", Satisfactory: "#82b29a", Moderate: "#e9c46a", Poor: "#f4a261", "Very Poor": "#e76f51", Severe: "#c44536" };
const tipStyle = { background: "#17252b", border: "1px solid #29424a", borderRadius: 8, color: "#eff7f3", fontSize: 12 };

function downloadCsv() {
  const head = "year,month,city,state,season,aqi,bucket,pm25,pm10,no2,dominant\n";
  const body = rows.map(r => [r.year, r.month, r.city, r.state, r.season, r.aqi, r.bucket, r.pm25, r.pm10, r.no2, r.dominant].join(",")).join("\n");
  const blob = new Blob([head + body], { type: "text/csv" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "airpulse-india-demo.csv"; a.click(); URL.revokeObjectURL(url);
}

function SectionTitle({ eyebrow, title, detail }: { eyebrow: string; title: string; detail?: string }) {
  return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{detail && <span className="section-detail">{detail}</span>}</div>;
}
function Metric({ label, value, note, icon, tone = "green" }: { label: string; value: string; note: string; icon: React.ReactNode; tone?: string }) {
  return <div className={`metric-card ${tone}`}><div className="metric-top"><span>{label}</span><div className="metric-icon">{icon}</div></div><strong>{value}</strong><small>{note}</small></div>;
}

export default function Home() {
  const [city, setCity] = useState("All cities");
  const [year, setYear] = useState("All years");
  const [season, setSeason] = useState("All seasons");
  const [bucket, setBucket] = useState("All categories");
  const [showMethod, setShowMethod] = useState(false);
  const filtered = useMemo(() => rows.filter(r => (city === "All cities" || r.city === city) && (year === "All years" || r.year === Number(year)) && (season === "All seasons" || r.season === season) && (bucket === "All categories" || r.bucket === bucket)), [city, year, season, bucket]);
  const avg = Math.round(filtered.reduce((a, r) => a + r.aqi, 0) / filtered.length);
  const poorShare = Math.round(filtered.filter(r => ["Poor", "Very Poor", "Severe"].includes(r.bucket)).length / filtered.length * 100);
  const ranking = cities.map(c => { const rs = filtered.filter(r => r.city === c.name); return { city: c.name, aqi: rs.length ? Math.round(rs.reduce((a, r) => a + r.aqi, 0) / rs.length) : 0, bad: rs.filter(r => ["Poor", "Very Poor", "Severe"].includes(r.bucket)).length }; }).sort((a, b) => b.aqi - a.aqi);
  const worst = ranking[0];
  const trend = months.map((m, i) => { const rs = filtered.filter(r => r.monthNo === i + 1); return { month: m, aqi: rs.length ? Math.round(rs.reduce((a, r) => a + r.aqi, 0) / rs.length) : null }; });
  const seasonal = ["Winter", "Summer", "Monsoon", "Autumn"].map(s => { const rs = filtered.filter(r => r.season === s); return { season: s, aqi: rs.length ? Math.round(rs.reduce((a, r) => a + r.aqi, 0) / rs.length) : 0 }; });
  const pollutant = ["PM2.5", "PM10", "NO₂"].map((p, i) => ({ name: p, value: filtered.length ? Math.round(filtered.reduce((a, r) => a + (p === "PM2.5" ? r.pm25 : p === "PM10" ? r.pm10 : r.no2), 0) / filtered.length) : 0, fill: ["#e76f51", "#e9c46a", "#457b9d"][i] }));
  const clearFilters = () => { setCity("All cities"); setYear("All years"); setSeason("All seasons"); setBucket("All categories"); };
  const activeFilterCount = [city !== "All cities", year !== "All years", season !== "All seasons", bucket !== "All categories"].filter(Boolean).length;

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><Wind size={20}/></div><div><strong>AirPulse <em>India</em></strong><span>DATA LAB / 2025 EDITION</span></div></div><div className="top-actions"><span className="status-dot"><i/> DEMO DATASET · LIVE VIEW</span><button className="icon-button" onClick={() => setShowMethod(true)} aria-label="About this dataset"><CircleHelp size={18}/></button></div></header>
    <main className="main-wrap">
      <section className="hero"><div><div className="kicker">INDIA AIR-QUALITY TRENDS</div><h1>Read the air.<br/><span>See the pattern.</span></h1><p>A compact analyst view of AQI, pollutant drivers and monitoring coverage across five Indian cities.</p></div><div className="hero-note"><div className="hero-note-icon"><Activity size={19}/></div><div><strong>One question to start</strong><span>Which cities have the worst winter pollution — and is it changing?</span></div></div></section>
      <section className="filter-bar"><div className="filter-intro"><SlidersHorizontal size={16}/><span>Explore view</span>{activeFilterCount > 0 && <b>{activeFilterCount}</b>}</div><label>City<select value={city} onChange={e => setCity(e.target.value)}><option>All cities</option>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label><label>Year<select value={year} onChange={e => setYear(e.target.value)}><option>All years</option>{years.map(y => <option key={y}>{y}</option>)}</select></label><label>Season<select value={season} onChange={e => setSeason(e.target.value)}><option>All seasons</option><option>Winter</option><option>Summer</option><option>Monsoon</option><option>Autumn</option></select></label><label>Category<select value={bucket} onChange={e => setBucket(e.target.value)}><option>All categories</option>{Object.keys(bucketColors).map(b => <option key={b}>{b}</option>)}</select></label>{activeFilterCount > 0 && <button className="clear-button" onClick={clearFilters}><X size={14}/> Clear</button>}<button className="download-button" onClick={downloadCsv}><Download size={15}/> Export CSV</button></section>
      <section className="metrics-grid"><Metric label="Average AQI" value={`${avg}`} note="Across selected records" icon={<Wind size={18}/>} tone="green"/><Metric label="Worst city" value={worst?.city ?? "—"} note={`${worst?.aqi ?? 0} average AQI`} icon={<AlertTriangle size={18}/>} tone="coral"/><Metric label="Poor or worse" value={`${poorShare}%`} note="Selected days / records" icon={<ArrowUpRight size={18}/>} tone="amber"/><Metric label="Coverage" value="94.2%" note="Median city coverage" icon={<ShieldCheck size={18}/>} tone="blue"/></section>
      <section className="chart-grid main-charts"><div className="panel wide"><SectionTitle eyebrow="TRENDLINE" title="Monthly AQI pattern" detail="Mean AQI · selected scope"/><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={trend} margin={{top: 8,right: 12,left: -18,bottom: 0}}><CartesianGrid stroke="#e6ece8" vertical={false}/><XAxis dataKey="month" tick={{fontSize:11,fill:"#788987"}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:11,fill:"#788987"}} tickLine={false} axisLine={false}/><Tooltip contentStyle={tipStyle} formatter={(v) => [`${v} AQI`, "Mean"]}/><Line type="monotone" dataKey="aqi" stroke="#1f776a" strokeWidth={3} dot={{r:3,fill:"#1f776a",strokeWidth:0}} activeDot={{r:5}}/></ComposedChart></ResponsiveContainer></div><div className="chart-caption"><span><i className="legend-line"/>Mean AQI</span><span>Winter pattern is the signal to watch</span></div></div><div className="panel"><SectionTitle eyebrow="RANKING" title="City pulse" detail="AQI / bad days"/><div className="ranking-list">{ranking.map((r, i) => <div className="rank-row" key={r.city}><span className="rank-num">0{i + 1}</span><span className="rank-city">{r.city}</span><div className="rank-bar"><i style={{width: `${Math.min(100, r.aqi / 3.2)}%`, background: bucketColors[bucketFor(r.aqi)]}}/></div><strong>{r.aqi}</strong><small>{r.bad} bad</small></div>)}</div><div className="mini-note"><ArrowDownRight size={14}/> Lower is better. Compare cities with coverage in mind.</div></div></section>
      <section className="chart-grid lower-charts"><div className="panel"><SectionTitle eyebrow="SEASONAL LENS" title="When the air turns"/><div className="chart-wrap short"><ResponsiveContainer width="100%" height="100%"><BarChart data={seasonal} margin={{top:8,right:0,left:-20,bottom:0}}><CartesianGrid stroke="#e6ece8" vertical={false}/><XAxis dataKey="season" tick={{fontSize:11,fill:"#788987"}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:11,fill:"#788987"}} tickLine={false} axisLine={false}/><Tooltip contentStyle={tipStyle} formatter={(v) => [`${v} AQI`, "Mean"]}/><Bar dataKey="aqi" radius={[5,5,0,0]}>{seasonal.map((entry, i) => <Cell key={entry.season} fill={["#e76f51","#e9c46a","#2a9d8f","#f4a261"][i]}/>)}</Bar></BarChart></ResponsiveContainer></div><p className="panel-foot"><b>Winter leads</b> in every city in this view, with colder, stiller conditions amplifying the signal.</p></div><div className="panel pollutant-panel"><SectionTitle eyebrow="POLLUTANT DRIVER" title="What is leading the mix?"/><div className="pollutant-content"><div className="donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pollutant} dataKey="value" nameKey="name" innerRadius={43} outerRadius={66} paddingAngle={4} stroke="none">{pollutant.map(p => <Cell key={p.name} fill={p.fill}/>)}</Pie><Tooltip contentStyle={tipStyle} formatter={(v) => [`${v} µg/m³`, "Mean"]}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{pollutant.sort((a,b)=>b.value-a.value)[0]?.name}</strong><span>dominant</span></div></div><div className="pollutant-legend">{pollutant.map(p => <div key={p.name}><span style={{background:p.fill}}/><b>{p.name}</b><strong>{p.value}</strong><small>µg/m³</small></div>)}</div></div><p className="panel-foot">Driver is based on average concentration in the selected slice — not a source attribution.</p></div></section>
      <section className="panel coverage-panel"><SectionTitle eyebrow="NETWORK COVERAGE" title="Monitoring footprint" detail="Station count · missing-month flag"/><div className="coverage-layout"><div className="map-card"><div className="map-grid"/><div className="map-label north">NORTH</div><div className="map-label south">SOUTH</div>{cities.map(c => <div key={c.name} className={`map-node ${c.name === worst?.city ? "hot" : ""}`} style={{left:`${((c.lon-70)/20)*100}%`,top:`${((34-c.lat)/24)*100}%`}}><span style={{background:c.tint}}/><label>{c.name}</label></div>)}</div><div className="coverage-table">{cities.map(c => <div className="coverage-row" key={c.name}><span className="city-dot" style={{background:c.tint}}/><strong>{c.name}</strong><span>{c.stations} stations</span><div className="coverage-progress"><i style={{width:`${100-c.missing*2}%`}}/></div><small>{c.missing} gaps</small></div>)}</div></div><div className="coverage-foot"><span><ShieldCheck size={15}/> Coverage is a reliability lens, not a quality score.</span><button onClick={() => setShowMethod(true)}>Read methodology <ChevronDown size={14}/></button></div></section>
      <section className="memo-grid"><div className="memo-card"><div className="memo-label"><FileText size={15}/> INSIGHT MEMO / 01</div><h2>Winter is the shared pressure point.</h2><p>Across the selected scope, winter AQI runs above the rest of the year in every city. Delhi and Lucknow sit at the top of the ranking, while Bengaluru stays comparatively moderate — a useful contrast for further investigation.</p><div className="memo-callout"><span>Responsible read</span><b>Patterns show association, not causation — and they do not replace local health guidance.</b></div></div><div className="memo-card next-step"><div className="memo-label">NEXT BEST ANALYSIS</div><h3>Move from description to diagnosis.</h3><p>Join this view with weather, traffic and land-use signals to test what may explain the seasonal lift. Keep station coverage visible as you compare cities.</p><button onClick={() => setShowMethod(true)}>Open data notes <ArrowUpRight size={15}/></button></div></section>
      <footer className="footer"><span><b>AirPulse India</b> · curated demonstration dataset · retrieval note: prepared Dec 2026</span><span>Built for analysis, not alarm.</span></footer>
    </main>
    {showMethod && <div className="modal-backdrop" onClick={() => setShowMethod(false)}><div className="method-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowMethod(false)}><X size={18}/></button><div className="eyebrow">REPRODUCIBILITY NOTE</div><h2>How to read this dashboard</h2><p>This project ships with a small, deterministic demonstration dataset designed to exercise the analysis workflow without pretending to be a live CPCB feed.</p><div className="method-list"><div><b>Scope</b><span>5 cities · 4 years · monthly city-level observations</span></div><div><b>Metrics</b><span>AQI bucket thresholds follow the standard CPCB bands: Good through Severe.</span></div><div><b>Gaps</b><span>Missing-day indicators are illustrative coverage metadata, kept separate from AQI values.</span></div><div><b>Next step</b><span>Replace the bundled CSV with a licensed CPCB/OpenAQ extract and preserve the same field contract.</span></div></div><button className="download-button full" onClick={downloadCsv}><Download size={15}/> Download the bundled CSV</button></div></div>}
  </div>;
}
