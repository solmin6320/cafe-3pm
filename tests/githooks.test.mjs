import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const hooks = resolve(import.meta.dirname, "../.githooks");
// 훅 안에서 테스트가 실행될 때 바깥 저장소의 GIT_* 설정이 섞이지 않게 한다
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));

function commitOn(branch) {
  const cwd = mkdtempSync(join(tmpdir(), "hooks-"));
  try {
    execFileSync("git", ["init", "-q", "-b", branch], { cwd, env });
    return spawnSync("git", ["-c", `core.hooksPath=${hooks}`, "-c", "user.name=t", "-c", "user.email=t@example.com",
      "commit", "-q", "--allow-empty", "-m", "test"], { cwd, env }).status;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
// Windows는 셸 스크립트를 직접 실행하지 못하므로 Git에 포함된 sh로 실행한다
const push = (ref, sha = "a".repeat(40)) =>
  spawnSync("git", ["-c", "alias.run-sh=!sh", "run-sh", join(hooks, "pre-push")], { env, input: `refs/heads/x ${sha} ${ref} ${"0".repeat(40)}\n` }).status;

test("main 직접 커밋을 막는다", () => assert.equal(commitOn("main"), 1));
test("규칙에 맞는 브랜치의 커밋을 허용한다", () => assert.equal(commitOn("feat/5-menu"), 0));
test("이슈 번호가 없는 브랜치의 커밋을 막는다", () => assert.equal(commitOn("feat/menu"), 1));
test("main 직접 푸시를 막는다", () => assert.equal(push("refs/heads/main"), 1));
test("잘못된 브랜치 이름의 푸시를 막는다", () => assert.equal(push("refs/heads/menu"), 1));
test("원격 브랜치 삭제는 검사 없이 허용한다", () => assert.equal(push("refs/heads/old", "0".repeat(40)), 0));
