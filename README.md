# YANGXIONGBO의 방명록

HTML, CSS, JavaScript로 만든 3페이지 방명록 웹사이트입니다.
W3.CSS 기본 구조에 짙은 분홍 계열의 단색 팔레트를 적용했습니다.
GitHub Pages 공개 사이트와 localhost 실행을 모두 지원합니다.

## 공개 주소

- GitHub Pages: <https://yuexiahu9-png.github.io/yangxiongboguestbook/>
- GitHub 저장소: <https://github.com/yuexiahu9-png/yangxiongboguestbook>
- 배포 패키지(zip): <https://github.com/yuexiahu9-png/yangxiongboguestbook/releases/download/v1.1.0/yangxiongboguestbook.zip>
- 로컬 주소: <http://localhost:8000/>

## 페이지

| 페이지 | 파일 | 내용 |
| --- | --- | --- |
| 홈 | `index.html` | 방명록 안내, 인사말 바꾸기, 다크 모드, 클릭 카운터 |
| 소개 | `about.html` | 학번, 관심사, 이번 학기 기록 |
| 방명록 | `guestbook.html` | 글 작성, 목록, 번호 조회, 수정, 삭제 |

## 이번 버전의 레이아웃

이전 두 버전의 3열 카드 배치와 다르게, 홈의 **방명록 카드를 한 줄 전체 폭으로 먼저** 배치했습니다.
그 아래에 **다크 모드**와 **클릭 카운터**를 2열로 놓았습니다.
따라서 방명록이 테마 전환 카드보다 앞에 오고, 375px에서는 방명록 → 다크 모드 → 클릭 카운터 순서로 세로로 쌓입니다.

## 주요 기능

- **반응형 메뉴**: 창 너비가 700px 이하이면 메뉴가 `☰ 메뉴` 버튼으로 접힙니다. 버튼을 누르면 세로 메뉴가 열리고, 링크를 누르거나 `Esc`를 누르면 닫힙니다.
- **인사말 바꾸기**: 홈의 `인사말 바꾸기` 버튼으로 문구를 바꾸고 `localStorage`에 저장합니다.
- **다크 모드**: 모든 페이지에서 전환할 수 있고, 선택값은 `localStorage`에 저장됩니다. 첫 방문에는 운영체제의 색상 설정을 따릅니다.
- **클릭 카운터**: `+1`과 `초기화` 버튼을 제공하고 값을 `localStorage`에 저장합니다.
- **방명록 CRUD**: Supabase REST API로 작성(POST)·조회(GET)·수정(PATCH)·삭제(DELETE)를 수행합니다.
- **내 글만 수정·삭제**: 이 브라우저에서 작성해 번호를 기억한 글에만 `수정`/`삭제` 버튼과 `내 글` 표시가 나타납니다. 다른 사람의 글은 읽기만 됩니다.
- **번호로 조회**: 글 번호를 입력하면 해당 글을 JSON 배열로 보여 줍니다. 삭제한 번호는 `[]`로 표시됩니다.

## 실행 방법

### localhost (방명록 CRUD)

`config.json`은 저장소에 올리지 않습니다. 아래처럼 예제를 복사해 값을 채웁니다.

```powershell
cd C:\Users\AICJZFJA\Desktop\yangxiongboguestbook
Copy-Item config.example.json config.json
```

`config.json`:

```json
{
  "SUPABASE_URL": "https://YOUR-PROJECT.supabase.co",
  "SUPABASE_ANON_KEY": "YOUR_SUPABASE_ANON_KEY",
  "BOOK_ID": "student01"
}
```

정적 서버를 실행합니다.

```powershell
python -m http.server 8000
```

브라우저에서 <http://localhost:8000/>을 엽니다. `file://`로 직접 열면 `config.json`을 읽지 못하므로 반드시 HTTP 서버로 실행합니다.

## 데이터 API

`js/guestbook.js`는 다음 Supabase REST 엔드포인트를 사용합니다.

