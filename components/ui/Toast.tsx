import React from 'react';
import { BellIcon, CloseIcon } from './Icons';

interface ToastProps {
  message: string;
  show: boolean;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, show, onClose }) => {
  if (!show) return null;

  return (
    <div className="fixed top-5 right-5 z-[100] animate-fade-in-down">
      <div className="flex items-center bg-white p-4 rounded-lg shadow-2xl border border-slate-200 max-w-sm">
        <div className="flex-shrink-0 text-indigo-500">
          <BellIcon className="h-6 w-6" />
        </div>
        <div className="ml-3">
          <p className="text-sm font-medium text-slate-800">{message}</p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button onClick={onClose} className="inline-flex text-slate-400 hover:text-slate-600 transition-colors">
            <span className="sr-only">Close</span>
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
