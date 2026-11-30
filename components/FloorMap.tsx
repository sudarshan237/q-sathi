import { FLOOR_NAMES, ROOMS } from "@/lib/hospital";

export default function FloorMap({ floor, highlight }: { floor: number; highlight?: string }) {
  const rooms = ROOMS.filter((r) => r.floor === floor);
  return (
    <div className="overflow-x-auto rounded-2xl border bg-white p-3">
      <p className="mb-2 text-sm font-bold text-slate-700">{FLOOR_NAMES[floor]}</p>
      <svg viewBox="0 0 420 260" className="h-auto w-full min-w-[320px]" role="img"
        aria-label={`Floor plan of the ${FLOOR_NAMES[floor]}`}>
        <rect x="0" y="0" width="420" height="260" rx="12" className="fill-slate-50" />
        <rect x="20" y="105" width="380" height="50" className="fill-amber-50" />
        <text x="235" y="134" textAnchor="middle" fontSize="10" className="fill-slate-400">CORRIDOR →</text>
        <rect x="24" y="112" width="40" height="36" rx="6" className="fill-teal-700" />
        <text x="44" y="134" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-white">
          {floor === 0 ? "ENTRY" : "LIFT"}
        </text>
        {rooms.map((r) => {
          const on = r.code === highlight;
          return (
            <g key={r.code}>
              <rect x={r.rect.x} y={r.rect.y} width={r.rect.w} height={r.rect.h} rx="8"
                className={on ? "fill-amber-300 stroke-amber-600 animate-pulse" : "fill-slate-100 stroke-slate-300"}
                strokeWidth={on ? 3 : 1.5} />
              <text x={r.rect.x + r.rect.w / 2} y={r.rect.y + 38} textAnchor="middle"
                fontSize="14" fontWeight="800" className="fill-slate-800">{r.code}</text>
              <text x={r.rect.x + r.rect.w / 2} y={r.rect.y + 56} textAnchor="middle"
                fontSize="10" className="fill-slate-600">{r.short}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-xs text-slate-500">Schematic demo plan, not to scale.</p>
    </div>
  );
}