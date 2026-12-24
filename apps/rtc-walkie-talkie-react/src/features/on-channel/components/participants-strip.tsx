import { Avatar } from '@base-ui/react/avatar';
import { Tooltip } from '@base-ui/react/tooltip';
import type { Participant } from '../../../data/mockChannels';
import { getInitials } from '../../../lib/format';

interface ParticipantsStripProps {
  participants: Participant[];
}

export function ParticipantsStrip({ participants }: ParticipantsStripProps) {
  return (
    <div className="space-y-2">
      <Tooltip.Provider>
        <div className="flex items-center justify-center -space-x-2.5">
          {participants.map((person) => (
            <Tooltip.Root key={person.id}>
              <Tooltip.Trigger
                render={
                  <button
                    type="button"
                    className="rounded-[var(--radius-full)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C0C0C]"
                    aria-label={person.name}
                  />
                }
              >
                <Avatar.Root
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] font-display text-xs font-bold ${
                    person.id === 'current-user'
                      ? 'bg-[var(--bg-brand)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <Avatar.Fallback>{getInitials(person.name)}</Avatar.Fallback>
                </Avatar.Root>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Positioner sideOffset={8}>
                  <Tooltip.Popup
                    className="border-2 border-[#0C0C0C] bg-[var(--action-primary-bg)] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--action-primary-fg)]"
                    style={{
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-brutal-sm)',
                    }}
                  >
                    {person.id === 'current-user' ? `${person.name} (You)` : person.name}
                  </Tooltip.Popup>
                </Tooltip.Positioner>
              </Tooltip.Portal>
            </Tooltip.Root>
          ))}
        </div>
      </Tooltip.Provider>
      <p className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
        {participants.length} connected
      </p>
    </div>
  );
}
