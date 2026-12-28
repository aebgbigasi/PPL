import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import { getLines } from "@/lib/lines";

// 안쪽 페이지가 바뀌어도 사이드바는 그대로 남는 틀
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-screen">
      <Suspense fallback={<aside className="w-56 shrink-0 border-r border-line p-6 text-muted">불러오는 중...</aside>}>
        <SidebarContent />
      </Suspense>
      <main className="flex flex-1 flex-col gap-6 p-8">{children}</main>
    </div>
  );
}

async function SidebarContent() {
  const lines = await getLines();
  return <Sidebar lines={lines.map(({ id, name }) => ({ id, name }))} />;
}
