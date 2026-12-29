import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Lock, X } from 'lucide-react';
import type { Channel } from '../../../data/mockChannels';

interface PasswordDrawerProps {
  channel: Channel | null;
  onClose: () => void;
  onUnlock: (channel: Channel, password: string) => void;
}

export function PasswordDrawer({ channel, onClose, onUnlock }: PasswordDrawerProps) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channel) return;
    const submittedPassword = password;
    setPassword('');
    onUnlock(channel, submittedPassword);
  };

  return (
    <Dialog.Root
      open={Boolean(channel)}
      onOpenChange={(open) => {
        if (!open) {
          setPassword('');
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-[#0C0C0C]/50" />
        <Dialog.Popup
          className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md border-t-2 border-x-2 border-[#0C0C0C] bg-[var(--bg-surface)] p-5"
          style={{
            borderTopLeftRadius: 'var(--radius-sheet)',
            borderTopRightRadius: 'var(--radius-sheet)',
            boxShadow: '0 -4px 0 #0C0C0C',
          }}
        >
          <div
            className="mx-auto mb-4 h-1.5 w-12 rounded-[var(--radius-full)] bg-[#0C0C0C]"
            aria-hidden="true"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="brutal-badge inline-flex items-center gap-1.5 bg-[var(--bg-brand)] px-2.5 py-1 font-semibold uppercase text-[var(--text-primary)]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Private channel
            </span>
            <Dialog.Close
              aria-label="Close"
              className="brutal-btn brutal-btn-secondary flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <Dialog.Title
            className="font-display mt-3 font-bold text-[var(--text-primary)]"
            style={{
              fontSize: 'var(--text-title)',
              lineHeight: 'var(--leading-title)',
              letterSpacing: 'var(--tracking-title)',
            }}
          >
            {channel?.name}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-base text-[var(--text-secondary)]">
            Enter the channel password to tune in to this frequency.
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="channel-password"
                className="font-display block text-sm font-bold text-[var(--text-primary)]"
              >
                Channel password
              </label>
              <input
                id="channel-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="brutal-input w-full px-3 py-2.5"
              />
            </div>

            <button
              type="submit"
              className="brutal-btn brutal-btn-primary w-full px-4 py-3 text-base"
            >
              Unlock &amp; join
            </button>

            <p className="text-xs text-[var(--text-secondary)]">
              Note: Password verification is for demonstration purposes only.
            </p>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
