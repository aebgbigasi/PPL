import { TEMP_LIMIT } from "@/lib/mock";

const MIN = 65;
const MAX = 90;
const position = (temp: number) => `${((Math.min(MAX, Math.max(MIN, temp)) - MIN) / (MAX - MIN)) * 100}%`;

// 온도가 기준(세로 눈금)에서 얼마나 가까운지 점의 위치로 보여 준다
export default function TempGauge({ temp }: { temp: number }) {
  return (
    <div className="relative h-1.5 w-full min-w-16 rounded-full bg-line" aria-hidden="true">
      <span className="absolute -inset-y-1 w-0.5 bg-warn" style={{ left: position(TEMP_LIMIT) }} />
      <span
        className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-panel transition-[left] duration-500 motion-reduce:transition-none ${temp > TEMP_LIMIT ? "bg-warn" : "bg-accent"}`}
        style={{ left: position(temp) }}
      />
    </div>
  );
}
