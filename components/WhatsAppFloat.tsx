import { formatPhone, waLink } from '@/lib/data';

export default function WhatsAppFloat({ s }: { s: Record<string, string> }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      <details className="group">
        <summary className="btn btn-wa cursor-pointer list-none rounded-full !px-5 shadow-lg">WhatsApp</summary>
        <div className="absolute bottom-14 right-0 w-60 rounded-md bg-white p-2 shadow-xl">
          {[s.whatsapp_1, s.whatsapp_2].map((n) => (
            <a key={n} href={waLink(n, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer"
               className="block rounded px-3 py-3 text-sm font-medium text-navy hover:bg-gray-100">{formatPhone(n)}</a>
          ))}
        </div>
      </details>
    </div>
  );
}
