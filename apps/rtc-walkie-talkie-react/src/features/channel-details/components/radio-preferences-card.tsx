import { Switch } from '@base-ui/react/switch';
import { VolumeControl } from '../../../components/ui/volume-control';

interface RadioPreferencesCardProps {
  volume: number;
  muted: boolean;
  notificationsEnabled: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleNotifications: (enabled: boolean) => void;
}

export function RadioPreferencesCard({
  volume,
  muted,
  notificationsEnabled,
  onVolumeChange,
  onToggleMute,
  onToggleNotifications,
}: RadioPreferencesCardProps) {
  const effectiveVolume = muted ? 0 : volume;

  return (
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
        <VolumeControl
          volume={volume}
          muted={muted}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
        />
      </div>
    </section>
  );
}
