import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { checkReview, clean, formatDate } from "../public/js/review-text.js";

const root = resolve(import.meta.dirname, "../public");
const html = readFileSync(join(root, "index.html"), "utf8");
const code = readFileSync(join(root, "js/reviews.js"), "utf8");
const problem = (name, message) => checkReview({ name: clean(name), message: clean(message) })?.field ?? null;

test("이름 1~10자, 글 1~200자만 등록할 수 있다", () => {
  assert.equal(problem("가", "나"), null);
  assert.equal(problem("가".repeat(10), "나".repeat(200)), null);
  assert.equal(problem("가".repeat(11), "나"), "name");
  assert.equal(problem("가", "나".repeat(201)), "message");
});

test("빈 글과 보이지 않는 글자만 쓴 글은 등록되지 않는다", () => {
  for (const blank of ["", "   ", "\n\n", "\u3000", "\u200b", "\u3164", "\u2800"]) {
    assert.equal(problem("민지", blank), "message", JSON.stringify(blank));
    assert.equal(problem(blank, "맛있어요"), "name", JSON.stringify(blank));
  }
});

test("이모지와 태그는 쓴 그대로 등록된다", () => {
  assert.equal(problem("🐱", "☕"), null);
  assert.equal(clean(" <b>굵게</b> "), "<b>굵게</b>");
});

test("길게 이어진 빈 줄은 한 줄로 줄인다", () =>
  assert.equal(clean("첫 줄\n둘째 줄\n \n\n\n셋째 줄\n"), "첫 줄\n둘째 줄\n\n셋째 줄"));

test("날짜는 한국 시간으로 보여 준다", () => {
  const now = new Date("2027-01-01T12:00:00+09:00");
  assert.equal(formatDate(new Date("2027-01-01T00:00:00+09:00"), now), "오늘");
  assert.equal(formatDate(new Date("2026-12-31T23:59:00+09:00"), now), "2026년 12월 31일");
  assert.equal(formatDate(new Date("2027-01-01T12:00:00+09:00"), new Date("2027-03-02T12:00:00+09:00")), "1월 1일");
});

test("최신순으로 6개씩 읽고 작성 시각은 서버 시각을 쓴다", () => {
  assert.match(code, /const PAGE = 6;/);
  assert.match(code, /orderBy\("createdAt", "desc"\)/);
  assert.match(code, /createdAt: serverTimestamp\(\)/);
});

test("코드가 찾는 칸이 모두 화면에 있다", () => {
  const ids = [...code.matchAll(/querySelector\("#([\w-]+)"\)/g)].map((m) => m[1]);
  assert.ok(ids.length >= 7);
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), id);
});
