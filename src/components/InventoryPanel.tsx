import { CROPS } from '../game/data/crops';
import type { CropId, State } from '../game/types';

type Props = {
  state: State;
  onSell: (cropId: CropId) => void;
  onEat: (cropId: CropId) => void;
};

export function InventoryPanel({ state, onSell, onEat }: Props) {
  const seedEntries = Object.entries(state.inventory.seeds).filter(
    ([, n]) => (n ?? 0) > 0,
  ) as [CropId, number][];
  const harvestEntries = Object.entries(state.inventory.harvest).filter(
    ([, n]) => (n ?? 0) > 0,
  ) as [CropId, number][];

  return (
    <section className="panel inventory-panel">
      <h3>📦 Inventory</h3>
      <div className="inv-section">
        <h4>Seeds</h4>
        {seedEntries.length === 0 && <p className="empty">No seeds.</p>}
        <ul className="inv-list">
          {seedEntries.map(([cid, qty]) => (
            <li key={cid}>
              <span>{CROPS[cid].emoji}</span>
              <span className="name">{CROPS[cid].name}</span>
              <span className="qty">×{qty}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="inv-section">
        <h4>Harvested</h4>
        {harvestEntries.length === 0 && <p className="empty">No harvest yet.</p>}
        <ul className="inv-list">
          {harvestEntries.map(([cid, qty]) => {
            const crop = CROPS[cid];
            return (
              <li key={cid}>
                <span>{crop.emoji}</span>
                <span className="name">{crop.name}</span>
                <span className="qty">×{qty}</span>
                <div className="inv-actions">
                  <button
                    type="button"
                    onClick={() => onSell(cid)}
                    title={`Sell 1 for $${crop.sellPrice}`}
                  >
                    sell ${crop.sellPrice}
                  </button>
                  {crop.ediblePerUnit > 0 && (
                    <button
                      type="button"
                      onClick={() => onEat(cid)}
                      title={`Move 1 ${crop.name} into the family pantry (adds ${crop.ediblePerUnit} food unit${crop.ediblePerUnit === 1 ? '' : 's'})`}
                    >
                      → pantry +{crop.ediblePerUnit}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
