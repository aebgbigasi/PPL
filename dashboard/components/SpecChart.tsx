"use client";

import { useState, type PointerEvent } from "react";

type SpecChartProps = {
  title: string;
  tag: string; // 먼저 보이는 신호 / 불량 측정값
  unit: string;
  cycle: string;
  range: string;
  min: number | null;
  max: number | null;
  points: { label: string; value: number }[];
};

// 측정값을 정상 범위(옅은 띠)와 함께 그린다. 범위를 벗어난 점은 주황색
export default function SpecChart({ title, tag, unit, cycle, range, min, max, points }: SpecChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const last = points.at(-1);
  if (!last) {
    return (
      <article className="min-w-0 rounded-lg border border-line bg-background px-4 py-4">
        <span className="block text-xs text-muted">{tag}</span>
        <h5 className="mt-1.5 font-bold">{title}</h5>
        <p className="mt-3 text-sm text-muted">미측정 · DB에 기록된 측정값이 없습니다.</p>
        <p className="mt-2 text-sm text-muted">정상 범위 {range} · {cycle}</p>
      </article>
    );
  }

  const values = points.map((p) => p.value);
  const top = Math.max(...values, max ?? -Infinity);
  const bottom = min === null ? 0 : Math.min(...values, min);
  const pad = (top - bottom) * 0.15;
  const high = top + pad;
  const low = min === null ? 0 : bottom - pad;

  const x = (i: number) => ((i + 0.5) / points.length) * 100;
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100;
  const out = (value: number) => (min !== null && value < min) || (max !== null && value > max);

  const hoveredPoint = hover === null ? undefined : points[hover];
  const firstOut = points.find((p) => out(p.value));
  const bandTop = max === null ? 0 : y(max);
  const bandBottom = min === null ? 100 : y(min);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const index = Math.floor(((e.clientX - box.left) / box.width) * points.length);
    setHover(Math.min(points.length - 1, Math.max(0, index)));
  };

  return (
    <article className="min-w-0 rounded-lg border border-line bg-background px-4 py-4">
      <span className="block text-xs text-muted">{tag}</span>
      <header className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <h5 className="font-bold">{title}</h5>
        <p className="font-bold tabular-nums">
          {out(last.value) && <span className="mr-2 text-sm text-warn">기준 벗어남</span>}
          {last.value}
          {unit}
        </p>
      </header>

      <div
        className="relative mt-3 h-32"
        role="img"
        aria-label={`${title}, 최근 값 ${last.value}${unit}, 정상 범위 ${range}`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setHover(null)}
      >
        <div className="absolute inset-x-0 border-y border-dashed border-accent/50 bg-accent/10" style={{ top: `${bandTop}%`, height: `${bandBottom - bandTop}%` }} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map((p, i) => (
          <span
            key={p.label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background ${hover === i ? "size-3.5" : "size-2.5"} ${out(p.value) ? "bg-warn" : "bg-accent"}`}
            style={{ left: `${x(i)}%`, top: `${y(p.value)}%` }}
          />
        ))}
        {hover !== null && hoveredPoint && (
          <p
            className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-line bg-panel px-2 py-1 text-xs tabular-nums"
            style={x(hover) > 50 ? { right: `${103 - x(hover)}%` } : { left: `${x(hover) + 3}%` }}
          >
            {hoveredPoint.label} · <b>{hoveredPoint.value}{unit}</b>
            {out(hoveredPoint.value) && <span className="text-warn"> · 기준 벗어남</span>}
          </p>
        )}
      </div>

      <p className="mt-1 flex justify-between text-xs tabular-nums text-muted">
        <span>{points[0].label}</span>
        <span>{last.label}</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        정상 범위(옅은 띠) {range} · {cycle}
        {firstOut && <span className="block text-foreground">처음 벗어난 때: {firstOut.label} ({firstOut.value}{unit})</span>}
      </p>

      <details className="group mt-2 text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-1 text-muted marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-block transition-transform group-open:rotate-90">▸</span>
          DB 값 {points.length}건 표로 보기
        </summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <tbody>
            {points.map((p) => (
              <tr key={p.label} className="border-t border-line">
                <th className="py-1 font-normal text-muted">{p.label}</th>
                <td>{p.value}{unit}</td>
                <td className={out(p.value) ? "text-warn" : "text-muted"}>{out(p.value) ? "벗어남" : "정상"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}
