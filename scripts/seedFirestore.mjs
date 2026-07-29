import { initializeApp } from 'firebase/app';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const sampleMenu = [
  { id: 'lanche-1', name: 'X-Burguer', description: 'Pão, hambúrguer, queijo, alface e tomate', price: 18.9, category: 'Lanches', available: true },
  { id: 'lanche-2', name: 'X-Bacon', description: 'Pão, hambúrguer, bacon, queijo e molho especial', price: 22.9, category: 'Lanches', available: true },
  { id: 'lanche-3', name: 'Misto Quente', description: 'Pão, presunto e queijo na chapa', price: 12.9, category: 'Lanches', available: true },
  { id: 'combo-1', name: 'Combo X-Burguer', description: 'X-Burguer + batata frita + refrigerante', price: 28.9, category: 'Combos', available: true },
  { id: 'combo-2', name: 'Combo X-Bacon', description: 'X-Bacon + batata frita + refrigerante', price: 32.9, category: 'Combos', available: true },
  { id: 'bebida-1', name: 'Refrigerante Lata', description: 'Coca-Cola, Guaraná ou Fanta', price: 6.0, category: 'Bebidas', available: true },
  { id: 'bebida-2', name: 'Suco Natural', description: 'Laranja, Abacaxi ou Limão', price: 8.0, category: 'Bebidas', available: true },
  { id: 'bebida-3', name: 'Água Mineral', description: 'Com ou sem gás', price: 4.0, category: 'Bebidas', available: true },
  { id: 'sobremesa-1', name: 'Brownie', description: 'Brownie de chocolate com nozes', price: 10.0, category: 'Sobremesas', available: true },
  { id: 'sobremesa-2', name: 'Pudim', description: 'Fatia de pudim de leite condensado', price: 9.0, category: 'Sobremesas', available: true },
];

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

for (const item of sampleMenu) {
  await setDoc(doc(db, 'menuItems', item.id), item);
  console.log(`OK: ${item.id} - ${item.name}`);
}

console.log(`\nCardápio populado no Firestore (${sampleMenu.length} itens).`);
process.exit(0);
