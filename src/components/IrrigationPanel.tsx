import { AP_COST } from '../game/engine';
import type { IrrigationStrategy, State } from '../game/types';

type Props = {
  state: State;
  onSelect: (strategy: IrrigationStrategy) => void;
};

type Option = {
  id: IrrigationStrategy;
  name: string;
  emoji: string;
  blurb: string;
  cost: string;
  sphere: string;
};

const OPTIONS: Option[] = [
  {
    id: 'skip',
    name: 'Skip',
    emoji: '🚫',
    blurb: 'Rely on rain alone. Free.',
    cost: '0 AP · $0',
    sphere: 'No impact this turn.',
  },
  {
    id: 'targeted',
    name: 'Targeted (dry tiles)',
    emoji: '🚿',
    blurb: 'Water only planted tiles with moisture under 40.',
    cost: `${AP_COST.irrigation.targeted} AP · $25/tile`,
    sphere: 'Minimal hydrosphere draw.',
  },
  {
    id: 'drip',
    name: 'Drip irrigation',
    emoji: '💧',
    blurb: 'Efficient watering for every planted tile (+25 moisture).',
    cost: `${AP_COST.irrigation.drip} AP · $50 + $5/tile`,
    sphere: 'Hydrosphere-friendly.',
  },
  {
    id: 'flood',
    name: 'Flood irrigation',
    emoji: '🌊',
    blurb: 'Drench every tile (+50 moisture). Fast but wasteful.',
    cost: `${AP_COST.irrigation.flood} AP · $380`,
    sphere: 'Heavy hydrosphere hit. Slight erosion.',
  },
];

export function IrrigationPanel({ state, onSelect }: Props) {
  return (
    <section className="panel irrigation-panel">
      <h3>💦 Irrigation plan for this turn</h3>
      <div className="irr-grid">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`irr-option ${state.irrigation === opt.id ? 'selected' : ''}`}
            onClick={() => onSelect(opt.id)}
          >
            <div className="irr-head">
              <span className="irr-emoji">{opt.emoji}</span>
              <span className="irr-name">{opt.name}</span>
            </div>
            <p className="irr-blurb">{opt.blurb}</p>
            <p className="irr-cost">{opt.cost}</p>
            <p className="irr-sphere">{opt.sphere}</p>
          </button>
        ))}
      </div>

      <div className="irr-why">
        <h4>Why these trade-offs?</h4>
        <ul>
          <li>
            <b>🌊 Flood</b> is <b>fast</b> for the farmer — open the gates and
            water flows over the fields. <b>Low AP, high dollar cost</b>, and a
            lot of water is wasted (Hydrosphere hit, slight soil erosion).
          </li>
          <li>
            <b>💧 Drip</b> is <b>laborious</b> to set up — placing tubes by hand
            on each tile. <b>High AP, low dollar cost</b>, and almost no water
            is wasted (Hydrosphere-friendly).
          </li>
          <li>
            <b>🚿 Targeted</b> is the middle ground — you go around watering
            only tiles that need it.
          </li>
          <li>
            <b>🚫 Skip</b> costs nothing but only works when rain is enough.
          </li>
        </ul>
        <p className="irr-hint">
          AP is reserved at the moment you pick a strategy so you can't
          overspend. Switching to a cheaper option refunds the difference.
        </p>
      </div>
    </section>
  );
}
