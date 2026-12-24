import { Slider } from '@base-ui/react/slider';
import { Volume2, VolumeX } from 'lucide-react';

interface VolumeControlProps {
  volume: number;
  muted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  showPercentage?: boolean;
}

export function VolumeControl({
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
  showPercentage = false,
}: VolumeControlProps) {
  const effectiveVolume = muted ? 0 : volume;

  return (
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

      {showPercentage && (
        <span className="font-mono-tabular w-11 text-right text-sm font-semibold text-[var(--text-primary)]">
          {effectiveVolume}%
        </span>
      )}
    </div>
  );
}
