import { getProcessSpecs, isOut, processInfo, rangeText } from "@/lib/process";

// 현장 관리자가 가장 먼저 봐야 할 것: 최근 값이 정상 범위를 벗어난 항목
export default async function ProcessAlerts() {
  const specs = await getProcessSpecs();
  const alerts = specs.flatMap((spec) => {
    const last = spec.readings.at(-1);
    return last && isOut(spec, last.value) ? [{ spec, last }] : [];
  });

  if (alerts.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-line bg-panel px-6 py-4">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">✓</span>
        공정 1~4의 최근 측정값이 모두 정상 범위 안에 있어요.
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-warn bg-warn/10 px-6 py-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-warn">
        <span>⚠ 지금 확인할 것</span>
        <span className="rounded-full bg-warn px-2 py-0.5 text-sm text-background">{alerts.length}건</span>
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {alerts.map(({ spec, last }) => {
          const info = processInfo.find((p) => p.process === spec.process);
          return (
            <li key={spec.id} className="rounded-lg border-l-4 border-warn bg-background px-4 py-2.5">
              <p className="font-bold tabular-nums">
                공정 {spec.process} {info?.name} · {spec.label} {last.value}
                {spec.unit} <span className="font-normal text-muted">(정상 {rangeText(spec)}, {last.label})</span>
              </p>
              <p className="text-sm">
                {info?.defect} {spec.role === "signal" ? "위험" : "발생"} → {info?.action}
              </p>
            </li>
          );
        })}
      </ul>
      <a href="#inspection" className="mt-3 inline-block text-sm text-accent underline underline-offset-4">공정별 근거 보기</a>
    </section>
  );
}
