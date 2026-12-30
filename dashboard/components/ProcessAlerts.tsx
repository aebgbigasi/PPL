import { getProcessSpecs, isOut, measurementGroups, processInfo, rangeText } from "@/lib/process";

// 현장 관리자가 가장 먼저 봐야 할 것: 최근 값이 정상 범위를 벗어난 항목
export default async function ProcessAlerts() {
  const specs = await getProcessSpecs();
  const alerts = specs.flatMap((spec) => {
    const last = spec.readings.at(-1);
    return last && isOut(spec, last.value) ? [{ spec, last }] : [];
  });
  const incomplete = processInfo.filter(({ process }) => {
    const processSpecs = specs.filter((spec) => spec.process === process);
    const expectedKeys = measurementGroups[process]?.flatMap(({ keys }) => keys) ?? [];
    return processSpecs.length === 0
      || processSpecs.some((spec) => spec.readings.length === 0)
      || expectedKeys.some((key) => !processSpecs.some((spec) => spec.key === key));
  });
  const incompleteText = incomplete.map(({ process, name }) => `${process}. ${name}`).join(", ");

  if (alerts.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-panel px-6 py-4">
        {incomplete.length > 0
          ? `미측정 항목 또는 미등록 항목이 있는 공정 · ${incompleteText}`
          : "공정별 최근 측정값 · 이상 없음"}
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-warn bg-warn/10 px-6 py-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-warn">
        <span>알람</span>
        <span className="text-sm">{alerts.length}건</span>
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {alerts.map(({ spec, last }) => {
          const info = processInfo.find((p) => p.process === spec.process);
          const group = measurementGroups[spec.process]?.find(({ keys }) => keys.includes(spec.key));
          return (
            <li key={spec.id} className="rounded-lg border-l-4 border-warn bg-background px-4 py-2.5">
              <p className="font-bold tabular-nums">
                공정 {spec.process} {info?.name} · {spec.label} {last.value}
                {spec.unit} <span className="font-normal text-muted">(정상 {rangeText(spec)}, {last.label})</span>
              </p>
              <p className="text-sm">
                {group?.defect ?? info?.defect} {spec.role === "signal" ? "위험" : "검사 기준 이탈"} → {group?.action ?? info?.action}
              </p>
            </li>
          );
        })}
      </ul>
      {incomplete.length > 0 && (
        <p className="mt-3 text-sm">미측정 항목 또는 미등록 항목이 있는 공정 · {incompleteText}</p>
      )}
      <a href="#inspection" className="mt-3 inline-block text-sm text-accent underline underline-offset-4">공정별 근거 보기</a>
    </section>
  );
}
