import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const code = read("public/js/firebase.js");

test("Hosting은 public 폴더만 올린다", () => {
  const { hosting } = JSON.parse(read("firebase.json"));
  assert.equal(hosting.public, "public");
  assert.ok(existsSync(join(root, hosting.public, "index.html")));
});

test("화면이 연결하는 프로젝트와 배포하는 프로젝트가 같다", () => {
  const { projects } = JSON.parse(read(".firebaserc"));
  assert.equal(code.match(/projectId: "([^"]+)"/)[1], projects.default);
});

test("Firebase SDK는 모두 같은 버전을 쓴다", () => {
  const all = readdirSync(join(root, "public/js")).map((file) => read(`public/js/${file}`)).join("\n");
  const versions = [...all.matchAll(/firebasejs\/([\d.]+)\//g)].map((m) => m[1]);
  assert.ok(versions.length >= 2);
  assert.equal(new Set(versions).size, 1);
});

test("화면의 시작 파일이 Firebase를 연결한다", () =>
  assert.match(read("public/js/app.js"), /^import "\.\/firebase\.js";$/m));
