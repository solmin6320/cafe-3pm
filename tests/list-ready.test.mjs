import assert from "node:assert/strict";
import { test } from "node:test";
import { ready, render } from "../scripts/list-ready.mjs";

const issue = (number, status, { needs = [], state = "OPEN", undecided = "" } = {}) => ({
  number, state, title: `작업 ${number}`, url: `https://example.com/${number}`,
  projectItems: status ? [{ status: { name: status } }] : [],
  body: `## 무엇을 개발해야 하나요?\n\n- 할 일 ${number}\n\n## 노션 요구사항\n\n${undecided}\n\n## 먼저 끝내야 하는 이슈\n\n${needs.map((n) => `- #${n}`).join("\n")}\n\n## 완료 조건\n\n- [ ] #99 확인\n`,
});
const numbers = (issues, name) => ready(issues, name).map((i) => i.number);
const done = issue(1, "Done", { state: "CLOSED" });

test("선행 이슈가 모두 Done인 이슈만 고른다", () => {
  const issues = [done, issue(2, "In Progress", { needs: [1] }), issue(5, "Todo", { needs: [1, 2] }), issue(4, "Todo", { needs: [1] }), issue(3, "Todo")];
  assert.deepEqual(numbers(issues, "Todo"), [3, 4]);
});

test("보드에 없거나 찾을 수 없는 선행 이슈는 끝나지 않은 것으로 본다", () => {
  const issues = [issue(2, null, { state: "CLOSED" }), issue(3, "Todo", { needs: [2] }), issue(4, "Todo", { needs: [50] })];
  assert.deepEqual(numbers(issues, "Todo"), []);
});

test("Pending Review와 Todo를 다른 표로 나누고 정할 내용을 보여 준다", () => {
  const [, pending, todo] = render([done, issue(3, "Pending Review", { needs: [1], undecided: "**의뢰인 확인 필요** (노션에 없는 내용)\n\n- 주요 색 | 글꼴" }),
    issue(4, "Todo", { needs: [1] })]).split("### ");
  assert.match(pending, /\| \[3번\]\(https:\/\/example\.com\/3\) \| 작업 3 \| 할 일 3 \| 주요 색 \\\| 글꼴 \|/);
  assert.doesNotMatch(pending, /작업 4/);
  assert.match(todo, /\| \[4번\]\(https:\/\/example\.com\/4\) \| 작업 4 \| 할 일 4 \|/);
  assert.doesNotMatch(todo, /작업 3/);
});

test("Windows 줄바꿈으로 쓴 이슈 본문도 읽는다", () => {
  const windows = { ...issue(3, "Todo", { needs: [2] }) };
  windows.body = windows.body.replaceAll("\n", "\r\n");
  assert.deepEqual(numbers([issue(2, "Todo"), windows], "Todo"), [2]);
  assert.match(render([{ ...windows, body: windows.body.replace("#2", "") }]), /\| 할 일 3 \|/);
});

test("시작할 이슈가 없으면 없다고 알린다", () => {
  assert.equal(render([done]).match(/지금 시작할 수 있는 이슈가 없습니다/g).length, 2);
});
