// 비속어, 욕설, 야한 말 목록. 평범한 글에도 쓰는 말은 넣지 않는다. 화면과 Firestore 보안 규칙이 같은 목록을 쓴다.
// 고친 뒤에는 `npm run rules`로 firestore.rules를 다시 만들고 Firebase 콘솔에 게시한다.
//
// 쓰는 법: 글자를 띄어 쓰고, 한 자리에 올 수 있는 글자를 붙여 쓴다. "시씨 발팔"은 시발, 시팔, 씨발, 씨팔
// 숫자나 자음을 섞은 것(시1발, ㅅㅣㅂㅏㄹ)과 한 글자씩 띄운 것(시 발)은 자동으로 함께 막는다

// 어디에 있어도 막는 말
const ALWAYS = `
개 새세쌔쎄쉐섀색 끼키꺄 / 개 쉑 / 쌔색 끼 / 새 꺄 / 씨 발 놈년넘럼롬 / 시씨쉬 부 랄럴 / 시씨 방 새세 / 씨쓰 바 알 / 쓰 발벌팔
븅빙뷩벵 신싄딱 / 병 싄딱 / 좆좃 / 존죤줜 나내 / 조 낸 / 좁좃 밥 / 조 까 라세튼 / 미 친췬 놈년넘 / 미 친췬 새쌔쉐 끼키
똘 라아 이 / 썅 / 쌍 놈년넘 / 잡 놈년 / 썩망 을할 놈년 / 육 시 랄 / 우 라 질 / 옘 병 / 니 미기 럴 / 니 미 씨 / 느 금 마 / 느 개 비 / 엠앰엄 창
애에 미비 없 / 호후 로레 새자 끼식 / 걸 레 년 / 창 년놈 / 화 냥 년 / 갈 보 년 / 씹 년놈넘창팔덕쌔탱 / 씹십 새세쌔 끼키야
이저그 년 아들 / 년연 놈 / 아 가 리 / 돌닭 대 가 리 / 뒈 져지질 / 뒤디 져 라 / 뒤디 질 래 / 뻐뻑 큐 / 뻑 유 / 1 8 놈넘
빠 구 리굴 / 붕 알 / 젖 통탱 / 봊
씹 보자 지 / 보 지 털물빨년 / 자 지 털빨
쪽 바 리 / 조 센 징 / 짱 깨 / 짱 개 새놈들집 / 한 남 충 / 김 치 녀 / 된 장 녀 / 맘 충 / 급 식 충 / 틀 딱 / 일 베 충
ㅅㅆ 발빨팔벌 / ㅅㅆ 8 / 씨 ㅂ / 시 ㅂ ㄹㅏ / ㅂ 신 / 병 ㅅ / ㅈ 같까밥만나랄됐되망 / ㄱ개 ㅅ ㄲ / ㄱ 새 끼 / 새 ㄲ
ㅅㅆ ㅂㅃ / ㅂㅃ ㅅㅆ / ㅄ / ㅈ ㄹ / ㅈ ㄴ / ㅅ ㄲ / ㅗ ㅗ / 凸`;

// 낱말이 시작하는 자리에서만 막는 말 ("가족같은", "무지개같은", "오후장사"는 괜찮음)
const AT_START = `
개 놈년 / 개 같 / 개 자 식 / 개 소 리 / 개 쓰 레 기 / 개 잡 놈년것 / 개 걸 레 / 족젓젖줫 같까 / 등 신 아같새놈들 / 닥 쳐 라 / 엿 먹 어 라
니네 애에 미비 / 불부 랄 / 후 장 / 보 빨 / 꼴 려리`;

// 아래 평범한 말을 먼저 뺀 뒤에 막는 말
const UNLESS_FINE = `
시씨쉬쒸슈싀씌 발팔벌펄 / 시씨 빨 / 씨 뻘불8 / 시씨 이 발팔벌 / 씨 바 / 새 끼키 야 / 새 끼키 들 아 / 졸 라
병 신 / 지쥐즤찌 랄 / 또 라아 이 / 염 병 / 창 녀 / 빠퍼 큐 / 쪽 발 이 / 찐 따 / 니개왕큰 보 지 / 니 자 지
섹쎅 스쓰수 / 야 동`;

// 야한 말. 낱말이 시작하는 자리에서만, 평범한 말을 뺀 뒤에 막는다
const SEXUAL = `
섹쎅 시 / 섹 파 / 섹 드 립 / 누 드 / 야 설 / 야 짤 / 야 겜 / 포 르 노 / 음 란 / 음 탕 / 자 위 행하해질중 / 페 니 스 / 클크 리 토 리 스 / 오 르 가 즘슴
성 관 계 / 성 행 위 / 성 매 매 / 매 춘 / 조 건 만 남 / 원 나 잇 / 쓰 리 썸 / 사 까 시 / 펠 라 치 오 / 대 딸 / 질 싸 / 노 브 라 / 노 팬 티 / 나 체 / 알 몸
발 기 했된돼됐 / 강 간 하해할`;
const SEXUAL_PHRASES = [
  "야한 ?(?:사진|영상|동영상|얘기|이야기|짓|놀이|농담|소설|만화)|[자보]지 ?(?:빨|털|만지|만져|핥|박)|가슴 ?(?:털|빨|만지|만져|만질|주물|보여)|엉덩이 ?(?:털|빨|만지|만져|만질|주물|보여|때려|때리)|딸딸이 ?[치쳐쳤]|ㅅㅅ ?하|av ?배우",
  "(?:uni)?sex(?:[^a-z]|$)|porn|hentai|blowjob|boobs|pussy|penis",
].join("|");

