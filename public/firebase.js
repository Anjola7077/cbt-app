import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD52yftMgTZ2eBbSHpif_NuxvQuyli0nQU",
  authDomain: "myfirebase-c5953.firebaseapp.com",
  projectId: "myfirebase-c5953",
  storageBucket: "myfirebase-c5953.firebasestorage.app",
  messagingSenderId: "622132341531",
  appId: "1:622132341531:web:0d6631ef4fd58bdd5881be"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };