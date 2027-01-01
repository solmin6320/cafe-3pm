import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "../public");
const html = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "css/style.css"), "utf8");
const color = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];

// WCAG 명암비
function contrast(a, b) {
  const [hi, lo] = [a, b].map((hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  }).sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("핸드폰 너비에 맞추는 viewport 설정이 있다", () =>
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/));

test("페이지가 쓰는 CSS와 JS 파일이 있다", () => {
  const files = [...html.matchAll(/(?:href|src)="((?!https?:|#)[^"]+)"/g)].map((m) => m[1]);
  files.push(...[...css.matchAll(/url\("\.\.\/([^"]+)"\)/g)].map((m) => m[1]));
  assert.ok(files.length >= 2);
  for (const file of files) assert.ok(existsSync(join(root, file)), file);
});

test("첫 화면 제목 위에 로고가 있고 탭 아이콘이 있다", () => {
  assert.match(html, /<img class="logo" src="images\/logo\.svg"[^>]* alt="[^"]+">\s*<\/div>\s*<h1>/);
  assert.match(html, /<link rel="icon" href="images\/icon\.png"/);
  assert.match(html, /<link rel="apple-touch-icon" href="images\/icon\.png">/);
});

test("네비게이션 바의 링크가 모두 있는 칸으로 간다", () => {
  const links = [...html.match(/<nav[\s\S]*?<\/nav>/)[0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links, ["about", "menu", "cats", "reviews"]);
  for (const id of links) assert.match(html, new RegExp(`<section id="${id}"`));
});

test("메뉴 6개의 이름, 가격, 겨울 한정 표시가 의뢰서와 같다", () => {
  const items = [...html.match(/<ul class="menu-wall">[\s\S]*?<\/ul>/)[0].matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map(([, li]) => [...li.matchAll(/<(?:h3|p)[^>]*>([^<]+)</g)].map((m) => m[1]).join(" "));
  assert.deepEqual(items, [
    "아메리카노 2,500원", "카페라떼 3,000원", "딸기라떼 4,000원 겨울 한정",
    "아이스티 2,500원", "크로플 3,500원", "오늘의 쿠키 2,000원",
  ]);
});

test("본문 글자는 18px 이상, 가장 작은 글자도 16px 이상이다", () => {
  const rem = (name) => Number(css.match(new RegExp(`--${name}: ([\\d.]+)rem`))[1]);
  assert.ok(rem("text-body") * 16 >= 18);
  assert.ok(rem("text-small") * 16 >= 16);
});

test("글자와 바탕의 명암비가 4.5 이상이다", () => {
  for (const [text, back] of [["brown", "cream"], ["brown", "sun"], ["brown", "sky-top"], ["brown", "sky-mid"], ["brown", "sky-low"], ["brown", "honey"], ["brown-soft", "cream"], ["brown-soft", "sun"], ["cream", "hole"], ["cream", "berry"], ["brown", "note"], ["brown-soft", "note"], ["berry", "note"], ["brown", "note-yellow"], ["brown", "note-pink"], ["brown", "note-green"]])
    assert.ok(contrast(color(text), color(back)) >= 4.5, `${text} / ${back}`);
});
