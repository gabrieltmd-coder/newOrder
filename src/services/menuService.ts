import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { sampleMenu } from '../data/sampleMenu';
import { MenuItem } from '../types';

const MENU_COLLECTION = 'menuItems';

export async function fetchMenu(): Promise<MenuItem[]> {
  if (!isFirebaseConfigured) return sampleMenu;

  try {
    const snapshot = await getDocs(collection(db, MENU_COLLECTION));
    if (snapshot.empty) return sampleMenu;
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
  } catch (error) {
    console.warn('Falha ao buscar cardápio do Firestore, usando dados locais:', error);
    return sampleMenu;
  }
}

export async function seedMenu(): Promise<void> {
  await Promise.all(
    sampleMenu.map((item) => setDoc(doc(db, MENU_COLLECTION, item.id), item))
  );
}

export async function createMenuItem(item: Omit<MenuItem, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, MENU_COLLECTION), item);
  return docRef.id;
}

export async function updateMenuItem(id: string, item: Omit<MenuItem, 'id'>): Promise<void> {
  await updateDoc(doc(db, MENU_COLLECTION, id), { ...item });
}

export async function deleteMenuItem(id: string): Promise<void> {
  await deleteDoc(doc(db, MENU_COLLECTION, id));
}
