"use client";

import { useState, type PointerEvent } from "react";

export const HISTORY = 60; // 그래프에 남기는 개수 (1초에 하나 = 최근 1분)

type TrendChartProps = {
  title: string;
  values: number[]; // 오래된 값 → 최신 값
  unit: string;
  min: number; // 세로축 범위
  max: number;
  limit?: number; // 기준선. 넘으면 주황색으로 강조
};

// 값의 최근 1분 변화를 선으로 그린다. 최신 값이 항상 오른쪽 끝에 온다
export default function TrendChart({ title, values, unit, min, max, limit }: TrendChartProps) {
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);

  const offset = HISTORY - values.length; // 아직 안 채워진 왼쪽 칸 수
  const x = (slot: number) => (slot / (HISTORY - 1)) * 100;
  const y = (value: number) => 100 - ((value - min) / (max - min)) * 100;

  const latest = values[values.length - 1];
  const isAlarm = limit !== undefined && latest > limit;
  const points = values.map((v, i) => `${x(offset + i)},${y(v)}`).join(" ");

  // 마우스를 올린 칸 (빈 칸이면 가장 오래된 값)
  const slot = hoverSlot === null ? null : Math.max(hoverSlot, offset);
  const hovered = slot === null ? null : values[slot - offset];

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHoverSlot(Math.round(ratio * (HISTORY - 1)));
  };

  return (
    <article className="min-w-0 rounded-xl border border-line bg-panel px-5 py-4">
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-sm text-muted">{title}</h3>
        <p className="text-lg font-bold tabular-nums">
          {isAlarm && <span className="mr-2 text-sm text-warn">⚠ 기준 초과</span>}
          {latest.toFixed(1)}
          {unit}
        </p>
      </header>

      <div className="flex gap-2">
        <div className="flex h-28 flex-col justify-between text-right text-xs tabular-nums text-muted">
          <span>{max}</span>
          <span>{min}</span>
        </div>

        <div
          className="relative h-28 min-w-0 flex-1 border-y border-line"
          onPointerMove={handleMove}
          onPointerDown={handleMove}
          onPointerLeave={() => setHoverSlot(null)}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={`${title} 최근 1분 추이, 현재 ${latest.toFixed(1)}${unit}`}
          >
            {limit !== undefined && (
              <line x1="0" x2="100" y1={y(limit)} y2={y(limit)} className="stroke-warn" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            )}
            {slot !== null && (
              <line x1={x(slot)} x2={x(slot)} y1="0" y2="100" className="stroke-muted" vectorEffect="non-scaling-stroke" />
            )}
            <polyline points={points} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {limit !== undefined && (
            <span className="pointer-events-none absolute left-1 -translate-y-full text-xs text-muted" style={{ top: `${y(limit)}%` }}>
              기준 {limit}
              {unit}
            </span>
          )}

          {/* 최신 값(또는 마우스를 올린 값) 위치의 점 */}
          <span
            className={`pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-panel ${isAlarm && hovered === null ? "bg-warn" : "bg-accent"}`}
            style={{ left: `${x(slot ?? HISTORY - 1)}%`, top: `${y(hovered ?? latest)}%` }}
          />

          {slot !== null && hovered !== null && (
            <p
              className="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-md border border-line bg-background px-2 py-1 text-xs tabular-nums"
              style={x(slot) > 50 ? { right: `${102 - x(slot)}%` } : { left: `${x(slot) + 2}%` }}
            >
              {slot === HISTORY - 1 ? "지금" : `${HISTORY - 1 - slot}초 전`} · <b>{hovered.toFixed(1)}{unit}</b>
            </p>
          )}
        </div>
      </div>
      <p className="mt-1 flex justify-between pl-8 text-xs text-muted">
        <span>1분 전</span>
        <span>지금</span>
      </p>
    </article>
  );
}
