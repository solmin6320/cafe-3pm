---
name: pr
description: 현재 이슈 브랜치를 푸시하고 main으로 가는 PR을 자동으로 올린 뒤 칸반 카드를 In Review로 옮긴다. check 스킬을 통과한 커밋에서만 동작한다. 사용자가 /pr 을 직접 입력해 실행한다.
disable-model-invocation: true
---

# pr

1. `scripts/check.sh verify` 를 실행한다. **실패하면 PR을 만들지 않고 중단**한 뒤 `/check` 를 먼저 실행하라고 알린다. 통과 기록을 직접 만들거나 우회하지 않는다.
2. 브랜치 이름의 숫자로 이슈를 읽는다: `. .githooks/common.sh && gh issue view <번호> --json title,body`
3. `git push -u origin HEAD`. 깃 훅이 막으면 원인을 알리고 중단한다. `--no-verify` 는 쓰지 않는다.
4. `gh pr view` 로 이미 열린 PR이 있는지 본다. 있으면 새로 만들지 않고 본문만 갱신한다. 없으면 `gh pr create --base main --title "<이슈 제목>" --body-file <임시 파일>` 로 만든다. 본문 형식:

   ```
   Closes #<번호>

   ## 변경 내용
   ## 요구사항 확인   (check 결과 표)
   ## 확인 방법
   ```
5. `scripts/board.sh move <번호> "In Review"`
6. PR 주소를 알려 준다. 병합은 하지 않는다. 병합하면 이슈가 닫힌다.
