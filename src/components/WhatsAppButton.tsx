import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Language, UI_COPY } from '../lib/i18n';

interface WhatsAppButtonProps {
  language: Language;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ language }) => {
  const copy = UI_COPY[language];
  const message = encodeURIComponent(
    'Hello securebuy.bold, I need help with a digital subscription order.'
  );

  return (
    <a
      href={`https://wa.me/8801700000000?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.whatsappLabel}
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#0A1020] via-[#122620] to-[#047857] hover:from-[#047857] hover:to-[#059669] rounded-full shadow-lg shadow-slate-950/20 border border-white/15 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline">{copy.whatsappLabel}</span>
    </a>
  );
};
