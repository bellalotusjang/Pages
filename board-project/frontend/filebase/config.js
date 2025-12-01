import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  setLogLevel,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// 디버깅을 위해 로그 레벨 설정
setLogLevel("Debug");

// 전역 변수 __firebase_config에서 설정을 가져옵니다.
let firebaseConfig = {};
let isFirebaseEnabled = true;

try {
  const configString =
    typeof __firebase_config === "string" ? __firebase_config : "{}";
  firebaseConfig = JSON.parse(configString);

  if (Object.keys(firebaseConfig).length === 0) {
    console.error(
      "Firebase Configuration Error: __firebase_config is empty or invalid."
    );
    isFirebaseEnabled = false;
  }
} catch (e) {
  console.error("Firebase Configuration JSON Parsing Error:", e);
  isFirebaseEnabled = false;
}

let app = null;
let db = null;
let auth = null;

if (isFirebaseEnabled) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (e) {
    console.error("Firebase App Initialization Failed:", e);
    isFirebaseEnabled = false;
  }
}

// Firebase 인스턴스 및 상태를 내보냅니다.
export const isEnabled = isFirebaseEnabled;
export const firebaseApp = app;
export const dbInstance = db;
export const authInstance = auth;
export const FIREBASE_ERROR_MESSAGE =
  "Firebase 설정 정보 오류로 데이터 연결이 비활성화되었습니다.";
