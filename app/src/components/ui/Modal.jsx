'use client';

import { X } from "lucide-react";

export function Modal({ isOpen, onClose, title, children, maxWidth = "max-w-lg" }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className={`relative w-full ${maxWidth} rounded-lg bg-white border border-[#D8E1E9] shadow-2xl p-6 text-[#152E45]`}>
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <h3 className="text-base font-bold text-[#082D4D]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#082D4D] hover:bg-[#EAF2F8] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}
