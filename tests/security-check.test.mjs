import assert from "node:assert/strict";
import { test } from "node:test";
import { scan } from "../scripts/security-check.mjs";

test("화면 코드의 innerHTML 대입을 찾고 줄 번호를 알려 준다", () => {
  const [hit] = scan("public/app.js", "const a = 1;\nel.innerHTML = text;");
  assert.equal(hit.line, 2);
  assert.equal(scan("public/app.js", "el.textContent = text;").length, 0);
});

test("테스트 모드와 누구나 쓰기 가능한 규칙을 찾는다", () => {
  assert.equal(scan("firestore.rules", "allow read, write: if true;").length, 1);
  assert.equal(scan("firestore.rules", "allow read, write: if request.time < timestamp.date(2027, 1, 1);").length, 1);
});

test("노션 F-4 예시 규칙은 통과한다", () => {
  const rules = "allow read: if true;\nallow create: if request.resource.data.name.size() <= 10;\nallow update, delete: if false;";
  assert.equal(scan("firestore.rules", rules).length, 0);
});

test("비밀 키와 .env 파일을 찾는다", () => {
  assert.equal(scan("key.json", '{"private_key": "x"}').length, 1);
  assert.equal(scan(".env.local", "").length, 1);
});