// 욕설이나 야한 말과 글자가 겹치는 평범한 말
const FINE = [
  "시발[점역]|시발 ?(?:택시|자동차)|시발(?:견|표|전|휘|달|생|송|매|행|급|간|령|음|효|목|길|걸음|바닥|자국|톱)|[다역혹]시 ?발(?:라|랐)",
  "시벌(?:써|레|어|었)|시팔(?:아|고|았|던|면|린|려|찌|뚝|순)|시빨(?:리|간|갛|개|아|대|래)|[시씨]이발(?:소|하|했|관|견)|슈발(?:리에|블랑)|펄 ?(?:추가|많|빼|맛)",
  "(?:날|솜|글|맵|불|말|마음|아저|아가)씨|씨발(?:표|휘|견)|씨바[쁘빠둑닥람로꿔뀌]|(?:[0-9]|한|두|세|네|섯|곱|덟|홉|열|몇) ?시[ \n]",
  "새끼 ?(?:고양이|냥|묘|강아지|동물|손|발가락|때|적|시절|사진|낳|를 ?낳)|새끼(?:곰|오리|토끼|돼지|펭귄|줄)|(?:고양이|냥이|강아지|동물|아기) ?새끼|새끼들?[이은도]? ?(?:너무|정말|진짜)? ?(?:귀|예쁘|예뻐|이쁘|이뻐|사랑)",
  "졸라(?:서|대|도|매|맸|볼|봤|달)|(?:엄마|아빠|언니|오빠|누나|형|친구|동생|[를을테]) ?졸라|(?:남편|아내|와이프|남친|여친|이모|삼촌|할머니|할아버지|선생님|쌤|딸|아들) ?졸라|에밀 ?졸라|졸라 ?(?:왔|온|오|같이|겨우|드디어|샀|갔|데려)",
  "질병신|[물꽃]병신상|이미지랄까|또[라아]이[브스]|또아이[들랑]|[전감]염병|창녀석|슈퍼큐|오빠큐|[한왼른앞뒤양안]쪽발이|찐따[뜻끈스]|언니[보자]지|(?:[0-9]|무지|번|날|두|세|네|몇|여러) ?개보지",
  "[역다혹잠] 시 [발빨]|시 발 [견표휘음]|시 빨 [리간갛]|[시씨] 이 발 [견소관]|[전감] 염 병", // 글 전체를 한 글자씩 띄운 것
  "야동[생네창료호화물안]|야설[치명]|나체[크험]|조건만남[았은아는]|pussy ?(?:cat|willow)",
].join("|");

// 영어와, 한글을 영어 자판으로 친 욕설. 죶졷은 풀어 쓴 모양이 "귀엽죠ㄷㄷ"과 겹쳐서 그대로만 막는다
const LATIN = "[죶졷]|fuck|fuk(?:[^u]|$)|fck|shit(?:[^a]|$)|bitch|asshole|ssibal|sibal|tlqkf|tlqk|qudtls|wlfkf|rotorl|whssk|c발(?:놈|년|아|[^가-힣]|$)";
// 화면에는 한글로 보이지만 검사를 피할 수 있는 다른 한글 부호 (보통 글은 clean이 일반 한글로 바꿔 둔다).
// 천지인 자판에서 잘못 눌린 점(\u119e, \u11a2)은 기호처럼 빼고 검사한다
const OTHER_HANGUL = "[\u1100-\u119d\u119f-\u11a1\u11a3-\u11ff\ua960-\ua97c\ud7b0-\ud7fb\uffa1-\uffdc]";

const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const TAILS = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const isSyllable = (char) => char >= "가" && char <= "힣";
const isJamo = (char) => char >= "ㄱ" && char <= "ㅣ";
const O_SOUNDS = `ㅗ${[...LEADS].flatMap((_, i) => [8, 12].map((vowel) => String.fromCharCode(0xac00 + (i * 21 + vowel) * 28))).join("")}`;
const any = (chars) => `[${[...new Set(chars)].join("")}]`;

