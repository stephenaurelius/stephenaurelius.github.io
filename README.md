# Portfolio (Angular + Firebase)

<p align="center"><img src="docs/preview.png" alt="Portfolio preview" width="100%"></p>

Live: https://stephenaurelius.github.io/ · Backoffice: https://stephenaurelius.github.io/#/admin

## One-time Firebase setup (free Spark plan)
1. https://console.firebase.google.com → **Add project**.
2. **Build → Firestore Database → Create database** (production mode, any region).
3. **Firestore → Rules**: paste the contents of `firestore.rules` → Publish.
4. **Build → Authentication → Get started**. Enable **Email/Password** and **Google**.
5. **Authentication → Users → Add user**: `stepph09@gmail.com` + a strong password.
   (Google sign-in with the same email also works; the email must be verified.)
6. **Authentication → Settings → Authorized domains**: add `stephenaurelius.github.io`.
7. **Project settings → Your apps → Web (</>)** → register app → copy the `firebaseConfig`
   values into `src/app/firebase.config.ts`.
8. Commit and push. GitHub Actions builds and deploys automatically.

Then open `/#/admin`, sign in, edit anything, and press **Save changes**. The live site updates instantly.

## Security
Only `stepph09@gmail.com` can write (enforced by `firestore.rules` on Firebase's servers). The Firebase config in the
source is a public identifier, not a secret.

## Development
```
npm install
npm start      # http://localhost:4200
npm run build
```
Images uploaded in the backoffice are resized and stored inside the Firestore document (limit ~1 MB total).
