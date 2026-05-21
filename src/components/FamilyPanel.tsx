import { moraleAPModifier } from '../game/engine';
import type { State } from '../game/types';

type Props = {
  state: State;
  onOpenMarket: () => void;
};

export function FamilyPanel({ state, onOpenMarket }: Props) {
  const { family } = state;
  const moraleClass =
    family.morale < 30 ? 'low' : family.morale > 70 ? 'high' : 'mid';
  const apMod = moraleAPModifier(family.morale);
  const weeksOfFood = Math.floor(family.foodStores / family.members);
  const hungerAlert = family.foodStores < family.members;
  const lowFood = weeksOfFood < 2 && !hungerAlert;

  return (
    <section className={`panel family-panel ${hungerAlert ? 'alert' : ''}`}>
      <h3>👨‍👩‍👧 Family</h3>
      {hungerAlert && (
        <div className="hunger-banner">
          ⚠️ <b>Not enough food for next week!</b> The family needs{' '}
          {family.members} units to eat. If they go a week with no food,{' '}
          <b>you lose</b>. Buy food at the market now.
          <button
            type="button"
            className="hunger-cta"
            onClick={onOpenMarket}
          >
            Open Market →
          </button>
        </div>
      )}
      {lowFood && !hungerAlert && (
        <div className="hunger-banner low">
          🟠 Food running low — only ~{weeksOfFood} week(s) left.
        </div>
      )}
      <div className="kv">
        <span>Members</span>
        <span>{family.members}</span>
      </div>
      <div
        className="kv"
        title={`Each week, your family eats ${family.members} food unit(s). Drops to zero = game over next week.`}
      >
        <span>Food storage</span>
        <span className={hungerAlert ? 'warn' : ''}>
          {family.foodStores} ({weeksOfFood}w)
        </span>
      </div>
      <div
        className="kv"
        title={
          apMod < 0
            ? `Low morale costs you ${-apMod} action point(s) per turn.`
            : 'Morale 70+ keeps your full AP cap.'
        }
      >
        <span>Morale</span>
        <span className={`morale-${moraleClass}`}>
          {family.morale}
          {apMod !== 0 && (
            <span className="ap-mod">
              {' '}
              ({apMod > 0 ? `+${apMod}` : apMod} AP)
            </span>
          )}
        </span>
      </div>
    </section>
  );
}
