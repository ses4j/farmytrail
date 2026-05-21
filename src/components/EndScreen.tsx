import { LOCATIONS } from '../game/data/locations';
import type { SphereId, State } from '../game/types';

type Props = {
  state: State;
  onReset: () => void;
};

const SPHERE_NAMES: Record<SphereId, string> = {
  biosphere: 'Biosphere',
  hydrosphere: 'Hydrosphere',
  atmosphere: 'Atmosphere',
  geosphere: 'Geosphere',
};

const SPHERE_EMOJIS: Record<SphereId, string> = {
  biosphere: '🌳',
  hydrosphere: '💧',
  atmosphere: '☁️',
  geosphere: '🪨',
};

export function EndScreen({ state, onReset }: Props) {
  const won = state.flags.won;
  const loc = LOCATIONS[state.location];
  const impactEntries = (Object.entries(state.sphereImpact) as [
    SphereId,
    number,
  ][]).sort(([, a], [, b]) => b - a);
  const totalImpact = impactEntries.reduce((sum, [, n]) => sum + n, 0);
  const top = impactEntries[0]?.[0];

  return (
    <div className="end-screen">
      <header>
        <h1>{won ? '🌅 Harvest Home' : '💀 Game Over'}</h1>
        <p className="subtitle">
          {won
            ? `You farmed ${state.totalYears} year${state.totalYears === 1 ? '' : 's'} in ${loc.name}.`
            : state.flags.gameOverReason === 'bankruptcy'
              ? `The bank foreclosed in week ${state.week} of year ${state.year}.`
              : `Your family went hungry too many weeks in a row.`}
        </p>
      </header>

      <section className="recap">
        <h2>Your environmental footprint</h2>
        <p>
          Over your time on this land, your decisions and the weather they
          provoked rippled through all four spheres. Here's how they tallied up:
        </p>
        <ul className="impact-list">
          {impactEntries.map(([sphere, count]) => {
            const pct = totalImpact > 0 ? Math.round((count / totalImpact) * 100) : 0;
            return (
              <li key={sphere}>
                <span className="impact-emoji">{SPHERE_EMOJIS[sphere]}</span>
                <span className="impact-name">{SPHERE_NAMES[sphere]}</span>
                <div className="impact-bar">
                  <div className="impact-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="impact-count">
                  {count} event{count === 1 ? '' : 's'} ({pct}%)
                </span>
              </li>
            );
          })}
        </ul>
        {top && totalImpact > 0 && (
          <p className="punchline">
            Your year{state.totalYears === 1 ? '' : 's'} hit the{' '}
            <b>{SPHERE_NAMES[top]}</b> the hardest. Think about why: what
            specific choices and weather events drove that?
          </p>
        )}
      </section>

      <button type="button" className="action-btn primary" onClick={onReset}>
        Play again
      </button>
    </div>
  );
}
