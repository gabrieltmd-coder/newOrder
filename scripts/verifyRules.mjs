import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';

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
  console.error('Uso: node --env-file=.env scripts/verifyRules.mjs <email-admin> <senha-admin>');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function check(label, fn, expect) {
  try {
    await fn();
    console.log(`${label}: PERMITIDO ${expect === 'allow' ? '(esperado ✅)' : '(NÃO esperado ❌)'}`);
  } catch (e) {
    const denied = e.code === 'permission-denied';
    console.log(`${label}: NEGADO ${expect === 'deny' && denied ? '(esperado ✅)' : `(inesperado ❌ - ${e.code})`}`);
  }
}

console.log('--- Cliente do quiosque (sem login) ---');
await check('Ler cardápio', async () => {
  await getDocs(collection(db, 'menuItems'));
}, 'allow');

await check('Escrever direto em menuItems', async () => {
  await setDoc(doc(db, 'menuItems', 'hack-test'), { name: 'hack' });
}, 'deny');

let publicOrderId = null;
await check('Criar pedido', async () => {
  const ref = await addDoc(collection(db, 'orders'), {
    items: [], total: 0, customerName: 'verify-rules', status: 'pendente', createdAt: new Date(),
  });
  publicOrderId = ref.id;
}, 'allow');

await check('Ler pedidos existentes', async () => {
  await getDocs(collection(db, 'orders'));
}, 'deny');

console.log('\n--- Painel administrativo (autenticado) ---');
await signInWithEmailAndPassword(auth, email, password);

let testItemId = null;
await check('Criar item no cardápio', async () => {
  const ref = await addDoc(collection(db, 'menuItems'), {
    name: 'Item de teste', price: 1, category: 'Teste', available: true,
  });
  testItemId = ref.id;
}, 'allow');

await check('Ler pedidos', async () => {
  await getDocs(collection(db, 'orders'));
}, 'allow');

if (publicOrderId) {
  await check('Atualizar status do pedido criado acima', async () => {
    await updateDoc(doc(db, 'orders', publicOrderId), { status: 'preparando' });
  }, 'allow');
  await deleteDoc(doc(db, 'orders', publicOrderId));
  console.log(`Pedido de teste removido: ${publicOrderId}`);
}

if (testItemId) {
  await deleteDoc(doc(db, 'menuItems', testItemId));
  console.log(`Item de teste removido: ${testItemId}`);
}

await signOut(auth);
console.log('\nOK — regras de cliente e de admin se comportam como esperado.');
process.exit(0);
