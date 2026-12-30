"use client";

import { useEffect, useState } from "react";
import KpiCard from "@/components/KpiCard";
import TempGauge from "@/components/TempGauge";
import TrendChart, { HISTORY } from "@/components/TrendChart";
import { nextTick, TEMP_LIMIT, type Line } from "@/lib/mock";
import { useDashboardStore } from "@/lib/store";

// DB에서 받은 값에서 시작해 1초마다 가짜로 흔들면서 KPI 카드, 온도 그래프, 라인 표를 그린다
export default function LiveLines({ initialLines }: { initialLines: Line[] }) {
  const [history, setHistory] = useState<Line[][]>([initialLines]); // 최근 1분 기록
  const lines = history[history.length - 1];
  const selectedLineId = useDashboardStore((s) => s.selectedLineId);

  useEffect(() => {
    const timer = setInterval(
      () => setHistory((prev) => [...prev.slice(1 - HISTORY), nextTick(prev[prev.length - 1])]),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const avgYield = lines.length > 0 ? lines.reduce((sum, l) => sum + l.yield, 0) / lines.length : null;
  const alarms = lines.filter((l) => l.temp > TEMP_LIMIT).length;

  return (
    <>
      <section aria-label="라인 요약">
        <p className="mb-2 text-sm text-muted">라인 수율·온도는 DB 초기값을 바탕으로 모의 갱신합니다.</p>
        <div className="grid grid-cols-3 gap-4">
          <KpiCard title="평균 수율" value={avgYield === null ? "미측정" : `${avgYield.toFixed(1)}%`} />
          <KpiCard title="등록 라인" value={`${lines.length}개`} />
          <KpiCard title="온도 알람" value={lines.length === 0 ? "미측정" : `${alarms}건`} warn={alarms > 0} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold">
          라인별 온도 추이
          <span className="ml-2 text-sm font-normal text-muted">최근 1분 · 모의 데이터</span>
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {lines.map((l, i) => (
            <TrendChart key={l.id} title={l.name} values={history.map((h) => h[i].temp)} unit="℃" min={65} max={90} limit={TEMP_LIMIT} />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-panel px-6 py-5">
        <h2 className="mb-4 text-lg font-bold">
          라인별 현황
          <span className="ml-2 text-sm font-normal text-muted">
            1초마다 갱신 · 기준 온도 {TEMP_LIMIT}℃
          </span>
        </h2>
        <table className="w-full text-left tabular-nums">
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              <th className="py-3">라인</th>
              <th>수율 (%)</th>
              <th>온도 (℃)</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const isAlarm = l.temp > TEMP_LIMIT;
              const isSelected = l.id === selectedLineId; // 사이드바에서 고른 라인 강조
              return (
                <tr
                  key={l.id}
                  className={`border-b border-line ${isAlarm ? "bg-warn/10" : ""} ${isSelected ? "outline outline-2 -outline-offset-2 outline-accent" : ""}`}
                >
                  <td className="py-3">{l.name}</td>
                  <td>{l.yield.toFixed(1)}</td>
                  <td>
                    <div className="flex items-center gap-3 pr-6">
                      <span className="w-10">{l.temp.toFixed(1)}</span>
                      <TempGauge temp={l.temp} />
                    </div>
                  </td>
                  <td className={`font-bold ${isAlarm ? "text-warn" : "text-accent"}`}>
                    {isAlarm ? "온도 초과" : "정상"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}