```text
GET    /rest/v1/guestbook?select=id,name,message,created_at&book_id=eq.<BOOK_ID>&order=id.desc&limit=100
POST   /rest/v1/guestbook?select=id,name,message,created_at
PATCH  /rest/v1/guestbook?id=eq.<ID>&book_id=eq.<BOOK_ID>&select=id,message
DELETE /rest/v1/guestbook?id=eq.<ID>&book_id=eq.<BOOK_ID>
GET    /rest/v1/guestbook?select=id,name,message,created_at&book_id=eq.<BOOK_ID>&id=eq.<ID>
```

모든 요청에 `apikey`와 `Authorization: Bearer <SUPABASE_ANON_KEY>` 헤더를 붙입니다.
`book_id` 조건을 항상 함께 걸어 수업용 데이터 범위를 분리합니다.

## 코드 설명

- **HTML (`index.html`, `about.html`, `guestbook.html`)**: 공통 헤더·푸터와 각 페이지 본문을 담은 정적 HTML입니다. 홈은 방명록 안내 → 다크 모드 → 카운터 순서이고, 소개는 학번·관심사, 방명록은 작성 폼·목록·번호 조회를 담당합니다. 공통 헤더의 테마 초기화 스크립트를 CSS보다 먼저 실행해 새로고침할 때 밝은 화면이 잠깐 보이는 현상을 줄였습니다.
- **CSS (`css/style.css`)**: W3.CSS 4.1.0 위에 필요한 규칙만 추가했습니다. 짙은 분홍 단색 팔레트(`#c2185b`)와 옅은 분홍색 배경을 쓰고, 700px 이하에서 메뉴를 접으며, 다크 모드 색상, 방명록 목록, 확인 대화상자, 키보드 포커스만 손봤습니다. 카드·버튼·입력창은 W3.CSS 기본 모양을 유지합니다.
- **레이아웃**: 홈의 방명록 카드는 `w3-row` 안에서 `m8` 안내문 + `m4` 버튼으로 가로 배치하고, 그 아래 다크 모드·카운터를 `m6` 두 칸으로 나눴습니다. 375px에서는 모든 칸이 100%로 쌓입니다.
- **공통 스크립트 (`js/site.js`)**: 테마(`guestbook-theme`), 인사말(`guestbook-greeting`), 클릭 수(`guestbook-click-count`)를 `localStorage`에 저장합니다. 모바일 메뉴의 `aria-expanded` 갱신·`Esc` 닫기·화면 크기 변경, 인사말 `<dialog>`의 저장/취소, 카운터 증감·초기화를 처리합니다.
- **방명록 스크립트 (`js/guestbook.js`)**: `config.json`을 읽어 Supabase REST API를 호출합니다. 목록은 `book_id`로 수업 범위를 고정하고, 새 글은 POST, 수정은 PATCH, 삭제는 DELETE, 번호 조회는 `id` 조건 GET을 사용합니다. 서버가 준 문자열은 `textContent`로만 출력합니다.
- **내 글 판별**: 서버에는 사용자 계정이 없으므로, 이 브라우저에서 만든 글 번호를 `guestbook-own-ids`에 저장합니다. 그 번호에만 `수정`·`삭제` 버튼과 `내 글` 표시를 붙여 다른 사람의 글을 건드리지 않습니다.
- **설정 (`config.example.json`)**: Supabase URL·publishable key·`BOOK_ID` 자리표시자입니다. 실제 `config.json`은 `.gitignore`로 제외합니다.
- 빌드 도구 없이 정적 파일만으로 동작하며, GitHub Pages는 `main` 브랜치 루트를 그대로 배포합니다.

## GitHub Pages

1. GitHub에 `yangxiongboguestbook` 저장소를 만듭니다.
2. `main` 브랜치를 push합니다.
3. **Settings → Pages → Build and deployment → Deploy from a branch**에서 `main` / `/ (root)`를 선택합니다.
4. 잠시 뒤 <https://yuexiahu9-png.github.io/yangxiongboguestbook/>에서 확인합니다.

