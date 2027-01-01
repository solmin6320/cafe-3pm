import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { beforeEach, test } from "node:test";
import { rules } from "../scripts/build-rules.mjs";
import { createHeart, heartAngle, loadPressed, savePressed } from "../public/js/hearts.js";

const root = resolve(import.meta.dirname, "../public");
const html = readFileSync(join(root, "index.html"), "utf8");

// 브라우저 대신 쓰는 가짜 저장소와 가짜 버튼
let notices;
function fakeElement() {
  const parts = { svg: { style: {} }, span: {} };
  return {
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = String(value); },
    querySelector: (name) => parts[name],
    addEventListener(_, run) { this.click = run; },
    closest: () => ({ append: (notice) => notices.push(notice) }),
    remove() { notices = notices.filter((notice) => notice !== this); },
  };
}
beforeEach(() => {
  const saved = {};
  notices = [];
  globalThis.localStorage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => { saved[key] = value; } };
  globalThis.document = {
    createElement: fakeElement,
    querySelector: () => ({ content: { firstElementChild: { cloneNode: fakeElement } } }),
  };
});
const look = (heart) => [heart.attributes["aria-pressed"], heart.querySelector("span").textContent];

test("하트는 글마다 -60도에서 60도 사이로 다르게 기울고, 같은 글은 늘 같은 각도다", () => {
  const ids = Array.from({ length: 500 }, (_, i) => `aB3xK9${(i * 7919).toString(36)}Qz`);
  const angles = ids.map(heartAngle);
  assert.ok(angles.every((angle) => Number.isInteger(angle) && angle >= -60 && angle <= 60));
  assert.ok(new Set(angles).size > 90);
  assert.ok(Math.min(...angles) < -50 && Math.max(...angles) > 50);
  assert.deepEqual(ids.map(heartAngle), angles);
});

test("누르면 1 늘고, 다시 누르면 취소된다", async () => {
  const changes = [];
  const heart = createHeart("a", 4, async (change) => changes.push(change));
  assert.deepEqual(look(heart), ["false", 4]);
  await heart.click();
  assert.deepEqual(look(heart), ["true", 5]);
  assert.ok(loadPressed().has("a"));
  await heart.click();
  assert.deepEqual(look(heart), ["false", 4]);
  assert.ok(!loadPressed().has("a"));
  assert.deepEqual(changes, [1, -1]);
});

test("하트가 생기기 전에 쓴 글은 0개로 보이고 누를 수 있다", async () => {
  const heart = createHeart("old", undefined, async () => {});
  assert.deepEqual(look(heart), ["false", 0]);
  await heart.click();
  assert.deepEqual(look(heart), ["true", 1]);
});

test("다시 열어도 누른 하트가 그대로다", () => {
  savePressed("a", true);
  assert.deepEqual(look(createHeart("a", 5)), ["true", 5]);
  assert.deepEqual(look(createHeart("b", 2)), ["false", 2]);
});

test("저장에 실패하면 원래대로 돌아가고 안내가 나온다", async (t) => {
  t.mock.method(console, "error", () => {});
  let online = false;
  const heart = createHeart("a", 4, async () => { if (!online) throw new Error("offline"); });
  await heart.click();
  assert.deepEqual(look(heart), ["false", 4]);
  assert.ok(!loadPressed().has("a"));
  assert.match(notices[0].textContent, /저장하지 못했어요/);
  online = true;
  await heart.click();
  assert.deepEqual(look(heart), ["true", 5]);
  assert.equal(notices.length, 0);
});

test("저장하는 동안 여러 번 눌러도, 다른 탭에서 이미 눌렀어도 한 번만 센다", async () => {
  const changes = [];
  const save = async (change) => changes.push(change);
  const [heart, otherTab] = [createHeart("a", 0, save), createHeart("a", 0, save)];
  await Promise.all([heart.click(), heart.click(), heart.click()]);
  await otherTab.click();
  assert.deepEqual(look(heart), ["true", 1]);
  assert.deepEqual(look(otherTab), ["true", 1]);
  assert.deepEqual(changes, [1]);
});

test("브라우저 저장소가 막히거나 망가져도 하트가 보인다", () => {
  globalThis.localStorage = { getItem: () => "{망가짐" };
  assert.equal(loadPressed().size, 0);
  globalThis.localStorage = { getItem() { throw new Error("막힘"); } };
  assert.deepEqual(look(createHeart("a", 3)), ["false", 3]);
});

test("하트 그림은 테두리와 칠한 선이 따로 있다", () => {
  const heart = html.match(/<template id="heart">([\s\S]*?)<\/template>/)[1];
  assert.match(heart, /<button type="button" class="heart">/);
  assert.equal(heart.match(/<path /g).length, 2);
  assert.match(heart, /<path class="heart-fill"/);
});

test("보안 규칙은 하트 수를 1씩 바꾸는 것만 허용하고, 글 지우기와 하트를 미리 넣은 글은 막는다", () => {
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['hearts'\]\)/);
  assert.match(rules, /after\.hearts is int && after\.hearts >= 0/);
  assert.match(rules, /allow create: if !\('hearts' in request\.resource\.data\)/);
  assert.match(rules, /allow update: if isHeart\(resource\.data, request\.resource\.data\);/);
  assert.match(rules, /allow delete: if false;/);
});
