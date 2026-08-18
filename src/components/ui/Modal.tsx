import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#04091a]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-heavy rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto fade-in border border-[#148eFF]/20">
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#148eFF]/15">
            <h2 className="text-lg font-semibold text-[#f4f8ff]">{title}</h2>
            <button onClick={onClose} className="text-[#7d99c6] hover:text-[#e8f2ff] transition-colors">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
