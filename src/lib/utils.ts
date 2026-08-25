/**
 * Resizes an image file to a maximum width to save storage space.
 * Returns a Promise that resolves with a base64 data URL.
 */
export function resizeImage(file: File, maxWidth: number = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          const ratio = maxWidth / width;
          width = maxWidth;
          height = height * ratio;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        // Compress as JPEG with 0.8 quality
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      
      img.onerror = (error) => reject(error);
    };
    
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Groups punches by day
 */
import { Punch } from './storage';
import { startOfDay } from 'date-fns';

export function groupPunchesByDay(punches: Punch[]): Record<string, Punch[]> {
  return punches.reduce((acc, punch) => {
    const day = startOfDay(new Date(punch.timestamp)).toISOString();
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(punch);
    return acc;
  }, {} as Record<string, Punch[]>);
}

/**
 * Calculates total hours from a list of punches for a single day.
 * Assumes alternating in/out punches.
 */
export function calculateHours(punches: Punch[]): number {
  let totalHours = 0;
  let lastIn: number | null = null;
  
  // Sort punches by time
  const sorted = [...punches].sort((a, b) => a.timestamp - b.timestamp);
  
  for (const punch of sorted) {
    if (punch.type === 'in') {
      lastIn = punch.timestamp;
    } else if (punch.type === 'out' && lastIn !== null) {
      const diffMs = punch.timestamp - lastIn;
      totalHours += diffMs / (1000 * 60 * 60);
      lastIn = null;
    }
  }
  
  return totalHours;
}
