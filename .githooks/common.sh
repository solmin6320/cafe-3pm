# 훅과 스크립트가 함께 쓰는 설정
# GUI 프로그램에서 실행해 PATH가 짧을 때를 위한 보조 경로
PATH="$PATH:$HOME/.local/node/current/bin:$HOME/.local/gh/current/bin:/usr/local/bin:/opt/homebrew/bin"
export PATH

BRANCH_PATTERN='^(feat|fix|docs|style|refactor|test|chore)/[0-9]+-[a-z0-9]+(-[a-z0-9]+)*$'

valid_branch() { printf '%s\n' "$1" | grep -Eq "$BRANCH_PATTERN"; }

explain_branch() {
  echo "❌ 브랜치 이름이 규칙에 맞지 않습니다: $1" >&2
  echo "   형식: 종류/이슈번호-설명   예: feat/5-menu" >&2
  echo "   종류: feat fix docs style refactor test chore" >&2
}
