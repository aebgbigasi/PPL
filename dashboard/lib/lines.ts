import { cache } from "react";
import { connection } from "next/server";
import { getDb } from "@/lib/db";

// 라인 전체 조회 (서버 전용). connection(): 빌드 때가 아니라 접속할 때마다 DB를 읽는다
// cache(): 한 번의 요청에서 사이드바와 페이지가 같이 불러도 조회는 한 번만 한다
export const getLines = cache(async () => {
  await connection();
  return getDb().line.findMany({ orderBy: { id: "asc" } });
});
