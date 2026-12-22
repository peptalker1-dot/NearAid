import type { Resource } from "./types/resource";
export default function Actions({ r, saved, onSave }: { r: Resource; saved: boolean; onSave: () => void }) {
  const pill = "rounded-full border border-white/25 px-4 py-1.5 text-sm hover:bg-white/10";
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {r.phone && <a className={pill} href={`tel:${r.phone.split(";")[0]}`}>Call {r.phone.split(";")[0]}</a>}
      {r.lat != null && <a className={pill} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`}>Directions</a>}
      <button className={pill} onClick={onSave}>{saved ? "Remove from saved" : "Save"}</button>
    </div>
  );
}
