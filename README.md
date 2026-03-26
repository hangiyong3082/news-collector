# 네이버 뉴스 리더

경제·세계 카테고리의 네이버 뉴스 인기 기사를 RSS로 가져와 보여주는 웹 앱입니다.

## 시작하기

### 1. 의존성 설치
```bash
npm install
```

### 2. 서버 실행
```bash
npm start
```

### 3. 브라우저에서 열기
```
http://localhost:3000
```

## 개발 모드 (파일 변경 시 자동 재시작)
```bash
npm run dev
```

## API 엔드포인트

| 엔드포인트 | 설명 |
|---|---|
| `GET /api/news` | 경제+세계 전체 뉴스 (최신순) |
| `GET /api/news/economy` | 경제 뉴스만 |
| `GET /api/news/world` | 세계 뉴스만 |

## 구조
```
naver-news/
├── server.js        ← Express 서버 + RSS 프록시
├── package.json
└── public/
    └── index.html   ← 프론트엔드 UI
```
