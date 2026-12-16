#!/bin/bash
# check 스킬의 자동 검사와 통과 기록
#   run    자동 검사 실행 (이전 통과 기록은 지움)
#   pass   모든 검사를 마친 뒤 현재 커밋을 통과로 기록
#   verify 현재 커밋이 통과 상태인지 확인 (pr 스킬이 사용)
set -uo pipefail
cd "$(dirname "$0")/.."
. .githooks/common.sh
record=$(git rev-parse --git-path cafe-check-pass)
head=$(git rev-parse HEAD)
branch=$(git branch --show-current)

clean() { [ -z "$(git status --porcelain)" ] || { echo "❌ 커밋하지 않은 변경이 있습니다."; return 1; }; }
hooks() {
  [ "$(git config core.hooksPath)" = ".githooks" ] && [ -x .githooks/pre-commit ] && [ -x .githooks/pre-push ] \
    || { echo "❌ 깃 훅이 연결되지 않았습니다. npm install 을 실행하세요."; return 1; }
}
branch_ok() { valid_branch "$branch" || { explain_branch "$branch"; return 1; }; }
automatic() {
  local failed=0 name
  for name in clean branch_ok hooks "npm run --silent lint" "npm test --silent" "npm run --silent security"; do
    echo "── $name"
    if $name; then echo "통과"; else echo "실패"; failed=1; fi
  done
  return $failed
}

case ${1:-} in
  run) rm -f "$record"; automatic ;;
  pass) rm -f "$record"; automatic && echo "$head" > "$record" && echo "✅ check 통과 기록: ${head:0:7}" ;;
  verify)
    clean || exit 1
    [ "$(cat "$record" 2>/dev/null)" = "$head" ] || { echo "❌ 현재 커밋은 check를 통과하지 않았습니다. /check 를 먼저 실행하세요."; exit 1; }
    echo "✅ check 통과 확인: ${head:0:7}" ;;
  *) echo "사용법: $0 run|pass|verify" >&2; exit 2 ;;
esac
