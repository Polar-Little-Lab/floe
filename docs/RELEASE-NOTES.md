# FLOE — 첫 공개 배포 기능 안내

FLOE는 저장소 그래프, 변경 파일, 커밋, 원격 작업, 코드 리뷰를 한 앱에서 다루는 데스크톱 Git 클라이언트입니다. 이번 릴리즈는 현재 구현을 모은 **개발 프리뷰**입니다. 아래는 이전 버전 대비 변경 목록이 아니라 이 배포에 포함된 전체 기능 안내입니다. GitKraken의 모든 기능 또는 화면과 완전히 동일한 제품이라는 의미는 아닙니다. AI 기능은 포함하지 않습니다.

## 다운로드·설치

- **Apple Silicon Mac / macOS 13 이상:** `FLOE-Dev-Test-macos-arm64.zip`을 풀고 `FLOE Dev Test.app`을 응용 프로그램 폴더에 복사합니다. Intel Mac 패키지는 없습니다.
- **Windows x64:** `FLOE-Dev-Test-windows-x64-setup.exe`로 현재 사용자 계정에 설치합니다.
- Node.js, Rust, 개발 서버, REA, Ghidra를 설치할 필요가 없습니다. 개발용 스킬·참고 스크린샷·분석 엔진은 앱에 들어가지 않습니다.
- macOS 패키지는 Developer ID 서명, Apple 공증, 티켓 부착 및 배포 ZIP 재검사를 통과한 뒤 공개됩니다. Windows 설치 파일은 코드 서명이 없어 게시자 경고가 나올 수 있습니다.
- 파일별 SHA256 체크섬과 `manifest-<platform>.json`에 실제 소스 커밋·빌드 정보가 포함됩니다. 앱의 개발 도구는 기본 닫힘이며 Help → Toggle Developer Tools로 열 수 있습니다.

## 이번 배포에 추가한 세 기능

### 앱 내장 터미널

- 저장소 툴바의 Terminal 또는 명령 팔레트의 Open terminal here에서 앱 안에 셸을 엽니다.
- macOS PTY / Windows ConPTY 기반으로 입력, Ctrl-C, 방향키, ANSI 출력, 대화형 프로그램, 창 크기 변경과 스크롤백을 처리합니다.
- 시작한 저장소에 세션을 고정하며 다른 탭으로 이동해도 실행 폴더가 몰래 바뀌지 않습니다.
- Clear, Refresh repository, Close session을 제공합니다. Close session과 앱 종료 시 셸을 종료합니다.
- macOS는 로그인 셸, Windows는 시스템 명령 처리기를 사용합니다. 셸에서 실행하는 프로그램은 해당 컴퓨터에 설치되어 있어야 합니다.
- 현재 한 개의 표시 세션을 제공하며 재시작 후 세션 복원은 없습니다. 터미널 명령은 사용자의 일반 셸 작업으로, FLOE의 Git 복구 저널을 거치지 않습니다.

### GitLab.com 연동

- Settings → Integrations → GitLab에서 `group/project` 또는 `group/subgroup/project`를 입력해 연결합니다. Launchpad의 GitLab 서비스 항목에서도 연결 화면에 접근합니다.
- 공개 프로젝트 읽기와 macOS 네이티브 자격 증명 창을 이용한 인증 프로젝트 접근을 제공합니다. 토큰은 웹 UI에 입력하거나 표시하지 않습니다.
- Merge Request와 Issue의 열린 항목 목록, 페이지 이동, 상세 내용, 생성, 제목/설명 수정, 닫기/다시 열기, 댓글 작성을 제공합니다.
- Merge Request의 변경 파일/diff, discussions, 해결/미해결 상태, 승인, merge 및 squash 선택을 제공합니다.
- 변경 작업은 네이티브 확인을 거칩니다. 수정 전 갱신 시각, 승인/merge 전 SHA를 확인하고 불확실한 쓰기는 자동 재시도하지 않습니다. 쓰기 후에는 상세 새로고침으로 최신 상태를 확인합니다.
- 이번 범위는 **GitLab.com**입니다. Self-Managed, OAuth 계정 탐색, reviewer/label 편집, inline diff 댓글 생성 및 resolve/unresolve 쓰기까지 제공하는 것은 아닙니다.
- 기존 네이티브 인증 입력이 macOS 전용이므로 **Windows GitLab은 공개 프로젝트 익명 읽기만 제공**합니다. Windows 인증 쓰기를 구현 완료로 표시하지 않습니다.

