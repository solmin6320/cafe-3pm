// public/js/bad-words.js의 목록으로 firestore.rules를 만든다. 실행: npm run rules
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { BAD, BAD_UNLESS_SAFE, SAFE, SYMBOLS } from "../public/js/bad-words.js";

const quote = (pattern) => `'${pattern.replaceAll("\n", "\\n")}'`;
// 규칙의 matches는 글 전체와 맞아야 하므로 앞뒤에 아무 글자나 올 수 있게 한다
const anywhere = (pattern) => quote(`(?s).*(?:${pattern}).*`);

// 규칙의 정규식 하나는 4096자, 괄호 묶음 100개까지 쓸 수 있어서 여러 개로 나눈다
const fits = (pattern) => pattern.length <= 4000 && pattern.split("(").length - 1 <= 95;
function noneOf(name, patterns) {
  const chunks = [[]];
  for (const pattern of patterns) {
    if (chunks.at(-1).length && !fits([...chunks.at(-1), pattern].join("|"))) chunks.push([]);
    chunks.at(-1).push(pattern);
  }
  return chunks.map((chunk) => `!${name}.matches(${anywhere(chunk.join("|"))})`).join("\n        && ");
}

export const rules = `rules_version = '2';
// 이 파일은 직접 고치지 않는다. 욕설 목록은 public/js/bad-words.js, 나머지는 scripts/build-rules.mjs를 고치고 npm run rules
service cloud.firestore {
  match /databases/{database}/documents {
    // 비속어와 욕설이 없는 글인지 (public/js/bad-words.js의 hasBadWord와 같은 검사)
    function isDecent(text) {
      let plain = text.lower().replace(${quote(SYMBOLS)}, '');
      let rest = plain.replace(${quote(SAFE)}, '힣');
      return ${noneOf("plain", BAD)}
        && ${noneOf("rest", BAD_UNLESS_SAFE)};
    }

    // 하트 수만 1 늘리거나 줄이는지. 하트가 생기기 전에 쓴 글은 0개로 본다
    function isHeart(before, after) {
      return after.diff(before).affectedKeys().hasOnly(['hearts'])
        && after.hearts is int && after.hearts >= 0
        && (after.hearts == before.get('hearts', 0) + 1 || after.hearts == before.get('hearts', 0) - 1);
    }

    // 손님 한마디
    match /reviews/{review} {
      allow read: if true;
      allow create: if !('hearts' in request.resource.data)
        && isDecent(request.resource.data.name) && isDecent(request.resource.data.message);
      allow update: if isHeart(resource.data, request.resource.data);
      allow delete: if false;
    }
  }
}
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(resolve(import.meta.dirname, "../firestore.rules"), rules);
  console.log("✅ firestore.rules를 만들었습니다. Firebase 콘솔에 게시해야 적용됩니다.");
}
