import { cache } from "react";
import { connection } from "next/server";
import { getDb } from "@/lib/db";

// 공정 1·2의 정상 범위와 측정값을 DB에서 조회한다 (서버 전용)
export const getProcessSpecs = cache(async () => {
  await connection();
  return getDb().processSpec.findMany({
    orderBy: { id: "asc" },
    include: { readings: { orderBy: { seq: "asc" } } },
  });
});

export type SpecWithReadings = Awaited<ReturnType<typeof getProcessSpecs>>[number];

type Range = { min: number | null; max: number | null };

export const isOut = ({ min, max }: Range, value: number) =>
  (min !== null && value < min) || (max !== null && value > max);

export const rangeText = ({ min, max, unit }: Range & { unit: string }) =>
  min !== null && max !== null ? `${min}~${max}${unit}` : max !== null ? `${max}${unit} 이하` : `${min}${unit} 이상`;

// 18번 슬라이드 확인 항목에 쓰는 설명
export const processInfo = [
  {
    process: 1,
    name: "웨이퍼 제조",
    work: "모래에서 얻은 고순도 실리콘을 녹여 단결정 기둥(잉곳)으로 키우고, 얇게 잘라 연마·세정·검사를 거쳐 웨이퍼를 만든다.",
    defect: "표면 결함",
    defectDetail: "웨이퍼 표면에 먼지(입자), 긁힘, 얼룩이 남는 불량. 웨이퍼 1장에 칩 수백 개를 만들기 때문에 이후 모든 공정에 영향을 준다.",
    link: "세정수(초순수)에 입자가 섞이면 씻어 내야 할 웨이퍼 표면에 오히려 입자가 남을 수 있다. 그래서 세정수 입자 수를 먼저 보고, 표면 입자 수로 실제 불량을 확인한다.",
    action: "세정을 멈추고 세정수 필터를 점검",
    sources: [
      { label: "강의 슬라이드 6~10쪽 (웨이퍼 제조)" },
      { label: "삼성전자 반도체 뉴스룸, 세정 공정 파헤치기", href: "https://news.samsungsemiconductor.com/kr/?p=24796" },
      { label: "비즈워치, 반도체가 샤워하는 물 초순수", href: "https://news.bizwatch.co.kr/article/industry/2023/03/31/0035" },
    ],
  },
  {
    process: 2,
    name: "산화",
    work: "뜨거운 확산로에 웨이퍼 여러 장을 넣고 산소나 수증기를 흘려, 표면의 실리콘을 산화막(SiO₂)으로 바꾼다. 산화막은 보호막·절연막·가림막 역할을 한다.",
    defect: "두께 불량",
    defectDetail: "산화막이 목표보다 두껍거나 얇게 자라는 불량. 절연과 보호 역할을 제대로 하지 못한다.",
    link: "온도가 높을수록 산화막이 빨리 자란다. 그래서 확산로 온도가 기준을 벗어나는지 먼저 보고, 꺼낸 뒤 잰 산화막 두께로 실제 불량을 확인한다.",
    action: "다음 배치 투입을 멈추고 확산로 온도를 점검",
    sources: [
      { label: "강의 슬라이드 12~16쪽 (산화)" },
      { label: "삼성반도체 뉴스룸, 8대 공정 2탄 산화공정", href: "https://news.samsungsemiconductor.com/kr/%EB%B0%98%EB%8F%84%EC%B2%B4-8%EB%8C%80-%EA%B3%B5%EC%A0%95-2%ED%83%84-%EC%9B%A8%EC%9D%B4%ED%8D%BC-%ED%91%9C%EB%A9%B4%EC%9D%84-%EB%B3%B4%ED%98%B8%ED%95%98%EB%8A%94-%EC%82%B0%ED%99%94%EA%B3%B5%EC%A0%95/" },
    ],
  },
];
