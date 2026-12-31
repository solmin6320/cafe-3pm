import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
const workflow = read(".github/workflows/ci.yml");
const deploy = workflow.slice(workflow.indexOf("\n  deploy:\n"));

test("검사를 통과한 뒤에만 배포한다", () => {
  assert.match(deploy, /^ {4}needs: check$/m);
  assert.doesNotMatch(deploy, /always\(\)|cancelled\(\)|failure\(\)|continue-on-error/);
});

test("PR에서는 배포하지 않고 main에 병합될 때만 배포한다", () => {
  assert.match(workflow, /^ {2}push:\n {4}branches: \[main\]$/m);
  assert.match(deploy, /^ {4}if: \$\{\{ github\.event_name == 'push' \}\}$/m);
});

test("화면이 연결하는 프로젝트의 공개 주소에 배포한다", () => {
  assert.equal(deploy.match(/projectId: (\S+)/)[1], JSON.parse(read(".firebaserc")).projects.default);
  assert.match(deploy, /^ {10}channelId: live$/m);
});

test("배포 키는 GitHub Secrets에서만 읽고 배포 단계에만 넘긴다", () => {
  assert.match(deploy, /firebaseServiceAccount: \$\{\{ secrets\.FIREBASE_SERVICE_ACCOUNT_CAFE_OHU_SESI \}\}/);
  assert.equal(workflow.match(/secrets\./g).length, 1);
});

test("배포 키를 받는 외부 코드는 커밋 번호로 고정한다", () =>
  assert.match(deploy, /uses: FirebaseExtended\/action-hosting-deploy@[0-9a-f]{40}$/m));
