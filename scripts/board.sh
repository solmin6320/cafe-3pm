#!/bin/bash
# 칸반 보드 카드 조회/이동
#   scripts/board.sh status <이슈번호>
#   scripts/board.sh move   <이슈번호> "<Pending Review|Todo|In Progress|In Review|Done>"
set -euo pipefail
cd "$(dirname "$0")/.."
. .githooks/common.sh
OWNER=solmin6320 REPO=cafe-3pm PROJECT=1

cmd=${1:-} issue=${2:-} target=${3:-}
[[ $issue =~ ^[0-9]+$ ]] || { echo "사용법: $0 status|move <이슈번호> [컬럼]" >&2; exit 2; }

# 결과: 카드ID <탭> 프로젝트ID <탭> 현재 컬럼
card=$(gh api graphql -F n="$issue" -f o="$OWNER" -f r="$REPO" -f query='
  query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n){
    projectItems(first:20){nodes{id project{id number}
      fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}' \
  --jq ".data.repository.issue.projectItems.nodes[] | select(.project.number==$PROJECT) | [.id,.project.id,.fieldValueByName.name // \"없음\"] | @tsv")
[ -n "$card" ] || { echo "❌ #$issue 카드가 보드에 없습니다." >&2; exit 1; }
IFS=$'\t' read -r item project current <<<"$card"

case $cmd in
  status) echo "$current" ;;
  move)
    ids=$(gh project field-list "$PROJECT" --owner "$OWNER" --format json |
      T="$target" node -e '
        const { fields } = JSON.parse(require("fs").readFileSync(0, "utf8"));
        const f = fields.find((x) => x.name === "Status");
        const o = f?.options.find((x) => x.name === process.env.T);
        if (!o) { console.error("❌ 없는 컬럼입니다: " + process.env.T); process.exit(1); }
        console.log(f.id, o.id);')
    read -r field option <<<"$ids"
    gh project item-edit --id "$item" --project-id "$project" --field-id "$field" --single-select-option-id "$option" >/dev/null
    echo "✅ #$issue: $current → $target" ;;
  *) echo "사용법: $0 status|move <이슈번호> [컬럼]" >&2; exit 2 ;;
esac