GitHub Pages에는 `config.json`을 올리지 않습니다. 따라서 공개 사이트의 방명록 페이지는 화면과 안내 문구만 보여 주고, 실제 저장 기능은 localhost에서 동작합니다.

## 해결한 문제

1. **모바일 메뉴가 잘리던 문제**: W3.CSS의 `.w3-bar`에 `overflow: hidden`이 있어 절대 위치 드롭다운이 헤더 밖에서 잘렸습니다. 헤더를 `display: flex; overflow: visible`로 바꾸고, 700px 이하에서는 메뉴를 `position: static; flex-basis: 100%`로 본문 위에 펼쳐지게 했습니다.
2. **데스크톱에 `☰ 메뉴`가 보이던 문제**: W3.CSS의 `.w3-bar .w3-button` 선택자가 `.nav-toggle`보다 우선했습니다. `.site-header .nav-toggle`로 범위를 좁혀 데스크톱에서는 `display: none`, 모바일에서만 보이게 했습니다.
3. **375px에서 긴 이름 때문에 가로 스크롤이 생기던 문제**: `YANGXIONGBO`가 이전 이름보다 길어 36px 제목이 375px 컨테이너를 넘었습니다. 700px 이하에서 `.greeting-panel h1`을 `clamp(22px, 7vw, 32px) !important`로 줄여 `scrollWidth`가 정확히 375가 되게 했습니다.
4. **다크 모드에서 인사말 제목이 검게 보이던 문제**: W3.CSS의 `.w3-light-grey`가 `color: #000 !important`를 걸고 있었습니다. 다크 모드에서 `.w3-light-grey`의 배경과 글자색을 명시적으로 덮어써 밝은 회색 패널이 어두운 패널로 바뀌게 했습니다.
5. **공개 Pages에서 `config.json` 404가 나던 문제**: `config.json`은 `.gitignore`로 제외되어 Pages에 없습니다. 호스트가 `localhost`/`127.0.0.1`이 아니면 설정을 읽지 않고, 노란 안내 패널과 비활성화된 버튼만 보여 주는 읽기 전용 시연 모드로 바꿨습니다. 이로써 콘솔 404와 공개 페이지의 의도하지 않은 데이터 접근을 막았습니다.
6. **수정 직후 상태 문구가 사라지던 문제**: 수정 대화상자를 닫을 때 `currentEditId`를 초기화해서, 뒤이어 실행되는 상태 표시가 빈 값을 참조했습니다. 저장 직전에 수정한 번호를 `editedId`에 보관한 뒤 문구를 표시하도록 고쳤습니다.
7. **다른 사람의 글을 수정·삭제할 수 있는 위험**: 서버에 로그인 계정이 없으므로, 이 브라우저에서 작성해 번호를 저장한 글에만 `수정`·`삭제` 버튼을 만들었습니다. 모든 API 요청에는 `book_id` 조건을 함께 걸었습니다.
8. **입력값 HTML 주입 위험**: 서버에서 받은 이름·메시지를 `innerHTML`이 아니라 `textContent`로 출력해 스크립트가 실행되지 않게 했습니다.

## 테스트 결과

테스트 일시: 2026-12-11 (Asia/Seoul). 브라우저: Google Chrome, Playwright 자동화. 뷰포트: 375 × 812.

### 1. GitHub Pages (Chrome, 375px)

| 점검 | 결과 | 증거 |
| --- | --- | --- |
| 세 페이지 이동 (홈 → 소개 → 방명록) | 통과 | `screenshots/pages-375-home.png`, `pages-375-about.png`, `pages-375-guestbook.png` |
| 375px에서 메뉴 접힘/펼침 | 통과 (접힘 48px, 펼침 193.5px) | `screenshots/pages-375-menu-collapsed.png`, `pages-375-menu-open.png` |
| 가로 스크롤 없음 | 통과 (`scrollWidth` 375) | `screenshots/pages-test-result.json` |
| 인사말 바꾸기 | 통과, 새로고침 후 유지 | `screenshots/pages-375-greeting.png` |
| 다크 모드 전환 | 통과, 새로고침 후 유지 | `screenshots/pages-375-dark.png` |
| 클릭 카운터 | 통과 (3회, 새로고침 후 3 유지) | `screenshots/pages-375-counter.png` |

