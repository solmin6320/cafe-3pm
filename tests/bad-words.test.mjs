import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { BAD, BAD_UNLESS_SAFE, findBadWords, hasBadWord, SAFE, SYMBOLS } from "../public/js/bad-words.js";
import { checkReview, clean } from "../public/js/review-text.js";
import { rules } from "../scripts/build-rules.mjs";

const missed = (texts) => texts.filter((text) => !hasBadWord(text));
const wrong = (texts) => texts.filter(hasBadWord);

test("비속어와 욕설을 막는다", () => {
  assert.deepEqual(missed(["시발", "맛없다시발", "시발 음식 왜이래", "개새끼", "개 새끼", "이 새끼 뭐야", "병신", "지랄하네", "존나 맛없어", "졸라 맛없어",
    "미친놈", "니애미", "느금마", "또라이네", "염병하네", "창녀", "진짜 개같다", "FUCK", "ㅗㅗ"]), []);
});

test("숫자, 자음, 영어를 섞어 바꿔 쓴 욕설을 막는다", () => {
  assert.deepEqual(missed(["ㅅ1발", "시1발", "시ㅋ발", "ㅅㅣㅂㅏㄹ", "ㅆㅣ발", "ㅅㅂ", "ㅋㅋㅅㅂ", "씨8", "개1새끼", "개ㅅㄲ", "ㄱㅐㅅㅐㄲl", "병1신", "ㅂㅅ",
    "ㅈㄹ", "ㅈㄴ", "ㅈ같다", "tlqkf", "c발"]), []);
});

test("기호를 끼운 욕설과 한 글자씩 띄운 욕설을 막는다", () => {
  assert.deepEqual(missed(["시*발", "시.발", "시!!!!!!!!!!발", "시❤️발", "개~새~끼", "f*ck", "시 발", "아 시 발 진짜", "개 새 끼", "병\n신", "시. 발", "ㅅ ㅂ"]), []);
});

test("욕설과 글자가 겹치는 평범한 글은 막지 않는다", () => {
  assert.deepEqual(wrong(["다시 발견했어요", "다시발견", "역시 발이 편해요", "시발점", "3시 발표 끝나고", "역시벌써 겨울", "혹시 벌레 있나요", "날씨바람이 좋아요",
    "날씨불안했는데", "날씨8도", "이발소 옆", "펄추가", "새끼 고양이 귀여워요", "이 새끼 고양이 이름이 뭐예요", "모카 새끼 때 사진", "새끼들 너무 귀여워요", "새끼손가락 약속", "모카는 새끼가 있나요?", "새끼들 몇 마리예요?", "고양이가 새끼를 낳았어요", "남편 졸라 왔어요",
    "가족같은 분위기", "무지개같은 케이크", "5개년 계획", "오후장사 하시나요", "이불알아보는 중", "엄마 졸라서 왔어요", "씹히는 맛", "자지 않고 공부했어요", "가보지 못한 카페",
    "전염병 조심", "건강간식 추천", "왼쪽발이 하얀 모카", "또아이스아메리카노", "동창녀석들이랑", "질병신고", "슈퍼큐트해요", "Fukuoka에서 왔어요", "ㄱㅅㄱㅅㅋㅋㅂㅇ", "ㅅㄱㅂㅂ",
    "좋아요ㅗㅗㅗ", "미친 맛이에요", "존맛탱", "개맛있어요", "2018년부터 단골"]), []);
});

test("칭찬과 평범한 말은 어떻게 써도 막지 않는다", () => {
  assert.deepEqual(wrong(["참 예쁘네요", "모카와 라떼가 귀여워요", "정 말", "정 말 예 뻐 요", "역 시 발 견 했 어 요", "역 시 빨 리 나 와 요", "전 염 병 조 심",
    "접시이발견했어요", "귀엽죠ㄷㄷ", "맛있죠ㅠㅠ", "최고ㅇㅈ", "또 올게요ㅎㅎ"]), []);
});

test("야한 글을 막는다", () => {
  assert.deepEqual(missed(["섹스", "섹1스", "섹*스", "SEX", "야동 봤어", "야 동", "야한 사진 보여줘", "조건만남 하실분", "포르노", "porn",
    "누드김밥", "분야동향", "유니섹스 티셔츠", "섹시한 고양이", "고양이 엉덩이 만져도 되나요?", "모카 가슴 털이 하얘요"]), []);
});

test("야한 말과 글자가 겹치는 평범한 글은 막지 않는다", () => {
  assert.deepEqual(wrong(["분야 동향", "야 동생 왔어", "야동생아 여기 와봐", "카누드립커피", "Essex", "pussy cat", "조건만남았어요", "나체크카드 놓고왔어요",
    "가슴이 따뜻해지는 카페", "엉덩이가 귀여운 라떼", "가보지만", "불알친구랑 왔어요", "엿먹어봤어요", "까만 깜둥이 고양이"]), []);
});

test("이름과 글을 모두 검사하고, 풀어진 한글도 막는다", () => {
  const field = (name, message) => checkReview({ name: clean(name), message: clean(message) })?.field ?? null;
  assert.equal(field("민지", "라떼가 맛있어요"), null);
  assert.equal(field("민지", "ㅅ1발"), "message");
  assert.equal(field("ㅅ1발", "라떼가 맛있어요"), "name");
  assert.equal(field("민지", "시발".normalize("NFD")), "message");
  assert.equal(field("민지", "라떼가 맛있어요".normalize("NFD")), null);
  assert.ok(hasBadWord("시발".normalize("NFD"))); // 화면을 거치지 않아 모아 쓰지 않은 글
});

test("어떤 말이 막혔는지 알려 준다", () => {
  const cases = {
    "시발": ["시발"], "커피가 ㅅ1발 맛없어요": ["ㅅ1발"], "아 시 발 진짜": ["시 발"], "시*발!!": ["시*발"], "ㅋㅋㅅㅂ": ["ㅅㅂ"], "전염병 조심 시발 다시 발견": ["시발"],
    "분야동향": ["야동"], "누드김밥 먹고 왔어요": ["누드"], "존나 맛없다 이 새끼야": ["존나", "새끼야"], "시발 시발": ["시발"], "참 예쁘네요": [],
  };
  for (const [text, words] of Object.entries(cases)) assert.deepEqual(findBadWords(text), words, text);
  assert.match(checkReview({ name: "민지", message: "아 시발" }).text, /"시발"/);
  assert.match(checkReview({ name: "ㅂㅅ", message: "좋아요" }).text, /"ㅂㅅ"/);
});

test("보안 규칙이 화면과 같은 목록으로 만들어져 있다 (npm run rules)", () => {
  const saved = readFileSync(resolve(import.meta.dirname, "../firestore.rules"), "utf8").replaceAll("\r\n", "\n");
  assert.equal(saved, rules);
  assert.ok(Buffer.byteLength(rules) < 200 * 1024); // Firebase 제한은 256KB
  for (const [, pattern] of rules.matchAll(/'([^'\n]*)'/g)) {
    assert.ok(pattern.length <= 4096 && pattern.split("(").length - 1 <= 100); // 정규식 하나의 제한: 4096자, 괄호 100개
  }
});

test("정규식에 보안 규칙(RE2)이 모르는 문법이 없다", () => {
  for (const pattern of [...BAD, ...BAD_UNLESS_SAFE, SAFE, SYMBOLS]) assert.doesNotMatch(pattern, /\(\?[^:]|\\|'/);
});
