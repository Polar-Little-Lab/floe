# FLOE 남은 작업 통합 목록 — 2026-12-06

기준: 로컬 main 075d88d. 코드와 작업 문서의 정적 조사이며 테스트·빌드·CI·새 화면 비교는 실행하지 않았다. 원본 GitKraken 전체 기능을 새로 조사한 완전한 제품 명세는 아니다. 현재 저장소에 정의된 범위와 연결 화면을 모두 묶은 작업 목록이다.

상태 구분:
- **미구현/제한**: 코드의 비활성 항목, 지원 정책 또는 최신 구현 기록으로 확인한 기능 부족.
- **UI 대조 미완료**: 화면은 있으나 원본과 전체 상태의 차이를 확정하거나 해소하지 못함. 미구현이라는 뜻은 아니다.
- **미검증**: 코드가 존재하나 해당 환경에서 실제 동작 완료를 입증하지 못함. 기능 개발량에 합산하지 않는다.

## 1. 전체 연결 화면 — UI 마감 범위

아래 17개 화면군은 신규 개발 17개가 아니다. 전체 화면 일치 완료를 선언하기 전에 원본 대비 남은 차이를 확정해야 하는 범위다. 구체적인 픽셀 차이/수정 개수는 이번 정적 조사만으로 확정할 수 없다.

| 화면군 | 포함 화면 | 현재 남은 일 |
|---|---|---|
| 앱 기본 화면 | 탭, 저장소/브랜치 선택, 툴바, 좌측 참조 목록, 그래프, WIP, 상태바, 네이티브 메뉴 | 기존 형태 유지 상태. 전체 메뉴 순서/아이콘/밀도/선택 상태/패널 비율을 동일 원본 상태로 대조해 마감. Zoom은 비활성. |
| 새 탭·저장소 시작 | Home, 최근 저장소, Open, Init, Clone | 좌측 소스 메뉴와 폼은 있음. Clone 옵션을 자체 disclosure로 구성한 차이 및 원본 진입 흐름 정리. 호스팅 서비스 선택/생성 기능 없음. |
| 저장소 관리 | 열린/최근 저장소, 그룹, 검색, 열기/닫기, 로컬 경로 연결 | 행/툴바 변경됨. 원본의 그룹/행/상태 표시 전체 대조 미완료. |
| Launchpad | PR, Issue, WIP, All, Snoozed, Repositories, Personal/Team, 검색·필터·View Settings·Saved View | 최근 탭/필터/표 수정은 있음. 각 탭의 실제 데이터/빈 상태/상세 패널 포함 최종 대조 미완료. Team 미구현. |
| Workspace | 생성/수정, 저장소 멤버십, 로컬 링크, 저장된 View 관리 | 로컬 링크 관리가 FLOE 자체 구성. 원본과 흐름/위치 통합 마감 필요. 공유 서비스 없음. |
| PR/Issue 생성 | 저장소/브랜치 선택, 제목·본문, 메타데이터 | 기존 원본 기반 구성 유지. 실제 길이/선택 메뉴/오류 상태 대조 미완료. |
| PR/Issue 상세 | 개요, 대화, 설명·댓글 편집, 메타데이터, checks, 승인/리뷰, merge | 확장/도킹과 공통 요약 변경됨. 대화/메타데이터/merge 영역 전체 상태 대조 미완료. |
| 코드 리뷰 | 파일 목록, diff, viewed, inline comment, review summary | 헤더/파일 레일 변경됨. 실제 PR의 모든 상태 비교 미완료. 스레드 resolve 상태 표시 없음. |
| 설정 | General, Profiles, Integrations, External Tools, Notifications, UI, Signing, Editor, Shortcuts, Gitflow, Commit, LFS | 공통 레이아웃 적용됐지만 전체 카테고리 최종 대조 미완료. Notifications 원본은 로딩 캡처만 확인됨. 비활성 카테고리는 기능 개발 별도. |
| 커밋·파일 | 커밋/스태시 상세, staged/unstaged, Path/Tree, 전체 파일, unified/split diff, 내용·Markdown·blame·history·compare·image | 기존 화면 대부분 유지. 모든 모드/메뉴/탐색 상태 일치 마감 미완료. |
| Patch | 전체 patch, 파일 선택, 대상 검사, index 적용 | diff 왼쪽+상세 오른쪽으로 수정. GitKraken patch 직접 대응 화면이 아닌 commit 비교 화면을 응용함. |
| Git 작업 | merge/rebase/replay preview, conflict editor, 외부 merge, 실행 중 sequence, interactive replay | 오른쪽 패널로 이동. 각 시작/충돌/진행/완료 화면 대조 미완료. 일반 rebase와 완전한 interactive rebase는 다름. |
| Gitflow·참조 | 시작/종료, branch 생성/rename, remote 추가/편집, 각 context menu | 기존 anchored form과 공통 메뉴 유지. 모든 메뉴/하위 메뉴와 단계별 화면 대조 미완료. |
| Worktree·Submodule | 목록/생성/제거/prune/복구, submodule 조회 | Worktree 구성 유지, Submodule 공통 행 적용. Submodule은 원본 직접 대응보다 목록 구성 응용. |
| LFS | 객체/전송/checkout/batch/lock/recovery/추적 패턴 | 공통 dialog 적용. 상세 관리·복구 UI는 FLOE 자체 설계이며 원본 일대일 화면이 아님. |
| 보조 dialog | push 대상/미리보기, remote HEAD/tag policy/rename/remove/details, tag, identity, discard, stage selection, stash, reset/undo/redo, tabs, search/activity/support | 공통 header/footer 적용만으로 원본과 내용·배치까지 동일해진 것은 아님. 각 내용 영역 마감 필요. |
| 이탈·복구 | draft discard, 충돌 편집 이탈, resolution reload, checkpoints | 공통 chrome 적용. FLOE 자체 복구 선택지는 유지해야 하며 원본에 없는 상태의 구성 기준 필요. |

