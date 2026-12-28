import type { ReactNode } from "react";
import SpecChart from "@/components/SpecChart";
import { getProcessSpecs, processInfo, rangeText, type SpecWithReadings } from "@/lib/process";

// 간이 검사 확인 항목 3개를 공정별로 보여 주고, 슬라이드의 "생각해 볼 문제" 답을 덧붙인다
// 공정 3·4는 12-28 슬라이드의 질문이 달라서 따로 둔다
const laterQuestions: [string, string][] = [
  ["포토 불량은 다시 할 수 있고 식각 불량은 그럴 수 없다. 화면에서 어떻게 다르게 다룰까?", "포토는 '재작업', 식각은 '재작업 불가 · 보류/폐기'로 조치를 다르게 안내한다."],
  ["정렬이 어긋난 것은 어느 시점에 알 수 있을까?", "노광 중 정렬 위치 오차로 먼저 알 수 있고, 포토 검사의 정렬 어긋남 측정에서 확정한다."],
  ["앞 공정(산화)의 결과가 식각에 영향을 준다면, 그 연결을 어떻게 남길까?", "식각 로트마다 산화 배치 번호와 막 두께를 함께 남긴다(설비 시뮬레이션의 식각 검사 결과 표)."],
  ["문제가 생겼을 때 누구에게 무엇을 먼저 알려야 할까?", "해당 신호의 담당자에게 벗어난 값, 정상 범위, 할 일을 먼저 알린다(화면 맨 위 알림)."],
];
export default async function ProcessInspection() {
  const specs = await getProcessSpecs();
  const checkedAt = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

  return (
    <section id="inspection" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">공정 1~4 간이 검사</h2>
        <span className="text-sm text-muted">측정값과 기준은 실습용 예시</span>
      </div>

      <div className="rounded-lg border border-line bg-panel px-4 py-3 text-sm text-muted">
        <p>※ 결과는 통과 또는 보완. 공정 1을 통과한 뒤 공정 2로 진행 (3·4: 이전 공정이 남은 팀은 이어서 진행)</p>
        <p>※ 정답을 채점하는 검사가 아님. 조사한 근거와 화면이 서로 맞는지를 확인함</p>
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

  return (
    <article className="rounded-xl border border-line bg-panel px-6 py-5">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-lg font-bold text-accent">{info.process}</span>
        <div>
          <h3 className="text-xl font-bold">공정 {info.process}. {info.name}</h3>
          <p className="text-sm text-muted">
            고른 불량{" "}
            <span className="inline-block rounded-full border border-warn/40 bg-warn/10 px-2 py-0.5 text-xs font-bold text-warn">{info.defect}</span>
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
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="rounded-full border border-line bg-background px-3 py-1 text-accent hover:border-accent">
                {s.label} ↗
              </a>
            ) : (
              <span key={s.label} className="rounded-full border border-line bg-background px-3 py-1 text-muted">{s.label}</span>
            ),
          )}
        </div>
      </CheckItem>

      <CheckItem step={2} title="데이터 연결">
        <p>{info.link}</p>
        <div className="grid gap-4 xl:grid-cols-2">
          {specs.map((s) => (
            <SpecChart
              key={s.id}
              title={s.label}
              tag={s.role === "signal" ? "먼저 보이는 신호" : `불량 측정값 (${info.defect})`}
              unit={s.unit}
              cycle={s.cycle}
              range={rangeText(s)}
              min={s.min}
              max={s.max}
              points={s.readings.map(({ label, value }) => ({ label, value }))}
            />
          ))}
        </div>

        <div className="rounded-lg border border-line bg-background p-4">
          <h5 className="mb-3 font-bold text-accent">💭 생각해 볼 문제</h5>
          <dl className="grid gap-3 sm:grid-cols-2">
            {info.process > 2 ? (
              laterQuestions.map(([q, a]) => <Answer key={q} question={q}>{a}</Answer>)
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
          이 화면은 배포 주소에서 열리고, 위 그래프는 DB에서 읽은 측정값 {count}건으로 그렸어요.
          <span className="block text-sm text-muted">DB 조회 시각 {checkedAt} · 새로고침하면 다시 조회해요.</span>
        </p>
      </CheckItem>
    </article>
  );
}

function CheckItem({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-5 border-t border-line pt-4">
      <h4 className="mb-3 flex items-center gap-2 font-bold">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm text-accent">{step}</span>
        {title}
      </h4>
      <div className="flex flex-col gap-3 pl-8 leading-relaxed">{children}</div>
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