// "좋아요ㅗㅗㅗ"처럼 끝소리를 늘인 것은 욕이 아니므로 앞이 ㅗ 소리면 넘어간다 (O_SOUNDS)
// 한 자리의 글자들을, 자음과 모음을 풀어 쓴 모양까지 찾는 식으로 바꾼다
function position(chars) {
  const syllables = [...chars].filter(isSyllable);
  const forms = [any(chars)];
  for (const closed of [false, true]) {
    const parts = syllables.map((char) => char.charCodeAt(0) - 0xac00).filter((code) => code % 28 > 0 === closed)
      .map((code) => ({ open: String.fromCharCode(0xac00 + code - (code % 28)), lead: LEADS[Math.floor(code / 588)], vowel: VOWELS[Math.floor(code / 28) % 21], tail: TAILS[code % 28] }));
    if (!parts.length) continue;
    const vowels = parts.map((part) => (part.vowel === "ㅣ" ? "ㅣ1li" : part.vowel)).join("");
    const tail = closed ? `[0-9]?${any(parts.map((part) => part.tail))}` : "";
    if (closed) forms.push(any(parts.map((part) => part.open)) + tail);
    forms.push(`${any(parts.map((part) => part.lead))}[0-9]?${any(vowels)}${tail}`);
  }
  return forms.length > 1 ? `(?:${forms.join("|")})` : forms[0];
}

// 낱말마다 정규식 하나씩
function toPatterns(list, atStart = false) {
  return list.trim().split(/\s*[/\n]\s*/).map((word) => {
    const places = word.split(" ");
    const jamo = places.map((chars) => isJamo(chars[0]));
    // 사이에 끼운 숫자, 영어, 자음. 초성끼리는 "ㅅㄱㅂㅂ"(수고 바이바이)처럼 다른 말이 되므로 숫자만
    const gap = (i) => (jamo[i] && jamo[i + 1] ? "[0-9]{0,3}" : jamo[i] ? "[0-9a-zㅏ-ㅣ]{0,3}" : "[0-9a-zㄱ-ㅣ]{0,3}");
    const joined = places.map((chars, i) => position(chars) + (i < places.length - 1 ? gap(i) : "")).join("");
    const before = atStart ? "(?:^|[^가-힣0-9])" : word[0] === "ㅗ" ? `(?:^|[^${O_SOUNDS}])` : jamo[0] ? "(?:^|[^ㄱ-ㅊㅌㅍ])" : word.startsWith("1") ? "(?:^|[^0-9])" : "";
    const spaced = `(?:^|[ \n])${places.map(any).join("[ \n]+")}(?:[ \n]|$)`;
    return places.length > 1 ? `${before}${joined}|${spaced}` : before + joined;
  });
}

// "새끼"는 동물에게도 쓰므로, 욕으로 부르는 말이 앞에 있을 때만 막는다. "이 새끼 고양이"는 FINE이 먼저 뺀다
const CALLED = `(?:^|[^가-힣])(?:개|이|저|그|니|뭔|무슨|어떤|이런|저런|그런|요런|딴|놈의|미친|병신|등신|거지|자식|쓰레기|돼지|양아치) ?${toPatterns("새 끼키")[0].split("|(?:^|[ \n])")[0]}`;

// 정규식은 화면(JavaScript)과 보안 규칙(RE2)에서 뜻이 같은 문법만 쓴다
export const SYMBOLS = "[^가-힣ㄱ-ㅣa-z0-9 \n凸\u1100-\u119d\u119f-\u11a1\u11a3-\u11ff\ua960-\ua97c\ud7b0-\ud7fb\uffa1-\uffdc]+";
export const SAFE = FINE;
// 보안 규칙은 정규식 하나의 크기에 제한이 있어서, 나눠 담을 수 있게 배열로 둔다
export const BAD = [...toPatterns(ALWAYS), ...toPatterns(AT_START, true), LATIN, OTHER_HANGUL];
export const BAD_UNLESS_SAFE = [...toPatterns(UNLESS_FINE), CALLED, ...toPatterns(SEXUAL, true), `(?:^|[^가-힣a-z])(?:${SEXUAL_PHRASES})`];

const [symbols, safe, bad, badUnlessSafe] = [SYMBOLS, SAFE, BAD.join("|"), BAD_UNLESS_SAFE.join("|")].map((source, i) => new RegExp(source, i < 2 ? "g" : ""));

// 기호를 모두 빼고 검사한다. 평범한 말은 어떤 욕설에도 없는 글자(힣)로 바꿔, 앞뒤 글자가 붙어 욕설이 되지 않게 한다
export function hasBadWord(text) {
  const plain = text.toLowerCase().replace(symbols, "");
  return bad.test(plain) || badUnlessSafe.test(plain.replace(safe, "힣"));
}

// 안내에 보여 줄 막힌 말들. 앞뒤 글자를 하나씩 덜어 내도 계속 막히면 그 글자는 막힌 말이 아니다
export function findBadWords(text) {
  const found = [];
  let rest = [...text];
  while (hasBadWord(rest.join(""))) {
    let start = 0;
    let end = rest.length;
    while (hasBadWord(rest.slice(start + 1, end).join(""))) start++;
    while (hasBadWord(rest.slice(start, end - 1).join(""))) end--;
    found.unshift(rest.slice(start, end).join("").trim());
    rest = [...rest.slice(0, start), "힣", ...rest.slice(end)];
  }
  return [...new Set(found)];
}
