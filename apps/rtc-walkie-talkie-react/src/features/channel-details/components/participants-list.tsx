import { Avatar } from '@base-ui/react/avatar';
import type { Participant } from '../../../data/mockChannels';
import { getInitials } from '../../../lib/format';

interface ParticipantsListProps {
  participants: Participant[];
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
  return (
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
          {participants.length}
        </span>
      </div>

      <ul className="brutal-card divide-y-2 divide-[#0C0C0C] overflow-hidden">
        {participants.map((person) => {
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
  );
}
