# FLOE

macOS와 Windows를 위한 Tauri 2 · React · Rust 기반 Git 데스크톱 앱입니다. GitKraken 화면 구성을 참고해 기존 Git 기능을 연결하고 있으며, **개발용 프리뷰** 단계입니다. AI 기능은 구현 대상에서 제외합니다.

## 현재 상태

- [최신 작업·검증 체크포인트](docs/WORK-STATE.md): 반영 커밋, CI 결과, 실행 환경과 남은 작업
- [비 AI 기능 범위와 완료 조건](docs/FEATURE-COMPLETION.md): GitHub PR/Issue, Worktree, 고급 Git, LFS의 구현·검증 구분
- [화면 작업 및 미검증 항목](docs/LAUNCHPAD-TODO.md), [설정 변경·초안 검증 항목](docs/PREFERENCES-DRAFTS-TODO.md)
- [2026-12-03 화면 비교 증거](design/reports/fidelity-2026-12-03/README.md): 실제 브라우저 미리보기와 합성 컴포넌트 화면을 구분했습니다. 설치된 앱의 동작 검증이나 전체 화면 일치를 의미하지 않습니다.

로컬 Git 작업, 원격 작업, 충돌 처리, GitHub 연동 등에 구현된 경로가 있지만 저장소 정책·플랫폼·기능별 제약이 남아 있습니다. 다른 호스팅 서비스, 팀 서비스 및 비활성 설정 항목은 이름이나 화면이 보인다고 구현된 것이 아닙니다. 최신 소스 반영과 새 Release 배포도 별개입니다.

## 개발

`.node-version`, `rust-toolchain.toml`과 lockfile을 기준으로 환경을 준비합니다.

```sh
npm ci
npm run dev
```

위 명령은 브라우저 UI 미리보기입니다. 실제 저장소·키체인·네이티브 확인창은 데스크톱 앱에서만 작동합니다. 네이티브 개발 실행은 `npm run tauri dev`를 사용합니다.

빌드 없이 프런트엔드를 확인하려면:

```sh
npx tsc --noEmit
npm test
```

개발 지침과 소스 위치는 [AGENTS.md](AGENTS.md)를 참고하세요. 쓰기 동작 검증은 합성 저장소와 테스트용 원격에서 진행합니다.

## CI와 배포

기본 작업 흐름은 CI 빌드입니다.

- [check.yml](.github/workflows/check.yml): macOS·Windows 검사와 빌드
- [developer-test.yml](.github/workflows/developer-test.yml): 개발자 테스트 배포
- [package.yml](.github/workflows/package.yml): 패키지 배포

CI 통과는 해당 커밋의 검사 결과입니다. 설치·서명·공증·실제 외부 서비스 동작 검증을 대신하지 않습니다. 내려받을 앱은 [Releases](https://github.com/Polar-Little-Lab/floe/releases)에서 확인합니다.

## 참조 자료와 개발 도구

원본 화면 캡처는 `design/reference/screenshots/`, 정적 시각 리소스 출처는 [provenance.json](public/vendor/gitkraken/provenance.json)에 기록했습니다. JSX와 Rust 기능 구현은 이 저장소에서 관리합니다.

스크린샷·보고서·스킬·REA/Ghidra 같은 분석 도구는 개발용입니다. 앱 실행 의존성이나 설치 후 자동 다운로드 항목으로 포함하지 않습니다. 실제 화면에서 사용하는 정적 리소스와 개발 증거 파일을 구분합니다.

[초기 개발 README 보관본](docs/archive/INITIAL-DEVELOPMENT-README.md)은 당시의 기록이며 현재 기능·제약·테스트 수를 설명하는 문서가 아닙니다.
