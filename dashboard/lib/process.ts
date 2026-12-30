import { cache } from "react";
import { connection } from "next/server";
import { getDb } from "@/lib/db";

// 공정 1~6의 정상 범위와 측정값을 DB에서 조회한다 (서버 전용)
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

type MeasurementGroup = {
  title: string;
  keys: string[];
  defect: string;
  action: string;
};

export const measurementGroups: Partial<Record<number, MeasurementGroup[]>> = {
  5: [
    {
      title: "증착",
      keys: ["deposition_gas_flow", "film_uniformity"],
      defect: "막 두께 불균일",
      action: "증착 가스 유량계와 레시피를 점검하고 막 두께를 다시 측정",
    },
    {
      title: "이온주입",
      keys: ["ion_dose_error", "implant_depth_error"],
      defect: "이온주입 불량",
      action: "주입기의 빔 전류와 에너지 설정을 확인하고 주입 깊이를 다시 측정",
    },
  ],
  6: [
    {
      title: "CMP 연마와 배선 검사",
      keys: ["cmp_pressure", "line_resistance"],
      defect: "배선 저항 이상",
      action: "해당 로트를 보류하고 CMP 압력·패드와 앞 단계 도금·식각 이력을 확인",
    },
  ],
};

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
  {
    process: 5,
    name: "증착·이온주입",
    work: "PVD·CVD·ALD로 웨이퍼 위에 얇은 막을 쌓고(증착), 불순물 이온(인·비소·붕소)을 쏘아 넣은 뒤 열처리(RTP)로 원자 배열을 회복해 n형·p형 전기 성질을 만든다.",
    defect: "두께 불균일 · 이온주입 불량",
    defectDetail: "증착 막이 한쪽은 두껍고 한쪽은 얇거나 홈이 비는(Void) 불량, 또는 이온의 양·깊이가 목표와 달라지는 불량. 이온주입은 겉모습 변화가 적어 눈으로 확인하기 어렵다.",
    link: "증착은 가스 유량을 먼저 보고 막 두께 편차로 균일도를 확인한다. 이온주입은 주입량 오차를 공정 중 신호로 보고, 깊이 오차는 검사에서 별도로 확인한다. 주입량과 깊이는 빔 전류와 에너지 설정을 각각 살펴봐야 한다.",
    action: "이온 주입기와 증착 장비의 레시피(에너지·가스 유량)를 점검하고 RTP 열처리 상태를 확인",
    sources: [{ label: "강의 슬라이드 12-29, 5.1~5.6 (증착·이온주입)" }],
  },
  {
    process: 6,
    name: "금속 배선",
    work: "절연막에 길 모양의 홈을 파고 배리어 막과 구리 씨앗층을 입힌 뒤, 도금(ECP)으로 구리를 채우고 넘친 부분을 평평하게 갈아 내(CMP) 트랜지스터끼리 금속 길로 연결한다(다마신 공정).",
    defect: "끊김(Open) · 붙음(Short) · 빈틈(Void)",
    defectDetail: "배선이 중간에 끊겨 전기가 안 흐르거나(Open), 옆 배선과 붙어 엉뚱하게 흐르거나(Short), 속이 비어 저항이 커지는(Void) 불량.",
    link: "CMP 연마 압력이 범위를 벗어나면 연마 상태를 먼저 점검한다. 검사에서 배선 저항이 높으면 해당 로트를 보류하고, 도통 검사와 도금·연마 이력을 함께 확인해 끊김이나 빈틈의 가능성을 좁힌다.",
    action: "연마 장비(CMP) 압력을 점검하고 앞 단계 도금(ECP)·식각 이력을 함께 확인",
    sources: [{ label: "강의 슬라이드 12-29, 6.1~6.5 (금속 배선)" }],
  },
];
