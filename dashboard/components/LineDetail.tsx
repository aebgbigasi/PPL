"use client";

import { useEffect, useState } from "react";
import KpiCard from "@/components/KpiCard";
import TrendChart, { HISTORY } from "@/components/TrendChart";
import { nextTick, TEMP_LIMIT, type Line } from "@/lib/mock";
import { useDashboardStore } from "@/lib/store";

// 라인 하나의 수율과 온도를 1초마다 보여 준다
export default function LineDetail({ initialLine }: { initialLine: Line }) {
  const [history, setHistory] = useState<Line[]>([initialLine]); // 시작 값은 DB에서 온다
  const line = history[history.length - 1];
  const lineId = initialLine.id;
  const selectLine = useDashboardStore((s) => s.selectLine);

  // 주소로 바로 들어와도 선택된 라인이 맞게 저장되도록
  useEffect(() => {
    selectLine(lineId);
  }, [lineId, selectLine]);

  useEffect(() => {
    const timer = setInterval(
      () => setHistory((prev) => [...prev.slice(1 - HISTORY), ...nextTick(prev.slice(-1))]),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const isAlarm = line.temp > TEMP_LIMIT;

  return (
    <>
      <section className="grid grid-cols-3 gap-4">
        <KpiCard title="수율" value={`${line.yield.toFixed(1)}%`} />
        <KpiCard title="온도" value={`${line.temp.toFixed(1)}℃`} warn={isAlarm} />
        <KpiCard title="상태" value={isAlarm ? "온도 초과" : "정상"} warn={isAlarm} />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <TrendChart title="온도 추이" values={history.map((l) => l.temp)} unit="℃" min={65} max={90} limit={TEMP_LIMIT} />
        <TrendChart title="수율 추이" values={history.map((l) => l.yield)} unit="%" min={90} max={100} />
      </section>
      <p className="text-sm text-muted">DB 값에서 시작해 1초마다 바뀌는 모의 데이터예요.</p>
    </>
  );
}
