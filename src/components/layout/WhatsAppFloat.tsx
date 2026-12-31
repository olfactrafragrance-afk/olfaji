import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../lib/format';

export const WhatsAppFloat: React.FC = () => {
  const { settings } = useStore();
  const href = buildWhatsAppUrl(
    settings.whatsapp_number,
    'Hello Olfaji Fragrances! I would like more information about your perfumes and blends.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      title={`Chat on WhatsApp (${settings.whatsapp_number})`}
      className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-gold-400/50 bg-[#0D0B08]/95 px-4 py-3 text-sm font-medium text-gold-200 shadow-gold backdrop-blur-md transition hover:scale-105 hover:border-gold-300 hover:bg-[#18140D]"
    >
      <MessageCircle className="h-5 w-5 text-gold-400" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
