// 임시 검증용. CI에서만 실패한다
import assert from "node:assert/strict";
import { test } from "node:test";
test("CI 필수 조건 확인용 실패", () => assert.ok(!process.env.CI));
