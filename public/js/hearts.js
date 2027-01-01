// 손님 한마디의 하트: 누구나 누를 수 있고, 누른 글은 이 브라우저에 기억한다
const KEY = "hearts"; // 이 브라우저에서 하트를 누른 글의 id 목록

// 글마다 다르지만 같은 글은 언제나 같은 각도 (더보기로 다시 그려도 돌아가지 않음)
export function heartAngle(id) {
  let hash = 0;
  for (const letter of id) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return (hash % 121) - 60;
}

export function loadPressed() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY)) ?? []);
  } catch {
    return new Set();
  }
}

export function savePressed(id, on) {
  const ids = loadPressed();
  if (on) ids.add(id);
  else ids.delete(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch (error) {
    console.error(error); // 저장을 막은 브라우저에서도 하트는 눌린다
  }
}

// save(1 또는 -1)은 데이터베이스의 하트 수를 바꾼다
export function createHeart(id, hearts = 0, save) {
  const button = document.querySelector("#heart").content.firstElementChild.cloneNode(true);
  button.querySelector("svg").style.rotate = `${heartAngle(id)}deg`;
  let on = loadPressed().has(id);
  let total = hearts;
  let saving = false;
  let problem;

  function show() {
    button.setAttribute("aria-pressed", on);
    button.setAttribute("aria-label", `하트 ${total}개`);
    button.querySelector("span").textContent = total;
  }
  function toggle() {
    on = !on;
    total += on ? 1 : -1;
    show();
  }

  button.addEventListener("click", async () => {
    if (saving) return;
    problem?.remove();
    toggle();
    if (loadPressed().has(id) === on) return; // 다른 탭에서 이미 누른 하트
    saving = true;
    try {
      await save(on ? 1 : -1);
      savePressed(id, on);
    } catch (error) {
      console.error(error);
      toggle();
      problem = document.createElement("p");
      problem.className = "note-problem";
      problem.role = "alert";
      problem.textContent = "하트를 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.";
      button.closest(".note").append(problem);
    } finally {
      saving = false;
    }
  });

  show();
  return button;
}
