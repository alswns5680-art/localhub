# LocalHub (온나)

간단한 설명
- `LocalHub`(프로젝트명: 온나)는 부산 지역의 관광 정보와 추천 코스를 제공하고, 커뮤니티 및 간단한 챗봇 인터페이스를 포함한 로컬 여행 플랫폼입니다.

핵심 기능
- 지역 데이터(관광지, 숙박, 축제 등)를 정적 JSON으로 제공하고 뷰 컴포넌트에서 렌더링
- 여행 코스 추천 및 카테고리 목록
- 커뮤니티: 게시글 목록, 작성, 상세 보기, 수정(비밀번호 확인), 삭제(비밀번호 확인)
- 챗봇 위젯(갈맹이): UI 통합(데모 응답)

기술 스택
- 프레임워크: Vue 3 + Vite
- 라우팅: vue-router
- 번들/개발 서버: Vite
- 상태 저장: 로컬스토리지 기반(간단한 데모용)

빠른 시작
1. 레포지토리 루트에서 프론트엔드 폴더로 이동:

```bash
cd localhub_front
```

2. 의존성 설치:

```bash
npm install
```

3. 개발 서버 실행:

```bash
npm run dev
```

4. 브라우저 열기: `http://localhost:5173/` (포트는 사용 중이면 자동으로 다른 포트로 변경됩니다)

프로젝트 구조(요약)
- `index.html` — 앱 엔트리
- `src/main.js` — Vue 앱 초기화
- `src/App.vue` — 전역 스타일 및 루트 레이아웃
- `src/router/index.js` — 라우트 정의
- `src/views/` — 페이지 컴포넌트
  - `HomeView.vue` — 메인 랜딩(추천 카테고리, 미리보기)
  - `TravelView.vue` — 여행 정보 목록/상세
  - `CommunityView.vue` — 커뮤니티 목록
  - `CommunityNew.vue` — 글 작성 페이지
  - `CommunityDetail.vue` — 글 상세 / 수정 / 삭제
- `src/components/` — 재사용 컴포넌트
  - `HeaderNav.vue` — 상단 네비게이션(로고, 사이트명, 슬로건)
  - `ChatbotWidget.vue` — 챗봇(갈맹이) 위젯
- `src/composables/useTourData.js` — 정적 JSON 데이터를 로드/정규화
- `src/data/` — JSON 데이터 파일들 (부산_관광지.json 등)
- `public/` — 정적 자원(로고, 챗봇 아바타 등)

데이터 및 로고 관련
- 정적 JSON 데이터는 `src/data/`에 위치하며, 개발 시 Vite에 의해 번들 또는 임포트됩니다.
- 로고/아바타 이미지는 `public/`에 넣어 `/<파일명>`으로 참조합니다. 예: `public/onna.png`, `public/chatbot-avatar.png`.

커뮤니티 로직(간단한 요약)
- 게시글은 로컬스토리지(`localhub_posts`)에 저장됩니다.
- 새로운 게시글은 `CommunityNew.vue`에서 작성하고 목록으로 리다이렉트됩니다.
- 상세 페이지(`CommunityDetail.vue`)에서 비밀번호 확인 모달을 통해 삭제 또는 수정 모드를 실행합니다.

스타일/테마
- 전역 컬러 변수는 `src/App.vue`의 `:root`에서 관리합니다. (`--primary`, `--accent`, `--primary-soft`, 등)
- 로고 색상에 맞춰 팔레트를 조정했으므로, 컴포넌트는 이 변수를 사용하면 일관된 테마를 유지합니다.

개발 참고
- 큰 데이터 파일을 런타임에만 로드하려면 `public/`으로 옮기고 `fetch()` 또는 동적 `import()` 사용을 고려하세요.
- 챗봇(갈맹이)은 현재 데모 모드입니다. 실제 AI 응답 연동 시 OpenAI 등의 API를 호출하고 비동기 응답을 `messages` 배열로 추가하면 됩니다.

추가 작업(권장)
- 커뮤니티: 비밀번호 관리를 더 안전하게(해시) 처리하거나 서버 기반 저장소로 전환
- 챗봇: 백엔드 연동 + 대화 히스토리 저장
- 접근성: 색 대비 및 포커스 관리 검토

문의
- 필요한 추가 문서(배포, 테스트, API 설계 등)를 원하시면 알려주세요. README에 더 자세한 설치/배포 가이드를 추가해 드리겠습니다.