공개 Pages의 방명록 페이지는 `config.json`을 배포하지 않으므로 읽기·쓰기를 호출하지 않고, 노란 안내 패널과 비활성화된 버튼만 보여 줍니다. 이 동작도 자동 테스트로 확인했습니다(`screenshots/pages-test-result.json`).

### 2. localhost 방명록 CRUD

테스트에서 만든 글 번호: **#116**. 테스트 후 삭제하여 데이터에 남기지 않았습니다. 다른 사람의 글은 수정·삭제하지 않았습니다.

| 단계 | 요청 | 결과 | 증거 |
| --- | --- | --- | --- |
| 작성 | `POST /rest/v1/guestbook` | 통과, HTTP 201, 번호 116 | `screenshots/local-guestbook-created-116.png` |
| 목록 | `GET ...&order=id.desc` | 통과, 기존 글과 새 글이 함께 표시 | `screenshots/local-guestbook-created-116.png` |
| 새로고침 후 확인 | `GET ...` | 통과, #116가 그대로 표시 | `screenshots/local-guestbook-reloaded-116.png` |
| 수정 | `PATCH ...&id=eq.116` | 통과, HTTP 200, `[수정됨] ...` 반영 | `screenshots/local-guestbook-edited-116.png` |
| 삭제 | `DELETE ...&id=eq.116` | 통과, HTTP 200, 확인 문구 표시 | `screenshots/local-guestbook-deleted-116.png` |
| 삭제 후 번호 조회 | `GET ...&id=eq.116` | 통과, `[]` 표시 | `screenshots/local-guestbook-deleted-116.png` |

전체 실행 결과는 `screenshots/local-crud-result.json`에 저장되어 있습니다. 콘솔 오류와 실패한 요청은 없었습니다.

## 보고서

### 필수 증거 3장

1. **다크 모드와 클릭 횟수** — 375px 화면에서 다크 모드를 켜고 `+1`을 세 번 눌러 3이 표시된 상태입니다.

![다크 모드와 클릭 3회](screenshots/pages-375-counter.png)

2. **새 글과 번호** — localhost에서 새 글을 작성해 접수 안내에 `#116`가 표시되고, 최근 글 목록에도 #116가 나타난 상태입니다.

![새 글 #116와 접수 안내](screenshots/local-guestbook-created-116.png)

3. **삭제 후 같은 번호 조회** — #116를 삭제한 뒤 같은 번호를 조회해 결과가 `[]`로 표시된 상태입니다.

![#116 삭제 후 원 번호 조회 결과 []](screenshots/local-guestbook-deleted-116.png)

> 위 이미지는 2026-12-11에 Chrome과 Playwright로 캡처했습니다. 테스트용 #116는 촬영 후 삭제했으며, 기존 글은 수정하지 않았습니다.

### 레이아웃 증거

- 데스크톱 밝은 화면: `screenshots/local-home-light.png`
- 데스크톱 어두운 화면: `screenshots/pages-desktop-home.png`
- 375px 메뉴 접힘/펼침: `screenshots/pages-375-menu-collapsed.png`, `screenshots/pages-375-menu-open.png`

## 파일 구조

```text
yangxiongboguestbook/
├─ index.html
├─ about.html
├─ guestbook.html
├─ css/
│  └─ style.css
├─ js/
│  ├─ site.js
│  └─ guestbook.js
├─ config.example.json
├─ config.json          (git 제외)
├─ screenshots/
└─ README.md
```

## 참고

- UI는 W3.CSS 4.1.0 기본 스타일을 중심으로 구성했습니다.
- 사용자 입력은 `textContent`로만 화면에 넣어 HTML 주입을 막습니다.
- Supabase 키는 공개 가능한 publishable/anon 키이며, 실제 권한은 Supabase 테이블 정책으로 제한해야 합니다.
