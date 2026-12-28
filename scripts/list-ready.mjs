// 선행 이슈가 모두 Done인 이슈를 Pending Review 표와 Todo 표로 출력한다 (list 스킬이 사용).
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const column = (issue) => issue?.projectItems[0]?.status?.name;
const cell = (items) => items.join(" / ").replaceAll("|", "\\|") || "-";
const bullets = (text) => [...text.matchAll(/^- (.+)$/gm)].map((m) => m[1].trim());

function section(body, title) {
  const found = body.replaceAll("\r\n", "\n").split(/^## /m).find((s) => s.startsWith(title));
  return found?.slice(title.length) ?? "";
}

export function ready(issues, name) {
  const byNumber = new Map(issues.map((i) => [i.number, i]));
  return issues
    .filter((i) => i.state === "OPEN" && column(i) === name)
    .filter((i) => [...section(i.body, "먼저 끝내야 하는 이슈").matchAll(/#(\d+)/g)]
      .every((m) => column(byNumber.get(Number(m[1]))) === "Done"))
    .sort((a, b) => a.number - b.number);
}

function table(issues, headers, row) {
  if (!issues.length) return "지금 시작할 수 있는 이슈가 없습니다.";
  return [headers, headers.map(() => "---"), ...issues.map(row)].map((r) => `| ${r.join(" | ")} |`).join("\n");
}

export function render(issues) {
  const basic = (i) => [`[${i.number}번](${i.url})`, cell([i.title]), cell(bullets(section(i.body, "무엇을 개발해야 하나요?")))];
  // "의뢰인 확인 필요"부터 그 섹션 끝까지가 아직 정하지 않은 내용이다
  const undecided = (i) => cell(bullets(section(i.body, "노션 요구사항").split("**의뢰인 확인 필요**")[1] ?? ""));
  const headers = ["이슈", "작업", "필요한 일"];
  return [
    "## 선행 이슈가 끝나 시작할 수 있는 작업",
    "### Pending Review (검토 단계)",
    table(ready(issues, "Pending Review"), [...headers, "먼저 정할 것"], (i) => [...basic(i), undecided(i)]),
    "### Todo (바로 개발 가능)",
    table(ready(issues, "Todo"), headers, basic),
  ].join("\n\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = execFileSync("gh", ["issue", "list", "--state", "all", "--limit", "1000",
    "--json", "number,title,state,url,body,projectItems"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  console.log(render(JSON.parse(json)));
}
