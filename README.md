<p align="center">
  <img src="https://github.com/user-attachments/assets/1d9508c4-4bc2-4459-aa2c-87a3b6bdac04" width="600">
</p>

📌 Node.js 기반 싱글 페이지 게시판 (Simple Bulletin Board)

✨ 프로젝트 소개

이 프로젝트는 HTML, 순수 JavaScript, 그리고 Node.js를 활용하여 구축된 간단하면서도 완벽한 CRUD(생성, 조회, 수정, 삭제) 기능을 갖춘 웹 게시판 애플리케이션입니다. 사용자 인증을 통해 본인이 작성한 게시글만 수정/삭제할 수 있는 권한 관리 기능을 구현했습니다.

🚀 주요 기능

1. 게시글 관리 (CRUD)

게시글 목록 조회 (Read List): 모든 사용자가 작성한 게시글 목록을 실시간으로 조회합니다.

새 글 작성 (Create): 로그인된 사용자(또는 익명 사용자)가 새로운 게시글을 작성하고 저장합니다.

상세 조회 (Read Detail): 특정 게시글을 클릭하여 상세 내용 및 작성 정보를 확인합니다.

수정/삭제 (Update/Delete): 게시글 작성자 본인만 제목과 내용을 수정하거나 게시글을 삭제할 수 있습니다. (권한 기반)

2. 사용자 인증 및 데이터베이스

Firebase Authentication: 익명 또는 커스텀 토큰 인증을 통해 사용자 ID를 확보합니다.

Firestore 실시간 동기화: 모든 게시글 데이터는 Firestore에 저장되며, 목록 조회 시 데이터 변경 사항이 실시간으로 반영됩니다.

🛠️ 기술 스택

분류

기술

비고

Frontend

HTML5, CSS3

반응형 디자인 (모바일 최적화)

Script

Pure JavaScript (ES6+)

Database

Firebase Firestore

실시간 NoSQL 데이터베이스

Authentication

Firebase Auth

익명/Custom Token 기반 인증

Deployment

(Canvas 환경)

클라이언트 단일 파일 구조

📦 프로젝트 구조

주요 파일은 다음과 같은 역할을 수행합니다. (가정된 파일명)

파일명

역할

posts.html

메인 게시글 목록 페이지 (목록 조회)

post-detail.html

게시글 상세 페이지

write-post.html

새 게시글 작성 페이지

edit-post.html

기존 게시글 수정/삭제 페이지 (권한 검사 포함)

index.html

로그인/시작 페이지 (로그인 흐름을 시작)

⚙️ 실행 환경 설정

이 프로젝트는 특정 Canvas 환경에서 실행되도록 설계되었으며, 별도의 서버 설정 없이 클라이언트 단독으로 동작합니다.

전제 조건

**app_id, **firebase_config, \_\_initial_auth_token 전역 변수가 JavaScript 환경에 제공되어야 합니다.

Firebase Firestore의 보안 규칙이 다음과 같이 설정되어 있어야 합니다:

// /artifacts/{appId}/public/data/posts 컬렉션에 대한 기본 규칙
match /artifacts/{appId}/public/data/posts/{documentId} {
// 인증된 사용자만 읽고 쓸 수 있도록 설정
allow read, create: if request.auth != null;
// 작성자 본인만 수정/삭제 가능하도록 설정
allow update, delete: if request.auth.uid == resource.data.authorId;
}

설치 및 실행

Firebase SDK Import: 모든 HTML 파일의 <script type="module"> 블록에서 Firebase 관련 SDK를 CDN으로 로드합니다. (예: firebase-app.js, firebase-auth.js, firebase-firestore.js)

초기화: 제공된 전역 변수를 사용하여 initializeApp 및 getFirestore, getAuth를 호출하고 인증을 처리합니다.

// auth 초기화 예시
const auth = getAuth(app);
if (typeof **initial_auth_token !== 'undefined') {
await signInWithCustomToken(auth, **initial_auth_token);
} else {
await signInAnonymously(auth);
}

데이터 접근 경로: 모든 Firestore 데이터는 다음 경로를 사용합니다.

/artifacts/${\_\_app_id}/public/data/posts

📝 사용 방법

index.html (또는 posts.html)로 이동하여 애플리케이션을 시작합니다.

게시글 작성: '새 글 작성' 버튼을 눌러 제목과 내용을 입력하고 저장합니다. (작성 시 현재 로그인된 userId가 authorId로 저장됩니다.)

게시글 수정/삭제: 상세 페이지에서 '수정' 버튼을 누르면 edit-post.html로 이동합니다.

권한 확인 성공: 현재 로그인된 userId와 게시글의 authorId가 일치하면 수정 폼과 '삭제' 버튼이 활성화됩니다.

권한 확인 실패: ID가 일치하지 않으면 폼이 비활성화되고 수정/삭제가 불가능합니다.

git add README.md