공통 미완료: 긴 경로/본문, 좁은 창, light/dark, loading/empty/error/disabled 상태의 통일. 위 항목은 이번 조사에서 새로 발견한 화면 결함이 아니라 아직 완료 근거가 없는 마감 범위다.

## 2. 확인된 기능 미구현·제한

### 설정·계정·외부 도구
- SSH 설정 페이지 없음. 조사한 원격 fetch/push 경로는 HTTPS endpoint 정책을 사용하므로 SSH 원격 지원도 별도 구현 범위다.
- In-App Terminal 없음. 외부 시스템 터미널 열기와 다르다.
- External Diff / External Merge 실행 없음.
- 외부 에디터 선택은 현재 VS Code만 제공. 터미널 선택은 시스템 기본값 고정.
- Auto-Fetch, Git 작업 후 자동 Submodule 업데이트, merge 후 .orig 자동 정리 없음.
- Show All Commits는 비활성. 페이지/상한이 있는 그래프 탐색만 제공.
- Profiles는 Default Profile 하나. 다중 프로필/계정/조직 전환 없음.
- Experimental 설정 페이지 없음. 구체적으로 어떤 실험 기능을 지원할지는 범위 정의 필요.
- 앱 Zoom 조작 비활성.

### 서비스·Launchpad·협업
- GitHub.com만 연결 경로 구현. GitHub Enterprise Server, GitLab/Self-Managed, Bitbucket/Server, Azure DevOps, Jira Cloud/Server, Trello 연동 없음.
- Team 계정/공유 Workspace 서비스 없음. 현재 Workspace는 로컬 관리.
- 호스팅 서비스 저장소 목록을 골라 clone하거나 원격 저장소 생성하는 흐름 없음. URL/local 기반만 제공.
- Cloud Patches 없음.
- PR 리뷰 스레드 resolution 상태 표시 없음. 대화/댓글/리뷰가 있다는 것과 전체 리뷰 상태 관리가 같지 않다.
- 네이티브 메뉴의 Reopen Closed Tab 및 계정 sign-out은 해당 메뉴 통합 작업에서 구현되지 않음. credential 삭제와 계정 sign-out은 별개.

### 고급 Git·호환성
- 현재 Rebase는 기본 replay 계획/충돌 처리. 순서·reword·squash·fixup·edit/drop 등을 완전하게 편집하는 interactive rebase UI는 현재 RebaseDialog에 없음. Interactive Cherry-pick/Revert 화면과 구분해야 한다.
- Rebase 계획은 merge commit을 flatten하는 경로가 있음. merge topology 보존까지 동등 지원하지 않음.
- Rebase/replay 서명 및 자동 서명 정책 미완료. commit/amend/tag, 일반·외부 merge 서명 코드는 이미 있음.
- 서명은 지원 정책 내 OpenPGP. SSH/X.509 서명, 폭넓은 키 선택/발견은 남음.
- Gitflow Finish는 여러 단계 쓰기. 전체 흐름 durable resume journal/원자적 완료 없음. 진행 receipt는 앱 세션 내 유지이고 재시작 후 보존되지 않음. 일치하는 기존 tag를 명시적으로 유지하는 제한적 재개는 있음.
- include/includeIf/extensions 설정은 preflight 거부. core.autocrlf/core.eol, hooks, 임의 filter 등은 정책에 따라 쓰기 제한. 일반적인 Git 저장소 모두와 호환되는 상태가 아님.
- Clone checkout은 symlink/submodule/attribute-filter가 필요한 경우 제한.
- Ignore와 Untrack 결합 단일 작업 없음. Stop tracking은 변경 파일 메뉴 및 지원되는 파일/index 상태로 제한.
- 파일 미리보기는 UTF-8/크기 제한(5 MiB 등)이 있음. 이 제한은 버그나 모든 경우 필수 확장이라는 뜻은 아니지만 원본 동등성 범위에서 결정해야 함.

