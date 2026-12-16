// 노션 납품 규칙을 기준으로 한 보안 검사. 문제가 있으면 종료 코드 1.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const RULES = [
  {
    applies: (f) => /^public\/.*\.(html|m?js)$/.test(f),
    pattern: /\.(innerHTML|outerHTML)\s*\+?=(?!=)|\.insertAdjacentHTML\s*\(|\bdocument\.write(ln)?\s*\(/,
    message: "HTML을 직접 넣는 코드입니다. textContent를 사용하세요.",
  },
  {
    applies: (f) => f.endsWith(".rules"),
    pattern: /allow\s+[^:;]*\b(write|update|delete)\b[^:;]*:\s*if\s+true\b|allow\s+[^:;]*:\s*if\s+request\.time\s*</,
    message: "누구나 고치거나 지울 수 있는 규칙, 또는 테스트 모드 규칙입니다.",
  },
  {
    applies: () => true,
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----|"private_key"\s*:|\bgh[pousr]_[A-Za-z0-9]{36}/,
    message: "비밀 키로 보이는 값입니다.",
  },
];

// Firebase 웹 apiKey는 비밀번호가 아니므로 검사하지 않는다 (노션 F-1).
export function scan(file, text) {
  const found = [];
  if (/(^|\/)\.env(\.|$)/.test(file)) found.push({ file, line: 1, message: ".env 파일은 커밋하면 안 됩니다." });
  for (const { applies, pattern, message } of RULES) {
    if (!applies(file)) continue;
    for (const m of text.matchAll(new RegExp(pattern, "g"))) {
      found.push({ file, line: text.slice(0, m.index).split("\n").length, message });
    }
  }
  return found;
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((f) => f && existsSync(f) && !f.startsWith("tests/"));
  const found = files.flatMap((f) => scan(f, readFileSync(f, "utf8")));
  for (const { file, line, message } of found) console.error(`❌ ${file}:${line} ${message}`);
  if (found.length) process.exit(1);
  console.log(`✅ 보안 검사 통과 (${files.length}개 파일)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
