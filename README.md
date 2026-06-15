# claude-task-label

Claude Code 입력창 아래 **status line**에 (1) 세션별 **작업 라벨**과 (2) **컨텍스트 사용량**을 띄우는 작은 skill.

여러 터미널 pane에서 `claude`를 동시에 띄울 때 각 pane이 무슨 작업인지 + 컨텍스트가 얼마나 찼는지 한눈에 구분하기 위함입니다. 실행 중인 세션 안에서도 라벨을 즉시 바꿀 수 있습니다.

```
🔖 에이블에이치 서류  ·  ctx 8% (80k/1M)
```

## 설치

Node.js만 있으면 됩니다 (Claude Code가 이미 요구).

```bash
git clone <this-repo> claude-task-label
cd claude-task-label
node install.js
```

설치는 **멱등**하며 기존 `~/.claude/settings.json`을 보존합니다. 다른 `statusLine`이 이미 있으면 덮지 않고 수동 반영 문구만 출력합니다. 설치 후 **새 Claude Code 세션**부터 적용됩니다.

## 사용

```bash
# 현재 세션에 라벨 달기 (claude 세션 안의 셸에서)
node ~/.claude/setlabel.js "에이블에이치 서류"

# 라벨 지우기
node ~/.claude/setlabel.js
```

Claude 안에서는 `/task-label <제목>` 으로도 됩니다(skill 자동 인식).

## 동작 원리

- 라벨: 세션ID(`CLAUDE_CODE_SESSION_ID`)별 파일 `~/.claude/labels/<id>.txt`에 저장 → status line이 자기 세션 것만 읽음 → pane별 완전 분리. 파일이라 실행 중 변경 즉시 반영.
- 컨텍스트: Claude Code가 status line 명령에 stdin으로 주는 JSON의 `context_window`에서 읽음. `context_window_size`로 200k/1M 모델 자동 인식.

## 제거

```bash
node uninstall.js   # 저장된 라벨(~/.claude/labels)은 유지
```

## 파일

```
install.js            설치 (멱등)
uninstall.js          제거
scripts/statusline.js status line 렌더러 (라벨 + 컨텍스트)
scripts/setlabel.js   현재 세션 라벨 설정/해제
skill/SKILL.md        Claude Code skill 정의 (/task-label)
```
