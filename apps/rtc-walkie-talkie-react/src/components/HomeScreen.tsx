import { Lock, Radio, Users } from 'lucide-react';
import { useState } from 'react';
import type { Channel } from '../data/mockChannels';
import { PasswordDialog } from './PasswordDialog';

interface HomeScreenProps {
  displayName: string;
  onSaveDisplayName: (name: string) => void;
  channels: Channel[];
  onJoinChannel: (channel: Channel) => void;
}

export function HomeScreen({
  displayName,
  onSaveDisplayName,
  channels,
  onJoinChannel,
}: HomeScreenProps) {
  const [draftName, setDraftName] = useState(displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [lockedChannel, setLockedChannel] = useState<Channel | null>(null);

  const totalOnline = channels.reduce((sum, ch) => sum + ch.participants.length, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onSaveDisplayName(trimmed);
    setSavedNotice(true);
  };

  const handleJoinClick = (channel: Channel) => {
    if (channel.locked) {
      setLockedChannel(channel);
    } else {
      onJoinChannel(channel);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-brand)]">
      <div>
        {/* 1. Top bar (Brand Yellow) */}
        <header className="flex items-center justify-between border-b-2 border-t-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
          <span className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Raddim
          </span>
          <span className="brutal-badge inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1 font-semibold uppercase text-[var(--color-success)]">
            <span className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-success)]" aria-hidden="true" />
            Online
          </span>
        </header>

        <div className="px-5 pt-6 pb-8 bg-[var(--bg-brand)]">
          {/* 2. Screen header */}
          <section className="space-y-2">
            <h1
              className="font-display font-bold text-[var(--text-primary)]"
              style={{
                fontSize: 'var(--text-hero)',
                lineHeight: 'var(--leading-hero)',
                letterSpacing: 'var(--tracking-hero)',
              }}
            >
              Pick a channel
            </h1>
            <p className="text-base text-[var(--text-secondary)]">
              Set your callsign and tune in to a nearby frequency.
            </p>
          </section>

          {/* 3. Identification form */}
          <section className="brutal-card mt-9 p-5">
            <div className="flex items-center gap-2">
              <label
                htmlFor="display-name"
                className="font-display text-base font-bold text-[var(--text-primary)]"
              >
                DISPLAY NAME
              </label>
            </div>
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
              <button
                type="submit"
                className="brutal-btn brutal-btn-primary px-5 text-sm"
              >
                Save
              </button>
            </form>
            <p className="mt-1 text-sm text-[var(--text-secondary)] italic">
              Shown to other listeners when you join a channel.
            </p>
            {savedNotice && (
              <p
                className="mt-2.5 font-mono-tabular text-xs font-semibold text-[var(--color-success)]"
                role="status"
              >
                Display name saved.
              </p>
            )}
          </section>

          {/* 4. Nearby channels list */}
          <section className="mt-9">
            <div className="mb-4 flex items-baseline justify-between">
              <h2
                className="font-display font-bold text-[var(--text-primary)]"
                style={{
                  fontSize: 'var(--text-heading)',
                  lineHeight: 'var(--leading-heading)',
                  letterSpacing: 'var(--tracking-heading)',
                }}
              >
                Nearby channels
              </h2>
              <span className="font-mono-tabular text-xs font-semibold uppercase text-[var(--text-secondary)]">
                {totalOnline} online
              </span>
            </div>

            <ul className="space-y-3">
              {channels.map((channel) => (
                <li
                  key={channel.id}
                  className="brutal-card flex items-center justify-between gap-3 p-4"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[#0C0C0C] bg-[var(--bg-surface-tinted)]"
                      aria-hidden="true"
                    >
                      <Radio className="h-4 w-4 text-[var(--text-primary)]" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display truncate text-base font-bold text-[var(--text-primary)]">
                          {channel.name}
                        </span>
                        {channel.locked && (
                          <span className="brutal-badge inline-flex items-center gap-1 bg-[var(--bg-surface-tinted)] px-1.5 py-0.5 font-semibold uppercase text-[var(--text-primary)]">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Locked
                          </span>
                        )}
                      </div>
                      <div className="font-mono-tabular flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {channel.participants.length}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{channel.activity}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJoinClick(channel)}
                    className="brutal-btn brutal-btn-brand shrink-0 px-4 text-sm"
                  >
                    Join
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* 5. Compact footer */}
      <footer className="flex items-center justify-between border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 py-3.5 font-mono-tabular text-xs text-[var(--text-secondary)]">
        <span>Audio interface demo</span>
        <span>{channels.length} channels</span>
      </footer>

      <PasswordDialog
        channel={lockedChannel}
        onClose={() => setLockedChannel(null)}
        onUnlock={(ch) => {
          setLockedChannel(null);
          onJoinChannel(ch);
        }}
      />
    </div>
  );
}
