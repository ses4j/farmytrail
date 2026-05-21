import { EVENTS } from '../game/data/events';
import type { EventId, SphereId } from '../game/types';

type Props = {
  eventId: EventId;
  onDismiss: () => void;
};

const SPHERE_META: Record<SphereId, { name: string; emoji: string }> = {
  biosphere: { name: 'Biosphere', emoji: '🌳' },
  hydrosphere: { name: 'Hydrosphere', emoji: '💧' },
  atmosphere: { name: 'Atmosphere', emoji: '☁️' },
  geosphere: { name: 'Geosphere', emoji: '🪨' },
};

export function EventModal({ eventId, onDismiss }: Props) {
  const event = EVENTS[eventId];
  if (!event) return null;
  const categoryClass = event.category === 'bonus' ? 'bonus' : 'disaster';
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className={`modal event-modal ${categoryClass}`}>
        <header className="modal-header">
          <h2>
            {event.category === 'bonus' ? '🌟 ' : '⚠️ '}
            {event.name}
          </h2>
        </header>

        <p className="event-description">{event.description}</p>

        <div className="sphere-chip-row">
          <span className="chip-label">Driven by</span>
          {event.spheresAffected.map((s) => (
            <span key={s} className={`sphere-chip s-${s}`} title={event.sphereExplanation[s]}>
              {SPHERE_META[s].emoji} {SPHERE_META[s].name}
            </span>
          ))}
        </div>

        <details className="sphere-deepdive">
          <summary>How each sphere played a role (hover the chips or expand)</summary>
          <ul>
            {event.spheresAffected.map((s) => (
              <li key={s}>
                <b>{SPHERE_META[s].emoji} {SPHERE_META[s].name}:</b>{' '}
                {event.sphereExplanation[s]}
              </li>
            ))}
          </ul>
        </details>

        <footer className="modal-footer">
          <button type="button" className="action-btn primary" onClick={onDismiss}>
            Got it →
          </button>
        </footer>
      </div>
    </div>
  );
}
