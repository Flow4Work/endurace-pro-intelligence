## 첫 접속과 화면 전환

- 로컬 링크를 전달하기 전에 해당 포트에서 정상 서버를 시작하고 Overview, Creator Scout, Plan, Growth Research를 미리 요청한다. 이전 빌드나 다른 프로젝트가 그 포트에서 응답하는지도 확인한다.
- 첫 HTML 응답부터 실제 탐색 메뉴와 요청한 화면의 본문을 렌더링한다. 핵심 데이터는 서버에서 먼저 읽고 브라우저가 전체 데이터를 다시 가져올 때까지 기다리게 하지 않는다. 별도 전체 화면 로더, 임시 메뉴, 가짜 데이터, 고정 지연을 넣지 않는다.
- 캐시·세션이 없는 첫 접속과 새로고침, 주요 화면 전환을 내장 브라우저에서 확인한다. 로딩·성공·실패 상태와 좁은 화면에서 오류 오버레이, 메뉴·레이아웃 깜빡임, 금지 라벨과 접힘 DOM을 확인한다.

## 사용자 화면의 내부 평가 정보

- 평가 근거, 확인 범위, 조사 범위, 근거 확인율, 신뢰도, 검증률, 평가 완료 및 이런 의미의 수치·라벨·카운트를 어떤 상태에서도 사용자 UI에 표시하지 않는다. 접힘 요소, 툴팁, 카드, 배지, 보조 문구에도 넣지 않는다.
- 실제 지원 적합도 점수와 구체적인 적합·부족 경험만 필요한 곳에 표시한다. 개인별 필수 조건은 확인된 상태에 맞춰 표시하고 내부 평가 차원, coverage, 출처와 불확실성 기록은 백엔드에 둔다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
