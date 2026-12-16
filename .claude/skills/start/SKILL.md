---
name: start
description: 이슈 작업을 시작한다. 선행 이슈가 모두 Done인지 확인하고, 이슈 브랜치를 만들고, 칸반 카드를 In Progress로 옮긴다. 사용자가 /start 5 처럼 직접 입력해 실행한다.
argument-hint: <이슈번호>
disable-model-invocation: true
---

# start

이슈 번호가 없으면 선택형 질문으로 물어본다. 추측하지 않는다.

1. `. .githooks/common.sh && gh issue view <번호> --json number,title,state,body` 로 이슈를 읽는다. 닫힌 이슈면 중단한다.
2. 본문 "먼저 끝내야 하는 이슈"에 적힌 번호마다 `scripts/board.sh status <선행번호>` 를 실행한다. 하나라도 `Done`이 아니면 그 이슈의 번호, 제목, 현재 컬럼을 알리고 **중단한다**.
3. `scripts/board.sh status <번호>` 로 이 이슈의 컬럼을 확인한다. `Pending Review`면 개발 내용이 확정되지 않은 이슈다. 본문의 "의뢰인 확인 필요" 항목을 선택형 질문으로 묻고, 답을 이슈 본문의 "기획에서 정한 내용"에 옮겨 적은 뒤 `scripts/board.sh move <번호> "Todo"` 로 옮긴다. 하나라도 정해지지 않으면 **중단하고** 카드를 그대로 둔다.
4. `git status --porcelain` 이 비어 있지 않으면 중단하고 사용자에게 알린다. 변경을 임의로 지우거나 stash하지 않는다.
5. 최신 main에서 브랜치를 만든다. 이름은 `종류/이슈번호-영어-설명` (예: `feat/5-menu`).
   `git fetch origin && git switch -c <브랜치> origin/main --no-track`
6. `npm install` 로 도구와 깃 훅을 연결한다.
7. `scripts/board.sh move <번호> "In Progress"`
8. 브랜치 이름과 이슈의 요구사항 표를 보여 준다.
