// 손님 한마디: 포스트잇을 벽에 붙이고 최신순으로 보여 준다
import { addDoc, collection, doc, getDocs, increment, limit, orderBy, query, serverTimestamp, startAfter, updateDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js";
import { db } from "./firebase.js";
import { createHeart } from "./hearts.js";
import { checkReview, clean, formatDate, LIMITS } from "./review-text.js";

const PAGE = 6; // 한 번에 보여 주는 글 수 (컴퓨터에서 3장씩 두 줄)
const PEEK = 3; // 더보기 뒤로 비치는 다음 글 수 (핸드폰에서는 CSS로 1장만)
const reviews = collection(db, "reviews");

const form = document.querySelector("#review-form");
const fields = { message: form.querySelector("#review-message"), name: form.querySelector("#review-name") };
const count = form.querySelector("#review-count");
const formStatus = form.querySelector("#review-status");
const submit = form.querySelector("button");
const list = document.querySelector("#review-list");
const listStatus = document.querySelector("#review-list-status");
const peek = document.querySelector("#review-peek");
const more = document.querySelector("#review-more");

const shown = new Set(); // 벽에 붙은 글의 id
let last; // 마지막으로 읽은 글. 더보기는 이 다음부터 읽는다
let top = 0;
let bottom = 0;

// 손님이 쓴 글은 textContent로만 넣는다 (태그를 써도 글자 그대로 보임)
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function createNote(id, { name, message, hearts }, date, order) {
  const note = element("li", "note", "");
  // 새 글이 위에 붙어도 이미 붙은 포스트잇의 색과 자리가 바뀌지 않게 순서를 기억한다
  note.dataset.tone = ((order % 3) + 3) % 3;
  note.dataset.side = Math.abs(order % 2);
  note.tabIndex = -1;
  const by = element("p", "note-by", "");
  by.append(element("b", "", name), element("span", "", date ? formatDate(date) : ""));
  const foot = element("div", "note-foot", "");
  foot.append(by, createHeart(id, hearts, (change) => updateDoc(doc(reviews, id), { hearts: increment(change) })));
  note.append(element("p", "note-message", message), foot);
  return note;
}

async function load() {
  more.disabled = true;
  if (shown.size) more.textContent = "불러오는 중…";
  else listStatus.textContent = "글을 불러오는 중이에요…";
  try {
    // 비칠 글까지 더 읽어서 남은 글이 있는지도 확인한다
    const after = last ? [startAfter(last)] : [];
    const { docs } = await getDocs(query(reviews, orderBy("createdAt", "desc"), ...after, limit(PAGE + PEEK)));
    const page = docs.slice(0, PAGE);
    const notes = page.filter((review) => !shown.has(review.id)).map((review) => {
      shown.add(review.id);
      return createNote(review.id, review.data(), review.data().createdAt?.toDate?.(), bottom++);
    });
    list.append(...notes);
    const next = docs.slice(PAGE);
    peek.replaceChildren(...next.map((review, i) => createNote(review.id, review.data(), review.data().createdAt?.toDate?.(), bottom + i)));
    last = page.at(-1) ?? last;
    more.hidden = !next.length;
    more.textContent = "더보기";
    listStatus.textContent = shown.size ? "" : "아직 붙은 글이 없어요. 첫 한마디를 남겨 주세요.";
    return notes;
  } catch (error) {
    console.error(error);
    more.hidden = false;
    more.textContent = "다시 불러오기";
    listStatus.textContent = "글을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.";
    return [];
  } finally {
    more.disabled = false;
  }
}

function showCount() {
  const length = clean(fields.message.value).length;
  count.textContent = `${length} / ${LIMITS.message}자`;
  count.classList.toggle("is-error", length > LIMITS.message);
}

function showFormStatus(text, isError = false) {
  formStatus.textContent = text;
  formStatus.classList.toggle("is-error", isError);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const review = { name: clean(fields.name.value), message: clean(fields.message.value) };
  const problem = checkReview(review);
  for (const [key, field] of Object.entries(fields)) field.setAttribute("aria-invalid", problem?.field === key);
  if (problem) {
    showFormStatus(problem.text, true);
    fields[problem.field].focus();
    return;
  }

  submit.disabled = true;
  showFormStatus("붙이는 중이에요…");
  try {
    const { id } = await addDoc(reviews, { ...review, createdAt: serverTimestamp() });
    if (!shown.has(id)) {
      shown.add(id);
      list.prepend(createNote(id, review, new Date(), --top));
    }
    if (more.hidden) listStatus.textContent = "";
    form.reset();
    showCount();
    showFormStatus("벽에 붙였어요. 고마워요!");
  } catch (error) {
    console.error(error);
    const refused = error.code === "permission-denied"; // 보안 규칙이 막은 글
    showFormStatus(refused ? "이 글은 붙일 수 없어요. 쓴 말을 고쳐 주세요." : "붙이지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.", true);
  } finally {
    submit.disabled = false;
  }
});

fields.message.addEventListener("input", showCount);

more.addEventListener("click", async () => {
  const [first] = await load();
  first?.focus({ preventScroll: true }); // 키보드로 이어서 읽을 수 있게
});

showCount();
submit.disabled = false; // 준비되기 전에 눌러 글이 사라지지 않게 HTML에서는 꺼 둔다
load();
