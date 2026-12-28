# 반도체 공정 대시보드 

## 실행 방법

1. Node.js LTS가 설치돼 있어야 해요 (`node -v`로 확인).
2. 이 폴더에서 터미널을 열고 아래를 차례로 입력해요.

```
npm install
npx prisma generate
npm run dev
```

   처음이면 `.env.example`을 `.env`로 복사해 DB 주소를 넣고, 새 DB라면 `npm run db:migrate`와 `npm run db:seed`도 한 번 실행해요.

3. 브라우저에서 http://localhost:3000 을 열어요.

`npm install`은 처음 한 번만 하면 돼요. 

근데 이렇게 하는게 맞는지를 잘 모르겠다 
