import { LOCATIONS } from '../game/data/locations';
import { currentTemperature, seasonForWeek } from '../game/engine';
import type { State } from '../game/types';

type Props = { state: State };

export function HeaderBar({ state }: Props) {
  const loc = LOCATIONS[state.location];
  const season = seasonForWeek(state.week);
  const temp = currentTemperature(state.location, state.week);
  const weeksOfFood = Math.floor(state.family.foodStores / state.family.members);
  const foodLow = weeksOfFood < 2;
  return (
    <header className="header-bar">
      <div className="header-left">
        <h1>🌾 {state.farmName}</h1>
        <span className="player-tag">👤 {state.playerName}</span>
        <span className="location-tag">{loc.name}</span>
        <span className="season-pill" data-season={season}>
          {season}
        </span>
      </div>
      <div className="header-stats">
        <div className="stat">
          <span className="stat-label">Week</span>
          <span className="stat-value">{state.week} / 52</span>
        </div>
        <div className="stat">
          <span className="stat-label">Year</span>
          <span className="stat-value">{state.year} / {state.totalYears}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Temp</span>
          <span className="stat-value temp-value" title="Fahrenheit · Celsius · Kelvin">
            {temp.f}°F · {temp.c}°C · {temp.k}K
          </span>
        </div>
        <div className="stat stat-money">
          <span className="stat-label">Cash</span>
          <span className="stat-value">${state.money.toLocaleString()}</span>
        </div>
        <div className={`stat stat-food ${foodLow ? 'urgent' : ''}`}>
          <span className="stat-label">Food storage</span>
          <span className="stat-value">
            {state.family.foodStores} ({weeksOfFood}w)
          </span>
        </div>
        <div className="stat stat-ap">
          <span className="stat-label">Action Points</span>
          <span className="stat-value">
            ⚡ {state.actionPoints}/{state.actionPointsMax}
          </span>
        </div>
      </div>
    </header>
  );
}
