import { CROPS } from '../game/data/crops';
import type { State } from '../game/types';

type Props = {
  state: State;
  onSelectTile: (tileId: number) => void;
};

export function CropsInGroundList({ state, onSelectTile }: Props) {
  const planted = state.tiles.filter((t) => t.crop);
  return (
    <section className="panel crops-in-ground">
      <h3>🌱 In the ground</h3>
      {planted.length === 0 && <p className="empty">Nothing planted yet.</p>}
      <ul className="ig-list">
        {planted.map((t) => {
          const crop = t.crop ? CROPS[t.crop] : null;
          if (!crop) return null;
          return (
            <li key={t.id}>
              <button
                type="button"
                className="ig-row"
                onClick={() => onSelectTile(t.id)}
              >
                <span>{crop.emoji}</span>
                <span className="name">{crop.name}</span>
                <span className="tile-tag">#{t.id + 1}</span>
                <div className="bar mini">
                  <div className="bar-fill bar-growth" style={{ width: `${t.growth}%` }} />
                </div>
                {t.ready && <span className="ready-tag">ready</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