### GitHub PR 리뷰 스레드 해결 상태

- PR의 Code comments에서 **Load thread status / Refresh thread status**로 GitHub GraphQL의 실제 상태를 읽습니다.
- Resolved / Unresolved, 해결한 사용자, Outdated를 표시하고 추가 페이지를 불러올 수 있습니다.
- 원본 댓글 ID로 매핑합니다. 아직 읽지 못한 상태를 임의로 Unresolved라고 표시하지 않습니다.
- 상태 표시 기능이며 resolve/unresolve 변경 기능은 이번 범위에 포함하지 않습니다.

## 저장소·탭·탐색

- 로컬 저장소 열기, 새 저장소 초기화, URL 기반 clone, 목적지 폴더 선택.
- 최근 저장소, 열린 저장소 탭, 탭 관리·복원, 즐겨찾기 및 저장소 관리 화면.
- 브랜치 선택과 LOCAL/REMOTE/TAGS/STASHES/Gitflow/Submodule 참조 목록, 검색과 context menu.
- 커밋 그래프, WIP, 커밋 선택·검색, 페이지별 기록 탐색과 설정된 범위의 추가 로딩.
- 명령 팔레트와 지원되는 File/View/Help 메뉴 진입점.

## 변경 파일·커밋

- staged/unstaged 목록, 경로·트리 모드, 필터·정렬, 파일별 및 전체/선택 staging·unstaging.
- 지원 저장소에서 hunk/선택 행 staging·unstaging.
- 커밋 메시지·본문·작성자 입력, commit/amend, 커밋 템플릿 및 로컬 draft 저장·복원.
- stash 저장·조회·적용 관련 작업과 commit/stash composer.
- 변경 버리기, ignore 범위 선택, 지원 파일의 추적 중단, reset 및 지원되는 undo/redo·복구 체크포인트.
- 파일/참조 작업에 저장소 revision과 지원 정책을 적용하며 불가능한 작업은 비활성 또는 이유 표시.

## 파일 보기·비교

- unified/split diff, 줄 번호·줄바꿈 등 보기 설정, 파일 내용·Markdown·이미지 비교.
- 커밋 파일 트리, 변경 내역, file history, blame, 두 커밋 비교.
- patch 내보내기, 가져온 patch 미리보기, 대상 검사, 지원되는 index 적용.
- 대용량·바이너리·지원하지 않는 인코딩은 해당 제한을 표시합니다.

## 브랜치·태그·원격

- 브랜치 생성·이름 변경·지원되는 삭제, checkout, upstream 설정.
- 태그 생성·조회·삭제, annotated tag 및 명시적 GPG 서명 경로.
- Remote 추가·수정·이름 변경·제거·연결 조회, remote HEAD/tag 정책, fetch 및 prune.
- pull 후 merge/rebase 계획 검토, push 대상·미리보기와 지원되는 push.
- 현재 원격 작업은 HTTPS 중심이며 SSH 설정/원격 기능 전체를 제공하지 않습니다.

## 병합·Rebase·Replay·Gitflow

- merge 미리보기, fast-forward/merge commit, 충돌 파일과 해결 편집, 계속/취소·복구.
- 기본 rebase 계획, 충돌 해결·계속/건너뛰기/중단 경로.
- cherry-pick/revert와 sequence 작업, 진행 단계 및 충돌 처리.
- Gitflow 저장소 설정·초기화, feature/release/hotfix 시작·종료, tag·부분 진행 표시.
- 기본 rebase는 완전한 interactive rebase 편집기와 다릅니다. reword/squash/fixup 등을 모두 제공하지 않으며 일부 merge topology는 flatten합니다.
- Gitflow 전체 Finish는 단일 원자적 트랜잭션이 아니며 앱 재시작을 넘는 전체 진행 저널은 없습니다.

