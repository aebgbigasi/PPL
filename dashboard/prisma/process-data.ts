// 공정 1~6 실습용 예시 값. 실제 공장에서 잰 값이 아니다
const times = (startHour: number, step: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const minutes = startHour * 60 + i * step;
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  });
const numbers = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${String(i + 1).padStart(2, "0")}`);

export const processSpecs = [
  {
    process: 1, key: "rinse_particles", label: "세정수 입자 수", unit: "개/mL", role: "signal",
    cycle: "시간 단위 (10분마다)", min: null, max: 10, owner: "세정 공정 엔지니어",
    labels: times(9, 10, 12), values: [4, 5, 4, 6, 5, 7, 11, 14, 9, 6, 5, 4],
  },
  {
    process: 1, key: "surface_particles", label: "웨이퍼 표면 입자 수", unit: "개", role: "result",
    cycle: "웨이퍼 단위 (1장마다)", min: null, max: 30, owner: "품질 검사 담당자",
    labels: numbers("W", 12), values: [12, 14, 11, 15, 13, 16, 24, 37, 33, 18, 14, 13],
  },
  {
    process: 2, key: "furnace_temp", label: "확산로 온도", unit: "℃", role: "signal",
    cycle: "시간 단위 (5분마다)", min: 995, max: 1005, owner: "산화 공정 엔지니어",
    labels: times(13, 5, 12),
    values: [999.6, 1000.2, 1000.5, 999.8, 1000.9, 1001.4, 1002.2, 1003.1, 1004, 1005.3, 1006.6, 1007.8],
  },
  {
    process: 2, key: "oxide_thickness", label: "산화막 두께", unit: "nm", role: "result",
    cycle: "배치 단위 (한 번 넣을 때마다)", min: 95, max: 105, owner: "품질 검사 담당자",
    labels: numbers("B", 8), values: [99.2, 100.4, 101.1, 99.7, 100.6, 100.9, 102.3, 106.4],
  },
  {
    process: 3, key: "align_error", label: "노광 정렬 위치 오차", unit: "nm", role: "signal",
    cycle: "웨이퍼 단위 (1장마다)", min: -6, max: 6, owner: "노광 장비 담당자",
    labels: numbers("W", 12), values: [0.8, -1.2, 0.5, 1.9, 2.4, 3.1, 4.2, 5.3, 6.8, 7.9, 2.1, 0.9],
  },
  {
    process: 3, key: "overlay", label: "정렬 어긋남", unit: "nm", role: "result",
    cycle: "웨이퍼 단위 (검사 때)", min: null, max: 8, owner: "품질 검사 담당자",
    labels: numbers("W", 12), values: [3.1, 3.4, 2.8, 3.9, 4.2, 4.8, 5.9, 6.7, 9.2, 10.4, 4.1, 3.3],
  },
  {
    process: 4, key: "rf_power", label: "플라즈마 전력", unit: "W", role: "signal",
    cycle: "시간 단위 (1초마다)", min: 480, max: 520, owner: "식각 공정 엔지니어",
    labels: Array.from({ length: 12 }, (_, i) => `${i + 1}초`), values: [501, 499, 502, 498, 496, 493, 489, 485, 481, 477, 473, 470],
  },
  {
    process: 4, key: "residue", label: "남은 막 두께", unit: "nm", role: "result",
    cycle: "웨이퍼 단위 (1장마다)", min: null, max: 2, owner: "품질 검사 담당자",
    labels: numbers("E", 8), values: [0.8, 0.9, 0.7, 1.1, 1.0, 1.4, 1.8, 2.7],
  },
  {
    process: 5, key: "deposition_gas_flow", label: "증착 가스 유량", unit: "sccm", role: "signal",
    cycle: "시간 단위 (1분마다)", min: 95, max: 105, owner: "증착 공정 엔지니어",
    labels: times(14, 1, 12), values: [99.2, 100.1, 99.8, 101.0, 101.8, 102.5, 103.3, 104.9, 106.2, 107.4, 101.6, 100.2],
  },
  {
    process: 5, key: "ion_dose_error", label: "이온 주입량 오차", unit: "%", role: "signal",
    cycle: "웨이퍼 단위 (1장마다)", min: -5, max: 5, owner: "이온주입 공정 엔지니어",
    labels: numbers("I", 12), values: [0.6, -0.8, 1.2, 1.5, 2.3, 3.1, 3.9, 4.6, 5.4, 6.2, 1.8, 0.7],
  },
  {
    process: 5, key: "film_uniformity", label: "증착 막 두께 편차", unit: "nm", role: "result",
    cycle: "웨이퍼 단위 (검사 때)", min: null, max: 5, owner: "품질 검사 담당자",
    labels: numbers("D", 12), values: [1.4, 1.8, 1.5, 2.1, 2.4, 2.9, 3.5, 4.2, 5.8, 6.4, 2.2, 1.7],
  },
  {
    process: 5, key: "implant_depth_error", label: "이온 주입 깊이 오차", unit: "%", role: "result",
    cycle: "웨이퍼 단위 (검사 때)", min: 0, max: 5, owner: "품질 검사 담당자",
    labels: numbers("I", 12), values: [1.1, 1.4, 1.2, 2.1, 2.5, 2.9, 3.4, 4.7, 5.3, 6.1, 2.3, 1.8],
  },
  {
    process: 6, key: "cmp_pressure", label: "CMP 연마 압력", unit: "psi", role: "signal",
    cycle: "시간 단위 (1분마다)", min: 2.8, max: 3.2, owner: "CMP 설비 담당자",
    labels: times(15, 1, 12), values: [3.0, 2.98, 3.02, 3.05, 3.09, 3.14, 3.19, 3.23, 3.28, 3.31, 3.04, 3.01],
  },
  {
    process: 6, key: "line_resistance", label: "배선 저항", unit: "Ω", role: "result",
    cycle: "웨이퍼 단위 (검사 때)", min: 0.8, max: 1.5, owner: "품질 검사 담당자",
    labels: numbers("M", 12), values: [1.1, 1.12, 1.09, 1.15, 1.18, 1.24, 1.32, 1.41, 1.62, 1.78, 1.21, 1.14],
  },
];
