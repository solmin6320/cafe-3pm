// 손님 한마디의 글자 규칙과 날짜 표시
import { findBadWords } from "./bad-words.js";

export const LIMITS = { name: 10, message: 200 };

// 눈에 보이는 글자가 하나라도 있는지 (띄어쓰기나 보이지 않는 글자만 쓴 글을 막음)
const VISIBLE = /[^\s\p{C}\p{Default_Ignorable_Code_Point}\u2800]/u;

// 풀어진 한글은 모아 쓰고, 빈 줄이 길게 이어져 포스트잇이 늘어나지 않게 줄임
export const clean = (text) => text.normalize("NFC").trim().replace(/\s*\n\s*\n\s*/g, "\n\n");

// 등록할 수 없으면 고칠 칸과 안내를, 괜찮으면 null을 돌려준다
export function checkReview({ name, message }) {
  if (!VISIBLE.test(message)) return { field: "message", text: "한마디를 써 주세요." };
  if (message.length > LIMITS.message) return { field: "message", text: `한마디는 ${LIMITS.message}자까지 쓸 수 있어요.` };
  if (!VISIBLE.test(name)) return { field: "name", text: "이름을 써 주세요." };
  if (name.length > LIMITS.name) return { field: "name", text: `이름은 ${LIMITS.name}자까지 쓸 수 있어요.` };
  const [inMessage, inName] = [message, name].map((text) => findBadWords(text).map((word) => `"${word}"`).join(", "));
  if (inMessage) return { field: "message", text: `한마디에 쓸 수 없는 말이 있어요: ${inMessage}. 고쳐서 다시 붙여 주세요.` };
  if (inName) return { field: "name", text: `이름에 쓸 수 없는 말이 있어요: ${inName}. 다른 이름을 써 주세요.` };
  return null;
}

// 손님 기기의 시간대와 관계없이 한국 날짜로 보여 준다
const korea = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });
export function formatDate(date, now = new Date()) {
  const [written, today] = [date, now].map((d) => korea.format(d).split("-").map(Number));
  if (written.join() === today.join()) return "오늘";
  const [year, month, day] = written;
  return `${year === today[0] ? "" : `${year}년 `}${month}월 ${day}일`;
}
