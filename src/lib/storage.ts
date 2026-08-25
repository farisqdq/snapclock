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
  const res = await fetch(`/api/punches/employee/${uid}`);
  if (!res.ok) throw new Error('Failed to get punches');
  return res.json();
}

export async function getPunchesForEmployer(employerId: string): Promise<Punch[]> {
  const res = await fetch(`/api/punches/employer/${employerId}`);
  if (!res.ok) throw new Error('Failed to get punches');
  return res.json();
}

export async function addPunch(punch: Punch): Promise<void> {
  const res = await fetch('/api/punches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(punch),
  });
  if (!res.ok) throw new Error('Failed to add punch');
}

export async function deletePunch(id: string | number): Promise<void> {
  const res = await fetch(`/api/punches/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete punch');
}

export async function saveUserProfile(uid: string, data: any): Promise<void> {
  const res = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save user profile');
}
