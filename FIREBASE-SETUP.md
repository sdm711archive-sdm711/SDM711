# SDM 711 Firebase Admin Setup

The website code is committed to GitHub, but Firebase Console resources and security rules must be enabled in the Firebase project by a project owner.

## Admin account
The only permitted admin email in the client and security rules is:
- sdm711archive@gmail.com

Use this Google account for admin login. It must be verified.

## Firebase Console checklist
1. Open https://console.firebase.google.com/ and select project **sdm-711**.
2. Authentication → Sign-in method → enable **Google**.
3. Authentication → Settings → Authorized domains: add **sdm711archive-sdm711.github.io**.
4. Firestore Database → Create database (production mode; choose a region appropriate for your users).
5. Open Firestore Rules, paste the complete contents of firestore.rules, and click Publish.
6. Storage → Get started / enable Cloud Storage. If Firebase asks to upgrade the billing plan for Storage, complete that decision in the Firebase Console before proceeding.
7. Open Storage Rules, paste the complete contents of storage.rules, and click Publish.
8. In Authentication → Users, ensure the administrator has signed in once with sdm711archive@gmail.com.

## Open the dashboard
After the Firebase steps are complete and GitHub Pages has deployed the latest commit, open:
https://sdm711archive-sdm711.github.io/SDM711/admin.html

Sign in with the approved Google account. Upload a project title, category, description, and image/video/GIF. Set visibility to Published to show it in the DE-SIGN gallery.

## Important
- Never place service-account private keys in this public repository.
- Firebase web app configuration is public by design; access is protected by Firebase Authentication and the published security rules.
- Upload limit configured in Storage Rules: 200 MB per file.
- The public DE-SIGN gallery reads only documents with published: true.
- Appointment form remains its existing email-based workflow; this update does not change appointment handling.
