import { useRef, useState, type CSSProperties } from "react";
import { Cross, Pill, Shield, Flame, Droplet, House, LocateFixed, Phone, ArrowLeft, ArrowRight, Search } from "lucide-react";
import { resources as sample } from "../utils/sampleData";
import { geocode, nearby } from "../services/osm";
import Actions from "../components";
import type { Category, Resource } from "../types/resource";

const look: Record<Category, [typeof Cross, string]> = { Clinic: [Cross, "#4de1ff"], Hospital: [Cross, "#ff6b5e"], Pharmacy: [Pill, "#53f2b5"], Police: [Shield, "#6c9dff"], Fire: [Flame, "#ffab2e"], "Blood bank": [Droplet, "#ff4f8b"], Shelter: [House, "#c49bff"] };

export default function Home() {
  const [query, setQuery] = useState("");
  const [turn, setTurn] = useState(0);
  const [list, setList] = useState(false);
  const [status, setStatus] = useState("");
  const startX = useRef<number | null>(null);
  const dragged = useRef(false);
  const [data, setData] = useState<Resource[]>(sample);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [km, setKm] = useState(5);
  const [filter, setFilter] = useState("All");
  const [saved, setSaved] = useState<Resource[]>(() => { try { return JSON.parse(localStorage.getItem("erf-saved") ?? "[]"); } catch { return []; } });
  const idOf = (r: Resource) => r.id ?? r.name;
  const isSaved = (r: Resource) => saved.some(x => idOf(x) === idOf(r));
  const save = (r: Resource) => {
    const next = isSaved(r) ? saved.filter(x => idOf(x) !== idOf(r)) : [...saved, r];
    setSaved(next); setTurn(0);
    try { localStorage.setItem("erf-saved", JSON.stringify(next)); } catch { setStatus("Saved for this visit only."); }
  };
  const all = filter === "Saved" ? saved : data.filter(r => filter === "All" || r.category === filter);
  const items = list ? all : all.slice(0, 8);
  const load = async (find: () => Promise<[number, number] | null>) => {
    if (busy) return;
    setBusy(true); setStatus("Searching…");
    try {
      const at = await find();
      if (!at) return setStatus("Area not found. Add the city or state.");
      const found = await nearby(at[0], at[1], km);
      setData(found); setLive(true); setTurn(0); setFilter("All");
      setStatus(found.length ? `${found.length} places within ${km} km, nearest first.` : "Nothing listed here. Try a larger distance.");
    } catch { setStatus("Search failed. Check your connection and try again. Live search does not work in the online preview."); }
    finally { setBusy(false); }
  };
  const n = items.length, step = 360 / Math.max(n, 1);
  const index = n ? ((turn % n) + n) % n : 0;
  const current = items[index];
  const color = current ? look[current.category][1] : "#666";
  const go = (i: number) => { let d = i - index; if (d > n / 2) d -= n; if (d < -n / 2) d += n; setTurn(turn + d); };
  const locate = () => {
    if (!navigator.geolocation) return setStatus("Location is not supported. Type an area instead.");
    setStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(p => load(async () => [p.coords.latitude, p.coords.longitude]), () => setStatus("Could not get your location. Type an area instead."), { timeout: 8000 });
  };
  return (
    <main className="flex min-h-screen flex-col overflow-hidden px-5 sm:px-10" style={{ "--c": color } as CSSProperties}>
      <nav className="flex flex-wrap items-center justify-between gap-3 py-5">
        <b className="font-display text-xl">ResourceFinder</b>
        <div className="flex items-center gap-2">
          <button onClick={() => setList(!list)} className="rounded-full border border-white/20 px-4 py-2">{list ? "Ring view" : "List view"}</button>
          <a href="tel:112" className="flex items-center gap-2 rounded-full bg-[#ff6b5e] px-4 py-2 font-semibold text-black"><Phone size={16} /> Call 112</a>
        </div>
      </nav>
      <h1 className="font-display mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-5xl">Find Emergency Help Near You</h1>
      <div className="mx-auto mt-6 w-full max-w-2xl rounded-2xl border border-white/15 bg-white/[0.04] p-3">
        <div className="flex gap-2">
          <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/15 bg-black px-3 focus-within:border-white/60">
            <Search size={18} className="shrink-0 text-neutral-500" />
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && query.trim()) load(() => geocode(query.trim())); }} placeholder="City or area" aria-label="City or area" className="w-full min-w-0 bg-transparent outline-none" />
            <button onClick={locate} aria-label="Use my location" title="Use my location" className="shrink-0 rounded-lg p-1.5 hover:bg-white/10"><LocateFixed size={18} /></button>
          </div>
          <button disabled={busy || !query.trim()} onClick={() => load(() => geocode(query.trim()))} className="h-12 rounded-xl bg-white px-5 font-semibold text-black disabled:opacity-40">{busy ? "…" : "Search"}</button>
        </div>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <select aria-label="Distance" value={km} onChange={e => setKm(Number(e.target.value))} className="h-11 flex-1 rounded-xl border border-white/15 bg-black px-3 text-sm">{[2, 5, 10, 25].map(v => <option key={v} value={v}>{v} km</option>)}</select>
          <select aria-label="Category" value={filter} onChange={e => { setFilter(e.target.value); setTurn(0); }} className="h-11 rounded-xl border border-white/15 bg-black px-3 text-sm sm:flex-1">{["All", ...Object.keys(look), "Saved"].map(v => <option key={v} value={v}>{v === "All" ? "All categories" : v}</option>)}</select>
        </div>
      </div>
      <p role="status" className="min-h-6 text-center text-sm text-neutral-400">{status}</p>
      {!n ? <p className="flex-1 py-20 text-center text-neutral-400">Nothing to show. Choose another category or search again.</p> : list ? (
        <ul className="mx-auto w-full max-w-2xl flex-1 py-6">{items.map(r => <li key={idOf(r)} className="border-b border-white/15 py-4"><b className="font-display text-xl" style={{ color: look[r.category][1] }}>{r.name}</b><p className="text-neutral-400">{r.category}, {r.area}. {r.services}. {r.lat ? "Not verified" : "Sample"}.</p><Actions r={r} saved={isSaved(r)} onSave={() => save(r)} /></li>)}</ul>
      ) : (<>
        <div className="stage relative h-96 flex-1 cursor-grab touch-pan-y select-none" tabIndex={0} aria-label="Resource ring. Use arrow keys to turn."
          onKeyDown={e => { if (e.key === "ArrowLeft") setTurn(turn - 1); if (e.key === "ArrowRight") setTurn(turn + 1); }}
          onPointerDown={e => (startX.current = e.clientX)}
          onPointerUp={e => { const d = e.clientX - (startX.current ?? e.clientX); dragged.current = Math.abs(d) > 40; if (dragged.current) setTurn(turn + (d < 0 ? 1 : -1)); }}>
          <div className="floor" />
          <div className="ring" style={{ transform: `translateZ(calc(var(--r) * -1)) rotateX(-7deg) rotateY(${-turn * step}deg)` }}>
            {items.map((r, i) => {
              const [Icon, c] = look[r.category], on = i === index;
              return (
                <button key={idOf(r)} onClick={() => { if (!dragged.current) go(i); }} aria-label={r.name} aria-pressed={on} className="panel" style={{ transform: `rotateY(${i * step}deg) translateZ(${n > 1 ? "var(--r)" : "0px"})`, "--p": c, opacity: on ? 1 : 0.45 } as CSSProperties}>
                  <span className="text-sm">{r.area}</span><Icon size={72} strokeWidth={1.2} color={c} /><span className="font-display text-xl">{r.category}</span>
                </button>);
            })}
          </div>
        </div>
        <footer className="flex flex-wrap items-end justify-between gap-4 pb-8">
          <div aria-live="polite"><p className="text-sm" style={{ color }}>{index + 1} of {n}. {current.area}. {current.lat ? "Not verified" : "Sample"}</p><h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{current.name}</h2><p className="text-neutral-400">{current.services}</p><Actions r={current} saved={isSaved(current)} onSave={() => save(current)} /></div>
          <div className="flex gap-2">
            <button onClick={() => setTurn(turn - 1)} aria-label="Previous" className="rounded-full border border-white/25 p-4 hover:bg-white/10"><ArrowLeft /></button>
            <button onClick={() => setTurn(turn + 1)} aria-label="Next" className="rounded-full border border-white/25 p-4 hover:bg-white/10"><ArrowRight /></button>
          </div>
        </footer>
      </>)}
      <p className="pb-4 text-xs text-neutral-500">This site does not dispatch help. In an emergency, call 112 (India) or your local number. {live ? "Data © OpenStreetMap contributors, not verified. Call before you travel." : "The places shown before you search are fictional samples."}</p>
    </main>
  );
}
