// Firebase web SDK setup shared by the SDM 711 admin and gallery.
(function(){
  const config = {
    apiKey: "AIzaSyC2p40virqm6haO1RQWSoCA8l9jDdL4DEY",
    authDomain: "sdm-711.firebaseapp.com",
    projectId: "sdm-711",
    storageBucket: "sdm-711.firebasestorage.app",
    messagingSenderId: "710183544033",
    appId: "1:710183544033:web:eb11eac06552d9aa3a43a0",
    measurementId: "G-6F2H5MXBGM"
  };
  if (!firebase.apps.length) firebase.initializeApp(config);
  window.sdmFirebase = { auth: firebase.auth(), db: firebase.firestore(), storage: firebase.storage() };
  window.SDM_ADMIN_EMAIL = "sdm711archive@gmail.com";
})();