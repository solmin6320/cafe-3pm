---
name: list
description: 선행 이슈가 모두 Done이라 바로 시작할 수 있는 이슈를 Pending Review 표와 Todo 표로 나누어 보여 준다. start 스킬을 쓰기 전에 어떤 작업을 할지 고를 때 사용한다. 사용자가 /list 를 직접 입력해 실행한다.
disable-model-invocation: true
---

# list

조회만 한다. 이슈, 카드, 브랜치는 바꾸지 않는다.

1. `. .githooks/common.sh && node scripts/list-ready.mjs` 를 실행한다. 실패하면 오류를 알리고 중단한다. 목록을 추측해서 만들지 않는다.
2. 출력된 제목과 두 표를 빠짐없이 그대로 보여 준다. 표를 합치거나 이슈를 빼지 않는다.
3. 시작할 이슈를 고르면 `/start <번호>` 를 입력하라고 알린다. Pending Review 이슈는 "먼저 정할 것"이 정해져야 시작할 수 있다고 덧붙인다. `/start` 를 대신 실행하지 않는다.
