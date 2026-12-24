import { useState } from 'react';
import { Radio } from 'lucide-react';

interface DisplayNameCardProps {
  displayName: string;
  onSaveDisplayName: (name: string) => void;
}

export function DisplayNameCard({ displayName, onSaveDisplayName }: DisplayNameCardProps) {
  const [draftName, setDraftName] = useState(displayName);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onSaveDisplayName(trimmed);
    setSavedNotice(true);
  };

  return (
    <section className="brutal-card mt-9 p-5">
      <div className="flex items-center gap-2">
        <Radio className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
        <label
          htmlFor="display-name"
          className="font-display text-base font-bold text-[var(--text-primary)]"
        >
          Display name
        </label>
      </div>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Shown to other listeners when you join a channel.
      </p>
      <form onSubmit={handleSave} className="mt-3 flex gap-2.5">
        <input
          id="display-name"
          type="text"
          value={draftName}
          onChange={(e) => {
            setDraftName(e.target.value);
            if (savedNotice) setSavedNotice(false);
          }}
          placeholder="Your name"
          className="brutal-input min-w-0 flex-1 px-3 py-2"
        />
        <button type="submit" className="brutal-btn brutal-btn-primary px-5 text-sm">
          Save
        </button>
      </form>
      {savedNotice && (
        <p
          className="mt-2.5 font-mono-tabular text-xs font-semibold text-[var(--color-success)]"
          role="status"
        >
          Display name saved.
        </p>
      )}
    </section>
  );
}