### Worktree·Submodule
- Linked Worktree는 stage/unstage, commit/amend, branch/tag 관리 등 일부 쓰기만 허용.
- Linked checkout, stash, merge/rebase/replay 등은 해당 allowlist에 없음. 지원되지 않는 쓰기는 외부 Git 필요.
- Linked LFS, attributes/per-worktree config 등의 조합 제한.
- Linked checkout에서 Worktree 목록 관리 경로도 제한; main checkout으로 안내.
- Submodule은 선언/gitlink/checkout 조회와 열기 중심. init/update/중첩 저장소 편집 없음. absorbed submodule은 read-only.

### LFS
- 전송/cache, upload 기록, checkout, batch, lock 목록/create/non-force release, 추적 패턴 및 whole-file clean/stage/commit 코드는 있음. 이를 전부 미구현으로 세면 안 됨.
- 표준 attributes/filter/hooks 전체 호환 없음. 지원하는 canonical LFS 정책만 처리.
- LFS 저장소의 hunk/line staging 제한.
- LFS에서 일반 Git 파일로 되돌리는 명시적 변환 작업 없음.
- Linked Worktree LFS 쓰기 제한. merge/checkout/tag 등의 조합 정책은 signed stage/commit 지원과 별개.
- 일반 Git push에 LFS 자동 업로드/lock 검증을 통합하는 전체 흐름 미완료.
- repository-wide LFS prune 버튼 비활성.

## 3. 구현은 있으나 남아 있는 확인 — 개발 결손과 별도

- 실제 GitHub 생성/수정/리뷰/승인/merge 및 권한 거부/stale head/불확실한 원격 결과/취소 후 draft 유지.
- Worktree 제거/prune/복구의 중단 경계, private index와 sibling 격리, Windows 설치 앱 동작.
- 진짜 GPG 키/pinentry/취소/실패/서명 검증 및 두 플랫폼.
- 실제 LFS 서버 전송/checkout/lock/권한·중단·디스크 부족과 회복.
- 최신 UI 변경 후 merge/sequence 패널 전환, draft와 focus 보존, dialog keyboard/busy, PR 상태, patch 선택/적용 guard, Submodule 메뉴.
- Settings의 모든 dirty/busy 이탈 경로와 Worktree/Submodule 간접 이동.
- 최근 파일 검색/tree/focus 수정의 설치 앱 확인. 예전 설치본 focus 문제를 최신 소스에서 실제 해결했는지는 미확인.
- 디스크 부족/강제 종료/쓰기 권한 실패를 모든 쓰기 경로에 걸쳐 완료했다고 말할 근거 없음. 기존 일부 시나리오의 성공은 유지하되 전 범위 완료로 확대하지 않음.

## 4. 정리·배포 상태

- 최신 UI 075d88d는 로컬 main. 체크포인트의 원격/설치본 기준은 7acca81로 최신 화면 미반영. 이번 조사에서 원격 최신 상태는 재조회하지 않음.
- Windows 코드 서명 미설정. macOS는 이전 패키지에 서명/공증 성공 기록이 있음. 공증을 미구현으로 다시 세지 않음.
- Cargo.lock 수정 및 25개 미추적 permission TOML은 기존 잔여 작업으로 보존 중. 최종 소스 정리 시 포함 여부 판단 필요. 이것만으로 runtime permission 누락이라고 단정하지 않음.
- 기능 문서의 초기 미구현 기록이 뒤의 구현 완료 기록과 혼재. 특히 merge signing/LFS checkout/locks는 최신 구현을 기준으로 정정 필요.
- src/LfsPointerNotice.tsx는 아직 “Remote locking is not implemented”라고 표시하지만 LfsLocksPanel 경로는 존재. 사용자 문구 정리 필요.
- AI는 사용자 요청으로 제외되어 있으므로 남은 개발량에 포함하지 않는다.

## 근거

- 화면군: docs/UI-COMPOSITION-2026-12-06.md
- 최신 범위: docs/WORK-STATE.md, docs/FEATURE-COMPLETION.md
- 세부 이력: docs/{LAUNCHPAD,WORKTREE,GITFLOW,LFS,SIGNING}-TODO.md 및 Preferences/View Settings TODO
- 설정: src/PreferencesScreen.tsx, GeneralPreferencesPanel.tsx, ExternalToolsSettings.tsx, IdentitySettingsPanel.tsx, IntegrationsPreferencesPanel.tsx
- 화면/제한: src/App.tsx, RebaseDialog.tsx, ProviderDiscussion.tsx, SubmodulesDialog.tsx, OpenRepositoryDialog.tsx, ui/RepositorySourceNavigation.tsx
- 지원 정책: src-tauri/src/repository/{linked_writes,config_policy,remote_endpoint,push,rebase}.rs

이번 작업은 목록 작성만 수행했다. 기능 수정, 테스트, 빌드, CI, 배포는 하지 않았다.
