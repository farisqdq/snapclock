import { db } from './firebase';
import { collection, addDoc, getDocs, query, where, orderBy, doc, setDoc } from 'firebase/firestore';

export type PunchType = 'in' | 'out';

export interface Punch {
  id?: string;
  uid: string;
  employerId: string;
  type: PunchType;
  timestamp: number;
  photoDataUrl?: string;
  isManualTime?: boolean;
}

export async function getPunchesForEmployee(uid: string): Promise<Punch[]> {
  const q = query(collection(db, 'punches'), where('uid', '==', uid));
  const querySnapshot = await getDocs(q);
  const punches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Punch));
  return punches.sort((a, b) => b.timestamp - a.timestamp);
}

export async function getPunchesForEmployer(employerId: string): Promise<Punch[]> {
  const q = query(collection(db, 'punches'), where('employerId', '==', employerId));
  const querySnapshot = await getDocs(q);
  const punches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Punch));
  return punches.sort((a, b) => b.timestamp - a.timestamp);
}

export async function addPunch(punch: Punch): Promise<void> {
  const punchesRef = collection(db, 'punches');
  await addDoc(punchesRef, punch);
}

export async function saveUserProfile(uid: string, data: any): Promise<void> {
  await setDoc(doc(db, 'users', uid), data, { merge: true });
}
