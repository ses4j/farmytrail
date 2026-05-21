import { CROPS } from '../game/data/crops';
import { LOCATIONS } from '../game/data/locations';
import { FOOD_MARKET_PRICE_PER_WEEK } from '../game/engine';
import type { CropId, State } from '../game/types';

type Props = {
  state: State;
  onBuySeed: (cropId: CropId, qty: number) => void;
  onSell: (cropId: CropId, qty: number) => void;
  onBuyFood: (weeks: number) => void;
  onClose: () => void;
};

export function MarketModal({
  state,
  onBuySeed,
  onSell,
  onBuyFood,
  onClose,
}: Props) {
  const loc = LOCATIONS[state.location];
  const buyQuantities = [1, 5, 10];
  const foodQuantities = [1, 5, 10];

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal market-modal">
        <header className="modal-header">
          <h2>🏪 Market</h2>
          <span className="cash-tag">Cash: ${state.money.toLocaleString()}</span>
        </header>

        <section>
          <h3>🍞 Buy food (family rations)</h3>
          <p className="muted">
            ${FOOD_MARKET_PRICE_PER_WEEK} per week of food · 1 week ={' '}
            {state.family.members} unit(s) (one for each household member) ·
            You have <b>{state.family.foodStores}</b> in storage
          </p>
          <div className="food-buy-row">
            {foodQuantities.map((q) => {
              const cost = q * FOOD_MARKET_PRICE_PER_WEEK;
              const units = q * state.family.members;
              return (
                <button
                  key={q}
                  type="button"
                  disabled={state.money < cost}
                  onClick={() => onBuyFood(q)}
                  title={`Adds ${units} food units`}
                >
                  Buy {q} week{q === 1 ? '' : 's'} (${cost})
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h3>🌱 Buy seeds</h3>
          <table className="market-table">
            <thead>
              <tr>
                <th>Crop</th>
                <th>In stock</th>
                <th>Seed cost</th>
                <th>Buy</th>
              </tr>
            </thead>
            <tbody>
              {loc.availableCrops.map((cid) => {
                const crop = CROPS[cid];
                const have = state.inventory.seeds[cid] ?? 0;
                return (
                  <tr key={cid}>
                    <td>
                      <span className="emoji">{crop.emoji}</span> {crop.name}
                    </td>
                    <td>{have}</td>
                    <td>${crop.seedCost}</td>
                    <td className="qty-cell">
                      {buyQuantities.map((q) => {
                        const cost = q * crop.seedCost;
                        return (
                          <button
                            key={q}
                            type="button"
                            disabled={state.money < cost}
                            onClick={() => onBuySeed(cid, q)}
                            title={`Buy ${q} for $${cost}`}
                          >
                            ×{q}
                          </button>
                        );
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section>
          <h3>🧺 Sell harvest</h3>
          <table className="market-table">
            <thead>
              <tr>
                <th>Crop</th>
                <th>In stock</th>
                <th>Sell price</th>
                <th>Sell</th>
              </tr>
            </thead>
            <tbody>
              {loc.availableCrops.map((cid) => {
                const crop = CROPS[cid];
                const have = state.inventory.harvest[cid] ?? 0;
                return (
                  <tr key={cid}>
                    <td>
                      <span className="emoji">{crop.emoji}</span> {crop.name}
                    </td>
                    <td>{have}</td>
                    <td>${crop.sellPrice}</td>
                    <td className="qty-cell">
                      {buyQuantities.map((q) => (
                        <button
                          key={q}
                          type="button"
                          disabled={have < q}
                          onClick={() => onSell(cid, q)}
                          title={`Sell ${q} for $${q * crop.sellPrice}`}
                        >
                          ×{q}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={have <= 0}
                        onClick={() => onSell(cid, have)}
                        title={`Sell all ${have} for $${have * crop.sellPrice}`}
                      >
                        all
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <footer className="modal-footer">
          <button type="button" className="action-btn primary" onClick={onClose}>
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
