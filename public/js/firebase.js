// Firebase 연결. 데이터가 필요한 파일은 여기서 db를 import 한다
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
// lite: 크기가 작고, 인터넷이 끊기면 기다리지 않고 바로 실패를 알려 준다
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js";

// 비밀번호가 아니라 어느 프로젝트에 연결할지 알려 주는 공개 값. 데이터는 Firestore 보안 규칙이 지킨다
const firebaseConfig = {
  apiKey: "AIzaSyDYsGIecrfwL9AYaynCslb8beLQqVzou0U",
  authDomain: "cafe-ohu-sesi.firebaseapp.com",
  projectId: "cafe-ohu-sesi",
  storageBucket: "cafe-ohu-sesi.firebasestorage.app",
  messagingSenderId: "76855817212",
  appId: "1:76855817212:web:3c0cebfa4bfae15b21b879",
};

export const db = getFirestore(initializeApp(firebaseConfig));
