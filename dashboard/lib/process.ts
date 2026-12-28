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
  {
    process: 3,
    name: "포토",
    work: "감광액을 얇게 바르고(도포), 마스크를 대고 빛을 비춘 뒤(노광), 약품으로 씻어(현상) 회로 무늬를 만들고 검사한다.",
    defect: "정렬 불량",
    defectDetail: "아래층과 무늬의 위치가 어긋나는 불량. 식각 전에 발견하면 감광액을 벗기고 다시 할 수 있다(재작업).",
    link: "노광 중 정렬 위치 오차가 커지면 검사에서 잰 정렬 어긋남도 커진다. 그래서 위치 오차를 먼저 보고, 정렬 어긋남 측정값으로 불량을 확정한다.",
    action: "식각 투입을 보류하고 노광기 정렬을 다시 맞춘 뒤 재작업",
    sources: [{ label: "강의 슬라이드 12-28, 3.1~3.6 (포토)" }],
  },
  {
    process: 4,
    name: "식각",
    work: "감광액이 덮지 않은 부분의 막만 플라즈마로 깎아 내고, 감광액을 벗겨 무늬를 남긴다. 되돌릴 수 없는 공정이다.",
    defect: "덜 깎임",
    defectDetail: "깎아야 할 바닥에 막이 남는 불량. 식각은 다시 할 수 없으므로 해당 웨이퍼는 보류하거나 폐기한다.",
    link: "플라즈마 전력이 낮아지면 깎는 힘이 약해져 막이 남는다. 앞 공정 산화막이 두꺼워도 같은 결과가 날 수 있어 산화막 두께를 함께 확인한다.",
    action: "장비를 즉시 멈추고 전원부와 앞 공정 산화막 두께를 확인",
    sources: [{ label: "강의 슬라이드 12-28, 4.1~4.4 (식각)" }],
  },
];
