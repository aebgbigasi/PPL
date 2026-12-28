// 라인 타입과 실시간 흉내. 라인 데이터 자체는 DB에 있다(prisma/seed.ts로 입력).
// 1초마다 흔드는 값은 8회차에 실시간 서버 데이터로 바뀐다.
export type Line = {
  id: number;
  name: string;
  yield: number; // 수율 (%)
  temp: number; // 온도 (℃)
};

export const TEMP_LIMIT = 80; // 기준 온도 (℃)

function wiggle(value: number, amount: number, min: number, max: number) {
  const next = value + (Math.random() - 0.5) * amount;
  return Math.min(max, Math.max(min, next));
}

// 1초 뒤의 데이터: 수율과 온도를 조금씩 흔든다
export function nextTick(lines: Line[]): Line[] {
  return lines.map((line) => ({
    ...line,
    yield: wiggle(line.yield, 0.6, 92, 99.5),
    temp: wiggle(line.temp, 2.4, 68, 86),
  }));
}
