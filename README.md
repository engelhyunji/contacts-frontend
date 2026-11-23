# contacts-frontend

React, Vite, JavaScript 기반 주소록 프론트엔드입니다.

## 백엔드 실행

```bash
cd ../contacts-backend
./gradlew bootRun
```

백엔드 주소는 `http://localhost:8080`입니다.

## 프론트엔드 실행

```bash
npm install
npm run dev
```

프론트엔드 주소는 Vite 기본값인 `http://localhost:5173`입니다.

## 기능

- 연락처 목록 조회
- 연락처 생성
- 연락처 수정
- 연락처 삭제
- 이름 또는 전화번호 검색
- 로딩 상태 표시
- 에러 메시지 표시
- 빈 목록 상태 표시

## API 연동

- `GET http://localhost:8080/api/contacts`
- `POST http://localhost:8080/api/contacts`
- `PUT http://localhost:8080/api/contacts/{id}`
- `DELETE http://localhost:8080/api/contacts/{id}`
- `GET http://localhost:8080/api/contacts/search?keyword=`
