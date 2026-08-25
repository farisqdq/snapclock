import localforage from 'localforage';

export type PunchType = 'in' | 'out';

export interface Punch {
  id: string;
  type: PunchType;
  timestamp: number;
  photoDataUrl?: string;
}

const store = localforage.createInstance({
  name: 'hours-tracker'
});

export async function getPunches(): Promise<Punch[]> {
  const punches = await store.getItem<Punch[]>('punches');
  return punches || [];
}

export async function addPunch(punch: Punch): Promise<void> {
  const punches = await getPunches();
  punches.push(punch);
  await store.setItem('punches', punches);
}

export async function clearPunches(): Promise<void> {
  await store.removeItem('punches');
}
