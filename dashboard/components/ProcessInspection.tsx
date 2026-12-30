import type { ReactNode } from "react";
import SpecChart from "@/components/SpecChart";
import { getProcessSpecs, measurementGroups, processInfo, rangeText, type SpecWithReadings } from "@/lib/process";

// 간이 검사 확인 항목 3개를 공정별로 보여 주고, 슬라이드의 "생각해 볼 문제" 답을 덧붙인다
// 공정 3·4는 12-28 슬라이드의 질문이 달라서 따로 둔다
const photoEtchQuestions = [
  ["포토 불량은 다시 할 수 있고 식각 불량은 그럴 수 없다. 화면에서 어떻게 다르게 다룰까?", "포토는 '재작업', 식각은 '재작업 불가 · 보류/폐기'로 조치를 다르게 안내한다."],
  ["정렬이 어긋난 것은 어느 시점에 알 수 있을까?", "노광 중 정렬 위치 오차로 먼저 알 수 있고, 포토 검사의 정렬 어긋남 측정에서 확정한다."],
  ["앞 공정(산화)의 결과가 식각에 영향을 준다면, 그 연결을 어떻게 남길까?", "식각 로트마다 산화 배치 번호와 막 두께를 함께 남긴다(공정 모니터링의 식각 검사 결과 표)."],
  ["문제가 생겼을 때 누구에게 무엇을 먼저 알려야 할까?", "해당 신호의 담당자에게 벗어난 값, 정상 범위, 할 일을 먼저 알린다(화면 맨 위 알림)."],
];

const reviewQuestions: Partial<Record<number, string[][]>> = {
  3: photoEtchQuestions,
  4: photoEtchQuestions,
  5: [
    ["반복되는 공정에서 몇 번째 층인지 어떻게 구분할까?", "이력에 웨이퍼 ID와 층 번호를 함께 기록한다. 현재 예시 차트는 측정 시각 또는 웨이퍼 번호를 표시한다."],
    ["이온주입이 잘 됐는지 어떻게 확인할까?", "장비가 기록한 주입량 오차와 검사에서 측정한 주입 깊이 오차를 각각 기준과 비교한다."],
  ],
  6: [
    ["설비가 조금씩 나빠질 때 언제 이상으로 판단할까?", "CMP 압력이 실습 기준인 2.8~3.2 psi를 벗어나면 알람을 표시한다. 기준 안에 있어도 연속으로 한쪽에 가까워지는지 추이를 확인한다."],
    ["배선 끊김이 의심되면 어느 공정부터 되짚을까?", "해당 로트의 배선 저항과 도통 검사 결과를 확인한 뒤 CMP 연마, 도금(ECP), 홈 식각 이력을 점검한다."],
  ],
};
export default async function ProcessInspection() {
  const specs = await getProcessSpecs();
  const checkedAt = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

  return (
    <section id="inspection" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">공정 1~{processInfo.at(-1)?.process} 간이 검사</h2>
        <span className="text-sm text-muted">측정값과 기준은 실습용 예시</span>
      </div>

      <div className="rounded-lg border border-line bg-panel px-4 py-3 text-sm text-muted">
        <p>공정 조사 자료, 불량과 측정값의 관계, 배포 화면의 DB 조회를 확인합니다.</p>
      </div>

      {processInfo.map((info) => (
        <ProcessPanel key={info.process} info={info} specs={specs.filter((s) => s.process === info.process)} checkedAt={checkedAt} />
      ))}
    </section>
  );
}

type PanelProps = { info: (typeof processInfo)[number]; specs: SpecWithReadings[]; checkedAt: string };

