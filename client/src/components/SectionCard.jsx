export default function SectionCard({ title, items }) {
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 shadow-lg shadow-slate-950/40">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-cyan-300">{title}</h3>
      {items?.length ? (
        <ul className="space-y-2 text-sm leading-relaxed text-slate-200">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="rounded-md bg-slate-800/60 p-3">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">No findings yet.</p>
      )}
    </section>
  );
}
