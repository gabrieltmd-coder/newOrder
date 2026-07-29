import { initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const [, , email, password] = process.argv;
if (!email || !password) {
  console.error('Uso: node scripts/createAdminUser.mjs <email> <senha>');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const cred = await createUserWithEmailAndPassword(auth, email, password);
console.log(`Usuário admin criado: ${cred.user.email} (uid: ${cred.user.uid})`);
process.exit(0);
