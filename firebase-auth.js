const firebaseConfig = {
  apiKey: "AIzaSyC2p40virqm6haO1RQWSoCA8l9jDdL4DEY",
  authDomain: "sdm-711.firebaseapp.com",
  projectId: "sdm-711",
  storageBucket: "sdm-711.firebasestorage.app",
  messagingSenderId: "710183544033",
  appId: "1:710183544033:web:eb11eac06552d9aa3a43a0",
  measurementId: "G-6F2H5MXBGM"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const provider = new firebase.auth.GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

document.addEventListener("DOMContentLoaded", () => {
  const signIn = document.querySelectorAll("[data-google-signin]");
  const signOut = document.querySelectorAll("[data-google-signout]");
  const userArea = document.querySelectorAll("[data-auth-user]");
  const appointment = document.querySelector("#appointment-form");
  const appointmentGate = document.querySelector("#appointment-gate");
  const appointmentFields = document.querySelector("#appointment-fields");
  const userName = document.querySelector("#appointment-user");
  signIn.forEach(btn => btn.addEventListener("click", async () => {
    const old = btn.textContent;
    btn.disabled = true; btn.textContent = "CONNECTING...";
    try { await auth.signInWithPopup(provider); }
    catch (e) {
      console.error(e);
      alert("SIGN-IN FAILED: " + (e.code || e.message) + "\nCHECK FIREBASE AUTHORIZED DOMAINS.");
    } finally { btn.disabled = false; btn.textContent = old; }
  }));
  signOut.forEach(btn => btn.addEventListener("click", () => auth.signOut()));
  auth.onAuthStateChanged(user => {
    userArea.forEach(el => el.textContent = user ? (user.displayName || user.email) : "NOT SIGNED IN");
    if (appointmentGate) appointmentGate.hidden = !!user;
    if (appointmentFields) appointmentFields.hidden = !user;
    if (userName && user) userName.value = user.displayName || user.email || "";
    document.querySelectorAll("[data-google-signout]").forEach(el => el.hidden = !user);
  });
  if (appointment) appointment.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(appointment);
    const user = auth.currentUser;
    if (!user) { alert("PLEASE SIGN IN WITH GOOGLE FIRST."); return; }
    const subject = encodeURIComponent("SDM 711 MEETING APPOINTMENT REQUEST");
    const body = encodeURIComponent(
      "NAME: " + (f.get("name") || user.displayName || "") +
      "\nGOOGLE ACCOUNT: " + (user.email || "") +
      "\nDATE: " + f.get("date") +
      "\nTIME: " + f.get("time") +
      "\nMEETING TYPE: " + f.get("type") +
      "\nMESSAGE: " + (f.get("message") || "")
    );
    window.location.href = "mailto:sdm711archive@gmail.com?subject=" + subject + "&body=" + body;
  });
});
