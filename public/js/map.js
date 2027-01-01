// 가게 위치 지도 사진. 지도를 못 불러오면 화면에 있던 카카오맵 링크가 그대로 남는다
const [LAT, LNG] = [37.4354643, 127.1471201]; // 경기 성남시 중원구 시민로77번길 1

// 비밀번호가 아니라 카카오에 등록한 주소에서만 작동하는 공개 값
const KEYS = {
  "cafe-ohu-sesi.web.app": "c9bbaadd6ca39a4aadc3f7c6ded87922",
  localhost: "6438409f98cb8300298a44911d521ddf", // 등록한 포트는 5500
};

const box = document.querySelector("#map");
const link = box.firstElementChild;

function draw() {
  const { LatLng, StaticMap } = window.kakao.maps;
  const position = new LatLng(LAT, LNG);
  box.replaceChildren();
  new StaticMap(box, { center: position, level: 3, marker: { position } });
  const image = box.querySelector("img");
  image.alt = "가게 위치 지도. 누르면 카카오맵이 열려요";
  image.onerror = () => box.replaceChildren(link);
}

const key = KEYS[location.hostname];
if (key) {
  const script = document.createElement("script");
  script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${key}&autoload=false`;
  script.onload = () => window.kakao.maps.load(draw);
  document.head.append(script);
}
