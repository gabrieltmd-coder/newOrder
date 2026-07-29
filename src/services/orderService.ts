import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { Order, OrderStatus } from '../types';

export async function createOrder(order: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<string> {
  if (!isFirebaseConfigured) {
    console.warn('Firebase não configurado — pedido não foi salvo na nuvem.');
    return `local-${Date.now()}`;
  }

  const docRef = await addDoc(collection(db, 'orders'), {
    ...order,
    status: 'pendente',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export function subscribeToOrders(onChange: (orders: Order[]) => void): () => void {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    onChange(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Order));
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), { status });
}
