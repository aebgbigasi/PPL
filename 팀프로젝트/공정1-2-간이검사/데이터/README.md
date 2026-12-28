# 배포된 대시보드의 데이터

https://dashboard-xi-one-45.vercel.app/dashboard 를 만드는 데 쓴 데이터와, 그 데이터를 정의·생성하는 코드입니다.

**이 폴더의 파일은 원본에서 옮긴 게 아니라 복사한 것입니다.** 아래 파일들은 `dashboard` 앱이 실제로 돌아가는 데 필요해서(빌드·DB 시드에 쓰임), 원본 위치(`03_완성본_3회차/dashboard/`)에서 지우면 사이트가 깨집니다. 그래서 원본은 그대로 두고 팀 제출용으로 복사만 했습니다.

## 파일

| 파일 | 원래 위치 | 내용 |
|---|---|---|
| [측정값-표.md](측정값-표.md) | (새로 만듦) | 실제 DB에 들어있는 숫자를 사람이 읽기 좋은 표로 정리 |
| [schema.prisma](schema.prisma) | `prisma/schema.prisma` | DB 테이블 구조 (Line, ProcessSpec, ProcessReading) |
| [process-data.ts](process-data.ts) | `prisma/process-data.ts` | 공정 1·2 측정값과 정상 범위의 원본 숫자 |
| [seed.ts](seed.ts) | `prisma/seed.ts` | 라인 1~4 초기값과 위 측정값을 Supabase DB에 넣는 코드 |
| [mock.ts](mock.ts) | `lib/mock.ts` | 라인의 기준 온도(80℃)와, 화면에서 1초마다 값을 흔드는 모의 로직 |
| [process.ts](process.ts) | `lib/process.ts` | 공정 1·2 설명(하는 일, 고른 불량, 참고 자료)과 DB 조회 로직 |

## 이 데이터로 무엇을 보여주는지

- **라인 1~4**: `seed.ts`의 수율·온도 초기값이 DB에 들어가고, 화면은 그 값에서 시작해 `mock.ts`의 로직으로 1초마다 흔든다.
- **공정 1·2 간이 검사**: `process-data.ts`의 측정값(세정수 입자 수, 웨이퍼 표면 입자 수, 확산로 온도, 산화막 두께)이 그래프로 그려지고, `process.ts`의 설명 글이 "1. 공정 조사"·"2. 데이터 연결" 항목에 그대로 쓰인다.

측정값과 정상 범위는 실습용 예시이며, 실제 공장에서 측정한 값이 아니다.
