---
name: task-label
description: Claude Code 입력창 아래 status line에 "작업 제목 라벨"과 컨텍스트 사용량을 띄운다. 여러 터미널 pane에서 claude를 동시에 띄울 때 각 세션이 무슨 작업인지 구분하기 위함. 실행 중인 claude 안에서도 라벨을 바로 바꿀 수 있다. 사용자가 "작업 라벨", "제목 라벨", "터미널 분류", "pane 구분", "status line 라벨", "task-label", "라벨 달아", "라벨 바꿔" 같은 표현을 쓰거나, 새 환경에 이 기능을 설치하려 할 때 사용.
aliases: [task-label, 작업라벨, 제목라벨]
---

# task-label

Claude Code 세션마다 "작업 제목"과 컨텍스트 사용량을 입력창 아래 status line에 표시하는 skill. 한 터미널을 여러 pane으로 분할해 여러 claude를 동시에 띄울 때, 각 pane이 무슨 작업인지 + 컨텍스트가 얼마나 찼는지 한눈에 보기 위함이다. **실행 중인 세션 안에서도 라벨을 즉시 변경**할 수 있다.

표시 형식: `🔖 <라벨>  ·  ctx <%> (<사용>/<전체>)` — 예: `🔖 에이블에이치 서류  ·  ctx 8% (80k/1M)`

## 핵심 원리

- 각 Claude Code 세션에는 `CLAUDE_CODE_SESSION_ID` 환경변수가 있고, status line 명령(subprocess)도 이 값을 물려받는다.
- 그래서 라벨을 **세션ID별 파일**(`~/.claude/labels/<session_id>.txt`)에 저장하면, status line이 자기 세션 라벨만 읽어 표시한다 → **pane(세션)별로 완벽히 분리**.
- 컨텍스트 사용량은 Claude Code가 status line 명령에 stdin으로 넘기는 JSON의 `context_window` 필드에서 읽는다. `context_window_size`를 그대로 쓰므로 200k/1M 모델을 자동 인식한다.
- 파일 기반이라 **claude 실행 중에 라벨 파일을 갱신하면 status line이 즉시(다음 refresh) 바뀐다**.

## 사용 모드

### A. 라벨 설정/변경 (이미 설치된 경우 — 가장 흔함)
사용자가 제목을 주면(`/task-label 에이블에이치 서류` 또는 "라벨 ~로 달아줘"), **현재 세션**에 라벨을 적용한다:
```
node ~/.claude/setlabel.js "<제목>"
```
- **반드시 claude 세션 안(현재 셸)에서** 실행해야 `CLAUDE_CODE_SESSION_ID`가 잡힌다.
- 인자 없이 실행하면 현재 세션 라벨을 제거한다.
- 적용 후 "화면 하단 status line에 곧 반영됨"을 알린다.
- 설치가 안 돼 있으면(`~/.claude/setlabel.js` 없음 / settings.json에 statusLine 없음) → 모드 B 설치를 먼저 진행.

### B. 설치 (새 환경 / 최초 1회)
이 스킬 레포 루트에서 멱등 설치 스크립트를 실행한다:
```
node install.js
```
설치 내용 (전부 멱등, 기존 설정 보존):
1. `~/.claude/labels/` 디렉토리 생성
2. `scripts/statusline.js` → `~/.claude/statusline.js`
3. `scripts/setlabel.js` → `~/.claude/setlabel.js`
4. `skill/SKILL.md` → `~/.claude/skills/task-label/SKILL.md`
5. `~/.claude/settings.json` 의 `statusLine` 등록 — JSON 파싱해 **기존 키 보존**하며 추가/갱신. 이미 다른 `statusLine`이 있으면 덮지 않고 수동 반영 문구를 출력한다.

제거는 `node uninstall.js` (저장된 라벨은 유지).

### (선택) 실행 시점부터 라벨 주기
셸 프로필에 헬퍼를 두면 claude 실행과 동시에 라벨을 줄 수 있다 (`CLAUDE_TASK` env, 파일 라벨이 우선):
- PowerShell(`$PROFILE`): `function ct { param([Parameter(Mandatory)][string]$Name); $env:CLAUDE_TASK=$Name; claude @args }`
- bash/zsh: `ct() { export CLAUDE_TASK="$1"; shift; claude "$@"; }`

## 주의사항

- settings.json·셸 프로필은 기존 설정이 있을 수 있으니 **통째로 덮어쓰지 말 것**. install.js가 병합을 처리한다.
- 라벨 설정은 **현재 claude 세션의 셸**에서 돌려야 세션ID가 잡힌다.
- status line 명령은 자주 호출되므로 가볍게 유지(node 1-파일).
- 이모지(🔖)가 깨지는 터미널이면 `scripts/statusline.js`의 이모지를 `[ ]` 등 ASCII로 바꾼다.
- 컨텍스트 표시는 세션 첫 API 응답 전에는 `context_window`가 비어 라벨만 보일 수 있다(정상).
