import type { State } from '../game/types';

type Props = { state: State };

export function EventLog({ state }: Props) {
  return (
    <section className="panel event-log">
      <h3>📜 Event log</h3>
      <ul>
        {state.log.map((entry) => (
          <li key={entry.id} className={`log-${entry.kind}`}>
            <span className="log-time">
              W{entry.week} Y{entry.year}
            </span>
            <span className="log-msg">{entry.message}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
