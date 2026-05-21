import { useState } from 'react';
import { CROPS } from '../game/data/crops';
import { LOCATIONS } from '../game/data/locations';
import type { CropId, State } from '../game/types';

type Props = {
  state: State;
  onApply: (patch: {
    money?: number;
    morale?: number;
    foodStores?: number;
    actionPoints?: number;
    seeds?: Partial<Record<CropId, number>>;
    harvest?: Partial<Record<CropId, number>>;
  }) => void;
  onClose: () => void;
};

export function DebugModal({ state, onApply, onClose }: Props) {
  const [money, setMoney] = useState(String(state.money));
  const [morale, setMorale] = useState(String(state.family.morale));
  const [food, setFood] = useState(String(state.family.foodStores));
  const [ap, setAp] = useState(String(state.actionPoints));
  const loc = LOCATIONS[state.location];
  const [seeds, setSeeds] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      loc.availableCrops.map((cid) => [cid, String(state.inventory.seeds[cid] ?? 0)]),
    ),
  );
  const [harvest, setHarvest] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      loc.availableCrops.map((cid) => [cid, String(state.inventory.harvest[cid] ?? 0)]),
    ),
  );

  function parseNonNeg(s: string, fallback: number): number {
    const n = Number(s);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.floor(n));
  }
  function parseSigned(s: string, fallback: number): number {
    const n = Number(s);
    if (!Number.isFinite(n)) return fallback;
    return Math.floor(n);
  }

  function applyAll() {
    const patch: Parameters<typeof onApply>[0] = {
      money: parseSigned(money, state.money),
      morale: parseNonNeg(morale, state.family.morale),
      foodStores: parseSigned(food, state.family.foodStores),
      actionPoints: parseNonNeg(ap, state.actionPoints),
      seeds: Object.fromEntries(
        Object.entries(seeds).map(([cid, v]) => [cid, parseNonNeg(v, 0)]),
      ) as Partial<Record<CropId, number>>,
      harvest: Object.fromEntries(
        Object.entries(harvest).map(([cid, v]) => [cid, parseNonNeg(v, 0)]),
      ) as Partial<Record<CropId, number>>,
    };
    onApply(patch);
    onClose();
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal debug-modal">
        <header className="modal-header">
          <h2>🛠️ Debug — Edit State</h2>
        </header>
        <p className="muted">
          For testing only. Set values directly without spending action points.
        </p>

        <section className="debug-grid">
          <label>
            Cash ($)
            <input value={money} onChange={(e) => setMoney(e.target.value)} />
          </label>
          <label>
            Food stores
            <input value={food} onChange={(e) => setFood(e.target.value)} />
          </label>
          <label>
            Morale (0-100)
            <input value={morale} onChange={(e) => setMorale(e.target.value)} />
          </label>
          <label>
            Action points
            <input value={ap} onChange={(e) => setAp(e.target.value)} />
          </label>
        </section>

        <section>
          <h3>Seeds</h3>
          <div className="debug-grid">
            {loc.availableCrops.map((cid) => (
              <label key={cid}>
                {CROPS[cid].emoji} {CROPS[cid].name}
                <input
                  value={seeds[cid] ?? '0'}
                  onChange={(e) =>
                    setSeeds((prev) => ({ ...prev, [cid]: e.target.value }))
                  }
                />
              </label>
            ))}
          </div>
        </section>

        <section>
          <h3>Harvested</h3>
          <div className="debug-grid">
            {loc.availableCrops.map((cid) => (
              <label key={cid}>
                {CROPS[cid].emoji} {CROPS[cid].name}
                <input
                  value={harvest[cid] ?? '0'}
                  onChange={(e) =>
                    setHarvest((prev) => ({ ...prev, [cid]: e.target.value }))
                  }
                />
              </label>
            ))}
          </div>
        </section>

        <footer className="modal-footer">
          <button type="button" className="action-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="action-btn primary" onClick={applyAll}>
            Apply
          </button>
        </footer>
      </div>
    </div>
  );
}
