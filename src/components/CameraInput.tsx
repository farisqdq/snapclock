import React, { useRef } from 'react';
import { Camera } from 'lucide-react';
import { resizeImage } from '../lib/utils';
import { PunchType } from '../lib/storage';

interface CameraInputProps {
  type: PunchType;
  onCapture: (dataUrl: string, type: PunchType) => void;
  disabled?: boolean;
}

export function CameraInput({ type, onCapture, disabled = false }: CameraInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await resizeImage(file);
      onCapture(dataUrl, type);
    } catch (error) {
      console.error('Error processing image:', error);
      alert('Failed to process image.');
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const isClockIn = type === 'in';

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`w-full flex items-center justify-center space-x-3 py-4 rounded-2xl text-lg font-semibold text-white transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100 ${
          isClockIn ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
        }`}
      >
        <Camera size={24} />
        <span>{isClockIn ? 'Clock In with Photo' : 'Clock Out with Photo'}</span>
      </button>
    </div>
  );
}
