import type { ReactNode } from 'react';
import Card from './Card';

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-md max-h-[85vh] overflow-y-auto" padding="lg">
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
            {onClose && (
              <button onClick={onClose} className="text-text-secondary hover:text-text-primary text-xl leading-none">
                ✕
              </button>
            )}
          </div>
        )}
        {children}
      </Card>
    </div>
  );
}
