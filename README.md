# ☕ 카페 '오후 세 시' 홈페이지

학교 정문 건너편 카페 '오후 세 시'의 홈페이지입니다. HTML/CSS/JavaScript와 Firebase로 만듭니다.

**[칸반 보드](https://github.com/users/solmin6320/projects/1)** · **[이슈](https://github.com/solmin6320/cafe-3pm/issues)** · **[의뢰 내용 (노션)](https://historical-boot-a49.notion.site/8-Firebase-4284d88b5e9f81ab9db8c8527ccaf900)**

## 핵심 요약

> **`/list`로 이슈 고르기 → `/start 번호` → 개발과 커밋 → `/check` → `/pr` → 병합**

1. **이슈 없이 개발하지 않습니다.** 모든 작업은 칸반 보드의 이슈에서 시작합니다.
2. **`main`에 직접 올리지 않습니다.** `main`은 배포용이며 PR로만 합칩니다.
3. **`/check`를 통과해야 PR을 올립니다.**
4. **모르는 내용은 추측하지 않고 물어봅니다.**

## 처음 한 번만: 개발 준비

**1. 초대 수락하기.** 리포지토리와 칸반 보드 초대는 따로 옵니다. 둘 다 수락하세요. fork는 필요 없습니다.

**2. 프로그램 설치하기**

| 프로그램 | 용도 |
|---|---|
| [Git](https://git-scm.com) | 코드 관리 |
| [Node.js](https://nodejs.org) 24 이상 | 테스트와 코드 검사 |
| [GitHub CLI](https://cli.github.com) | 이슈, PR, 칸반 카드 다루기 |
| [Claude Code](https://claude.com/claude-code) | `/list`, `/start`, `/check`, `/pr` 스킬 실행 |

**3. GitHub에 로그인하기.** `project` 권한이 있어야 칸반 카드를 옮길 수 있습니다.

```bash
gh auth login -s project
```

**4. 코드 받고 준비하기.** `npm install`을 하면 깃 훅도 함께 연결됩니다.

```bash
git clone https://github.com/solmin6320/cafe-3pm.git
cd cafe-3pm
npm install
```

**5. 확인하기.** 첫 명령이 `.githooks`를 출력하고 테스트가 모두 통과하면 준비가 끝났습니다.

```bash
git config core.hooksPath
npm test
```

## 매번 반복: 이슈 하나를 끝내는 순서

Claude Code를 `cafe-3pm` 폴더에서 열고 진행합니다.

| 순서 | 할 일 | 칸반 카드 |
|---|---|---|
| 1. 고르기 | `/list` → 시작할 수 있는 이슈를 보고 `Todo`에서 고릅니다. "먼저 끝내야 하는 이슈"가 모두 보라색이어야 시작할 수 있습니다. | Todo |
| 2. 시작 | `/start 5` → 선행 이슈를 확인하고 브랜치를 만듭니다. | In Progress |
| 3. 개발 | 이슈의 요구사항 표와 완료 조건에 맞게 만들고 커밋합니다. | In Progress |
| 4. 검사 | `/check` → 실패한 항목이 있으면 고치고 다시 실행합니다. | In Progress |
| 5. PR | `/pr` → 푸시하고 PR을 올립니다. | In Review |
| 6. 병합 | GitHub에서 PR을 확인하고 병합합니다. 이슈는 자동으로 닫힙니다. 검사를 통과하면 https://cafe-ohu-sesi.web.app 에 자동으로 배포됩니다. | Done |

`/check` 뒤에 커밋을 추가했다면 `/check`를 다시 통과해야 `/pr`을 쓸 수 있습니다.

## 개발 방식

애자일 방식으로 작은 이슈를 하나씩 끝내고, 브랜치는 [GitHub Flow](https://docs.github.com/ko/get-started/using-github/github-flow)를 따릅니다.

### 칸반 컬럼

| 컬럼 | 뜻 |
|---|---|
| **Pending Review** | 개발 전 내용 검토 중. 의뢰인에게 확인할 것이 남아 있음 |
| **Todo** | 내용이 확정된 할 일 |
| **In Progress** | 개발 중 |
| **In Review** | PR 리뷰 중 |
| **Done** | 개발 끝 |

이슈 본문의 선행 이슈 아이콘이 **보라색이면 끝난 이슈, 초록색이면 아직 끝나지 않은 이슈**입니다.

### 클로드 스킬

**네 스킬은 개발자가 직접 입력해서 실행합니다.** Claude가 알아서 실행하지 않으며, "PR 올려줘"처럼 말로 부탁해도 실행되지 않습니다.

| 스킬 | 하는 일 |
|---|---|
| `/list` | 선행 이슈가 끝나 시작할 수 있는 이슈를 Pending Review 표와 Todo 표로 보여 줍니다. `/start` 전에 씁니다. |
| `/start 번호` | 선행 이슈가 Done인지 확인하고 브랜치를 만듭니다. Pending Review 이슈라면 미정 내용을 먼저 묻습니다. |
| `/check` | **이슈 요구사항, 테스트, 깃 훅 연결, 코드 검사, 보안** 5가지를 검사합니다. |
| `/pr` | `/check`를 통과한 커밋만 푸시하고 PR을 만듭니다. |

## 꼭 지켜야 할 규칙

### 브랜치 이름: `종류/이슈번호-영어-설명`

예: `feat/5-menu`, `fix/7-review-order`

| 종류 | 쓰는 때 | 종류 | 쓰는 때 |
|---|---|---|---|
| `feat` | 기능 추가 | `refactor` | 동작은 그대로, 코드 정리 |
| `fix` | 버그 수정 | `test` | 테스트 |
| `docs` | 문서 | `chore` | 설정, 도구 |
| `style` | 코드 모양 정리 | | |

### 자동으로 막히는 것

| 언제 | 막히는 경우 |
|---|---|
| 커밋할 때 | `main`에 직접 커밋, 규칙과 다른 브랜치 이름 |
| 푸시할 때 | `main`에 직접 푸시, 규칙과 다른 브랜치 이름, 코드 검사나 테스트 실패 |
| GitHub에서 | PR 없이 `main` 변경, `main` 강제 푸시와 삭제, CI(코드 검사, 테스트, 보안 검사)가 실패한 PR 병합 |

막히면 `--no-verify`로 건너뛰지 말고 원인을 고칩니다.

### 주석

**핵심만 간결하고 직관적으로 씁니다.**

```js
// 좋은 예: 서버 시각 사용 (손님 기기의 시계는 틀릴 수 있음)
// 나쁜 예: createdAt 변수에 serverTimestamp 함수를 호출해서 나온 값을 넣어 준다
createdAt: serverTimestamp()
```

### 코드와 보안

- 손님이 쓴 글은 `innerHTML`이 아니라 **`textContent`** 로 화면에 넣습니다.
- 화면에서 막은 것은 **Firestore 보안 규칙에서도** 막습니다.
- 비밀 키, `.env`, 개인정보는 커밋하지 않습니다.
- 허락받지 않은 사진이나 로고는 쓰지 않습니다.
- 손님은 대부분 핸드폰으로 봅니다. **핸드폰 화면을 먼저** 확인합니다.

## 막혔을 때

| 상황 | 해결 방법 |
|---|---|
| 깃 훅이 동작하지 않음 | `npm install`을 다시 실행합니다. |
| 카드가 안 옮겨짐 | `gh auth refresh -s project`로 권한을 추가하고, 보드에 Write 권한으로 초대됐는지 확인합니다. |
| `main`에서 작업을 시작해 버림 | 커밋 전이라면 `git switch -c 종류/이슈번호-설명`으로 변경을 그대로 가져갑니다. |
| `/start`가 중단됨 | 선행 이슈가 남았거나, 정해지지 않은 내용이 있거나, 커밋하지 않은 변경이 있는지 확인합니다. |
| 요구사항이 애매함 | 디스코드 메시지로 의견을 나눕니다. |

<details>
<summary>스킬 없이 직접 실행하는 명령</summary>

```bash
npm run lint       # 코드 검사
npm test           # 테스트
npm run security   # 보안 검사
npm run rules      # 욕설 목록을 고친 뒤 firestore.rules 다시 만들기
scripts/check.sh run                     # 자동 검사 한 번에 실행
node scripts/list-ready.mjs              # 시작할 수 있는 이슈 보기
scripts/board.sh status 5                # 카드 위치 확인
scripts/board.sh move 5 "In Progress"    # 카드 옮기기
```

</details>
