import { useState } from 'react';
import { Avatar } from '@base-ui/react/avatar';
import { Slider } from '@base-ui/react/slider';
import { Switch } from '@base-ui/react/switch';
import { ArrowLeft, Check, Copy, Lock, Radio, Unlock, Volume2, VolumeX } from 'lucide-react';
import type { Channel } from '../data/mockChannels';

interface ChannelDetailsScreenProps {
  channel: Channel;
  displayName: string;
  volume: number;
  muted: boolean;
  notificationsEnabled: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleNotifications: (enabled: boolean) => void;
  onBackToChannel: () => void;
  onLeaveChannel: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';
}

export function ChannelDetailsScreen({
  channel,
  displayName,
  volume,
  muted,
  notificationsEnabled,
  onVolumeChange,
  onToggleMute,
  onToggleNotifications,
  onBackToChannel,
  onLeaveChannel,
}: ChannelDetailsScreenProps) {
  const [copied, setCopied] = useState(false);

  const allParticipants = [
    ...channel.participants,
    { id: 'current-user', name: displayName, role: 'Listening' as const, online: true },
  ];

  const effectiveVolume = muted ? 0 : volume;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(channel.code);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still show demo confirmation
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      <div>
        {/* 1. Navigation bar (Brand Yellow) */}
        <header className="flex items-center justify-between border-b-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
          <button
            type="button"
            onClick={onBackToChannel}
            aria-label="Back to channel"
            className="brutal-btn brutal-btn-secondary flex h-11 w-11 items-center justify-center rounded-[var(--radius-full)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Channel info
          </h1>
          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
            Raddim
          </span>
        </header>

        <div className="px-5 pt-6 pb-8 space-y-9">
          {/* 2. Channel summary */}
          <section className="brutal-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
                <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
                  {channel.code}
                </span>
              </div>
              <span className="brutal-badge inline-flex items-center gap-1.5 bg-[var(--bg-surface-tinted)] px-2 py-0.5 font-semibold uppercase text-[var(--text-primary)]">
                {channel.locked ? (
                  <>
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Password locked
                  </>
                ) : (
                  <>
                    <Unlock className="h-3 w-3" aria-hidden="true" />
                    Open channel
                  </>
                )}
              </span>
            </div>
            <h2
              className="font-display font-bold text-[var(--text-primary)]"
              style={{
                fontSize: 'var(--text-title)',
                lineHeight: 'var(--leading-title)',
                letterSpacing: 'var(--tracking-title)',
              }}
            >
              {channel.name}
            </h2>
            <p className="text-base text-[var(--text-secondary)]">{channel.description}</p>
          </section>

          {/* 3. Participants list */}
          <section className="space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <h2
                  className="font-display font-bold text-[var(--text-primary)]"
                  style={{
                    fontSize: 'var(--text-heading)',
                    lineHeight: 'var(--leading-heading)',
                    letterSpacing: 'var(--tracking-heading)',
                  }}
                >
                  On this channel
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">Tuned in right now</p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
                {allParticipants.length}
              </span>
            </div>

            <ul className="brutal-card divide-y-2 divide-[#0C0C0C] overflow-hidden">
              {allParticipants.map((person) => {
                const isYou = person.id === 'current-user';
                return (
                  <li
                    key={person.id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar.Root
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] font-display text-xs font-bold ${
                          isYou
                            ? 'bg-[var(--bg-brand)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                        }`}
                      >
                        <Avatar.Fallback>{getInitials(person.name)}</Avatar.Fallback>
                      </Avatar.Root>
                      <div>
                        <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                          {person.name}{' '}
                          {isYou && (
                            <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">{person.role}</p>
                      </div>
                    </div>
                    <span className="brutal-badge bg-[var(--bg-canvas)] px-2 py-0.5 font-semibold uppercase text-[var(--color-success)]">
                      {person.online ? 'Online' : 'Offline'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 4. User preferences */}
          <section className="brutal-card p-5 space-y-4">
            <div>
              <h2
                className="font-display font-bold text-[var(--text-primary)]"
                style={{
                  fontSize: 'var(--text-heading)',
                  lineHeight: 'var(--leading-heading)',
                  letterSpacing: 'var(--tracking-heading)',
                }}
              >
                Your radio
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Adjust local audio and alert settings.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t-2 border-[#0C0C0C] pt-4">
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Channel notifications
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Alert when someone starts transmitting
                </p>
              </div>
              <Switch.Root
                checked={notificationsEnabled}
                onCheckedChange={onToggleNotifications}
                aria-label="Channel notifications"
                className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-canvas)] p-0.5 transition-colors data-[checked]:bg-[var(--bg-brand)]"
              >
                <Switch.Thumb className="block h-5 w-5 rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-surface)] transition-transform data-[checked]:translate-x-5" />
              </Switch.Root>
            </div>

            <div className="space-y-2.5 border-t-2 border-[#0C0C0C] pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-display font-bold text-[var(--text-primary)]">
                  Speaker volume
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                  {effectiveVolume}%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? 'Unmute speaker' : 'Mute speaker'}
                  className="brutal-btn brutal-btn-secondary flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>

                <Slider.Root
                  value={effectiveVolume}
                  onValueChange={(val) => onVolumeChange(Array.isArray(val) ? val[0] : val)}
                  min={0}
                  max={100}
                  aria-label="Speaker volume"
                  className="flex-1 py-2"
                >
                  <Slider.Control className="flex w-full cursor-pointer items-center">
                    <Slider.Track className="relative h-2.5 w-full rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-canvas)]">
                      <Slider.Indicator className="h-full rounded-[var(--radius-full)] bg-[var(--bg-brand)]" />
                      <Slider.Thumb className="block h-5 w-5 rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-surface)] shadow-[2px_2px_0px_#0C0C0C]" />
                    </Slider.Track>
                  </Slider.Control>
                </Slider.Root>
              </div>
            </div>
          </section>

          {/* 5. Channel code */}
          <section className="brutal-card p-5 space-y-3">
            <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Channel code
            </p>
            <p className="rounded-[var(--radius-sm)] border-2 border-[#0C0C0C] bg-[var(--bg-surface-tinted)] p-3 text-center font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
              {channel.code}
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
        </div>
      </div>

      {/* 6. Exit */}
      <div className="border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] p-5">
        <button
          type="button"
          onClick={onLeaveChannel}
          className="brutal-btn brutal-btn-primary w-full px-4 text-base"
        >
          Leave channel
        </button>
      </div>
    </div>
  );
}
