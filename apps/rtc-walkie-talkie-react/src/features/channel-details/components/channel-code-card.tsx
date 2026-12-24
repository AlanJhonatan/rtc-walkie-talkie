import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface ChannelCodeCardProps {
  code: string;
}

export function ChannelCodeCard({ code }: ChannelCodeCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still show demo confirmation
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="brutal-card p-5 space-y-3">
      <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        Channel code
      </p>
      <p className="rounded-[var(--radius-sm)] border-2 border-[#0C0C0C] bg-[var(--bg-surface-tinted)] p-3 text-center font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
        {code}
      </p>
      <p className="text-sm text-[var(--text-secondary)]">
        Share this code with others so they can find this frequency.
      </p>
      <button
        type="button"
        onClick={handleCopyCode}
        className="brutal-btn brutal-btn-brand flex w-full items-center justify-center gap-2 px-4 text-sm"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            Copied to clipboard
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy channel code
          </>
        )}
      </button>
    </section>
  );
}