## Worktree·Submodule

- Worktree 목록·생성·열기, 잠금·해제, 제거 미리보기·백업·복원, 사라진 등록 prune 관련 작업.
- Linked Worktree의 stage/unstage, commit/amend, 일부 branch/tag 관리.
- Linked checkout/stash/merge/rebase/replay와 LFS·특수 설정 조합에는 제한이 있습니다.
- Submodule 선언·gitlink·checkout 상태 조회와 로컬 저장소 열기. init/update 및 중첩 저장소 편집은 포함하지 않습니다.

## Git LFS

- index 객체 목록, 포인터·cache 상태, download/upload 및 결과 기록, batch 전송.
- 단일/전체 index checkout, Fetch+Checkout(Pull), 취소·실패 및 저장된 복구 기록 진입점.
- 추적 패턴 편집, 지원되는 전체 파일 clean/staging/commit, 일부 OpenPGP 결합 정책.
- 원격 lock 조회·생성·본인 lock의 non-force 해제 경로.
- 전체 attributes/filter/hooks 호환, LFS hunk/행 staging, linked LFS 쓰기, 일반 push의 자동 객체 업로드·lock 검사, 저장소 전체 prune은 완료 범위가 아닙니다.

## GitHub·Launchpad·Workspace

- GitHub.com PR/Issue 목록·상세·생성·수정·댓글·메타데이터, 리뷰·승인·merge 관련 화면과 네이티브 작업 경로.
- PR changed files, diff 및 코드 리뷰, checks, 댓글/대화와 새 스레드 상태 조회.
- Launchpad의 PR·Issue·WIP·All·Snoozed·Repositories, 검색·필터·열 설정, 저장된 View, pin·snooze.
- 로컬 Workspace 생성·수정, 저장소 멤버십·로컬 clone 연결 및 탐색.
- Team 계정/공유 Workspace, Cloud Patches, GitHub Enterprise·Bitbucket·Azure·Jira·Trello 연동은 포함하지 않습니다.

## 설정·서명·보조 기능

- General, 기본 Profile 작성자, Integrations, UI Customization, Editor, Shortcuts, Notifications, Commit, Gitflow, LFS, GPG 설정 화면.
- 테마·날짜/시간·파일/diff 표시 설정, commit template, draft 이탈 보호, 활동·지원 화면.
- VS Code 및 시스템 외부 터미널 열기. 외부 diff/merge tool 실행은 없습니다.
- GPG 실행 파일·키 지문 설정, 명시적 commit/amend/tag·merge 서명, 서명 존재와 실제 검증 결과 구분, 취소 경로.
- OpenPGP 지원 정책 범위이며 SSH/X.509, rebase/replay 자동 서명, 다중 프로필, Auto-Fetch는 포함하지 않습니다.

## 사용 전 알아둘 현재 제한

- GitKraken 전체 기능·화면 일치가 완료된 릴리즈가 아닙니다.
- include/includeIf/extensions, hooks, 줄바꿈·임의 filter·symlink 등 일부 Git 설정/파일 구조에서 쓰기가 제한됩니다. 지원되지 않는 저장소를 강제로 쓰게 하지 않습니다.
- CI 빌드·서명·공증 통과와 실제 계정/설치 앱의 모든 동작 검증은 다릅니다. 신규 터미널·GitLab·스레드 상태의 실환경 검증과 모든 데이터 쓰기의 디스크 부족/강제 종료 검증은 아직 완료되지 않았습니다.
- 먼저 테스트 저장소에서 사용해 주세요. 원격 변경 결과가 불확실하다고 표시되면 서버 상태를 확인하고 새로고침한 후 판단합니다.
- 자세한 수동 확인 항목은 동봉 `TESTING-<platform>.md`와 저장소 `docs/SCOPED-IMPLEMENTATION-TODO.md`에 있습니다.
