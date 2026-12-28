import { Suspense } from "react";
import Clock from "@/components/Clock";
import LiveLines from "@/components/LiveLines";
import ProcessAlerts from "@/components/ProcessAlerts";
import ProcessInspection from "@/components/ProcessInspection";
import { getLines } from "@/lib/lines";

export default function DashboardPage() {
  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">반도체 공정 운영 대시보드</h1>
        <Clock />
      </header>
      <Suspense fallback={<p className="text-muted">공정 알림을 불러오는 중...</p>}>
        <ProcessAlerts />
      </Suspense>
      <Suspense fallback={<p className="text-muted">라인 정보를 불러오는 중...</p>}>
        <LinesContent />
      </Suspense>
      <Suspense fallback={<p className="text-muted">공정 검사 내용을 불러오는 중...</p>}>
        <ProcessInspection />
      </Suspense>
    </>
  );
}

// DB에서 라인을 조회해 화면(클라이언트 컴포넌트)에 넘긴다
async function LinesContent() {
  return <LiveLines initialLines={await getLines()} />;
}