function ProcessPanel({ info, specs, checkedAt }: PanelProps) {
  const signal = specs.find((s) => s.role === "signal");
  const count = specs.reduce((sum, s) => sum + s.readings.length, 0);
  const questions = reviewQuestions[info.process];
  const groups = measurementGroups[info.process] ?? [];
  const ungroupedSpecs = specs.filter((spec) => !groups.some(({ keys }) => keys.includes(spec.key)));

  return (
    <article className="rounded-xl border border-line bg-panel px-6 py-5">
      <header className="flex flex-wrap items-center gap-3">
        <div>
          <h3 className="text-xl font-bold">공정 {info.process}. {info.name}</h3>
          <p className="text-sm text-muted">
            고른 불량{" "}
            <span className="font-bold text-foreground">{info.defect}</span>
          </p>
        </div>
      </header>

      <CheckItem step={1} title="공정 조사">
        <p><b>하는 일</b> {info.work}</p>
        <p>{info.defectDetail}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">참고한 자료</span>
          {info.sources.map((s) =>
            s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-4">
                {s.label}
              </a>
            ) : (
              <span key={s.label} className="text-muted">{s.label}</span>
            ),
          )}
        </div>
      </CheckItem>

      <CheckItem step={2} title="데이터 연결">
        <p>{info.link}</p>
        {groups.map(({ title, keys, defect }) => {
          const groupSpecs = keys.flatMap((key) => specs.filter((spec) => spec.key === key));
          return (
            <div key={title} className="space-y-2">
              <h5 className="text-sm font-bold">{title}</h5>
              {groupSpecs.length < keys.length && (
                <p className="text-sm text-muted">일부 측정 항목이 DB에 등록되지 않았습니다.</p>
              )}
              <SpecCharts specs={groupSpecs} defect={defect} />
            </div>
          );
        })}
        {ungroupedSpecs.length > 0 && <SpecCharts specs={ungroupedSpecs} defect={info.defect} />}
        {specs.length === 0 && <p className="text-sm text-muted">이 공정은 등록된 측정 항목이 없습니다.</p>}

        <div className="rounded-lg border border-line bg-background p-4">
          <h5 className="mb-3 font-bold text-accent">검토 사항</h5>
          <dl className="grid gap-3 sm:grid-cols-2">
            {questions ? (
              questions.map(([q, a]) => <Answer key={q} question={q}>{a}</Answer>)
            ) : (
              <>
            <Answer question="불량 발생 이전에 관찰 가능한 신호는?">{signal?.label}</Answer>
            <Answer question="신호의 기록 주기는?">
              {specs.map((s) => `${s.label}: ${s.cycle}`).join(" / ")}
            </Answer>
            <Answer question="정상 범위의 기준은 누가 정하고, 어디에 저장하는가?">
              {specs.map((s) => `${s.label} ${rangeText(s)} (${s.owner})`).join(" / ")}. DB의 ProcessSpec 표에 저장
            </Answer>
            <Answer question="현장 관리자가 즉시 인지해야 할 정보는?">
              어떤 항목이 기준을 얼마나 벗어났는지와 할 일({info.action}). 화면 맨 위 알림으로 표시
            </Answer>
              </>
            )}
          </dl>
        </div>
      </CheckItem>

      <CheckItem step={3} title="화면 동작">
        <p>
          {count > 0 ? `그래프는 DB 측정값 ${count}건을 사용합니다.` : "DB에 기록된 측정값이 없습니다."}
          <span className="block text-sm text-muted">DB 조회 시각 {checkedAt} · 새로고침 시 다시 조회합니다.</span>
        </p>
      </CheckItem>
    </article>
  );
}

function SpecCharts({ specs, defect }: { specs: SpecWithReadings[]; defect: string }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {specs.map((spec) => (
        <SpecChart
          key={spec.id}
          title={spec.label}
          tag={spec.role === "signal" ? "먼저 보이는 신호" : `검사 결과 · ${defect}`}
          unit={spec.unit}
          cycle={spec.cycle}
          range={rangeText(spec)}
          min={spec.min}
          max={spec.max}
          points={spec.readings.map(({ label, value }) => ({ label, value }))}
        />
      ))}
    </div>
  );
}

function CheckItem({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-5 border-t border-line pt-4">
      <h4 className="mb-3 flex items-center gap-2 font-bold">
        {step}. {title}
      </h4>
      <div className="flex flex-col gap-3 leading-relaxed">{children}</div>
    </section>
  );
}

function Answer({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div className="rounded-md bg-panel px-3 py-2">
      <dt className="text-xs font-bold text-muted">{question}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}
