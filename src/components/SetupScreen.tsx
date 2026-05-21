import { useState } from 'react';
import { LOCATIONS } from '../game/data/locations';
import { CROPS } from '../game/data/crops';
import {
  computeMaxAP,
  familyTimeCost,
  weeklyLivingCost,
} from '../game/engine';
import type { LocationId } from '../game/types';
import { FAQ } from './FAQ';
import { USMap, WorldMap } from './USMap';

type Props = {
  onStart: (
    location: LocationId,
    totalYears: 1 | 2 | 3,
    members: number,
    farmName: string,
    tutorialMode: boolean,
    playerName: string,
  ) => void;
};

const YEAR_TIME: Record<1 | 2 | 3, string> = {
  1: '~15 min',
  2: '~30 min',
  3: '~45 min',
};

export function SetupScreen({ onStart }: Props) {
  const [location, setLocation] = useState<LocationId>('iowa');
  const [totalYears, setTotalYears] = useState<1 | 2 | 3>(2);
  const [members, setMembers] = useState<number>(4);
  const [farmName, setFarmName] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [tutorialMode, setTutorialMode] = useState<boolean>(true);
  const loc = LOCATIONS[location];
  const projectedAP = computeMaxAP({ members, morale: 75 });

  const trimmedFarm = farmName.trim();
  const startFarm = trimmedFarm.length > 0 ? trimmedFarm : 'My Farm';
  const trimmedPlayer = playerName.trim();
  const startPlayer = trimmedPlayer.length > 0 ? trimmedPlayer : 'Farmer';

  return (
    <div className="setup-screen">
      <div className="setup-layout">
        <aside className="setup-side setup-side-left">
          <USMap selected={location} onSelect={setLocation} />
        </aside>
        <div className="setup-main">
          <header className="setup-header">
            <h1>🌾 Farmy Trail</h1>
            <p className="tagline">
              Like the Oregon Trail, but better. And not like the Oregon Trail.
            </p>
          </header>

      <section className="setup-section intro-section">
        <p>
          Everything about your farm relates to the environment, and all four
          spheres. In this game, you will explore how the effects of nature can
          shape the life of a farmer, and how farmers can shape the environment.
        </p>
      </section>

      <section className="setup-section">
        <h2>1. Your name &amp; farm name</h2>
        <div className="name-row">
          <label>
            <span className="muted">Your name</span>
            <input
              className="farm-name-input"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. Scott, Granny Mae, Pat"
              maxLength={30}
            />
          </label>
          <label>
            <span className="muted">Farm name</span>
            <input
              className="farm-name-input"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="e.g. Sunrise Acres, The Back Forty"
              maxLength={40}
            />
          </label>
        </div>
      </section>

      <section className="setup-section">
        <h2>2. Choose your farm location</h2>
        <div className="location-grid">
          {(Object.values(LOCATIONS) as typeof loc[]).map((l) => (
            <button
              key={l.id}
              className={`location-card ${l.id === location ? 'selected' : ''}`}
              onClick={() => setLocation(l.id)}
              type="button"
            >
              <h3>{l.name}</h3>
              <p className="flavor">{l.flavor}</p>
              <div className="crops-line">
                {l.availableCrops.map((cid) => (
                  <span key={cid} title={CROPS[cid].name}>
                    {CROPS[cid].emoji}
                  </span>
                ))}
              </div>
              <div className="meta">
                Soil: {l.soil.type} · Starting cash: ${l.startingMoney}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="setup-section">
        <h2>3. How big is your household?</h2>
        <p className="muted">
          More members = more workers (higher AP cap), but they cost more to
          feed and entertain.
        </p>
        <div className="years-row">
          {[2, 3, 4, 5, 6].map((m) => (
            <button
              key={m}
              type="button"
              className={`year-pill ${members === m ? 'selected' : ''}`}
              onClick={() => setMembers(m)}
            >
              {m} people
              <span className="sub">
                {2 + m} AP · {m} food/wk
              </span>
            </button>
          ))}
        </div>
        <div className="family-projection">
          <span>
            With <b>{members} members</b> + good morale you start with{' '}
            <b>⚡ {projectedAP} AP</b> per turn.{' '}
            <span className="muted">
              (AP = Action Points: your weekly work budget — planting, watering,
              and side jobs all cost AP.)
            </span>
          </span>
          <span>
            Weekly cost: <b>${weeklyLivingCost(members)}</b> · Family time:{' '}
            <b>${familyTimeCost(members)}</b> · Starting food:{' '}
            <b>{members * 14}</b>
          </span>
        </div>
      </section>

      <section className="setup-section">
        <h2>4. How many years will you farm?</h2>
        <div className="years-row">
          {[1, 2, 3].map((y) => (
            <button
              key={y}
              className={`year-pill ${totalYears === y ? 'selected' : ''}`}
              onClick={() => setTotalYears(y as 1 | 2 | 3)}
              type="button"
            >
              {y} year{y === 1 ? '' : 's'}
              <span className="sub">
                {y * 52} weeks · {YEAR_TIME[y as 1 | 2 | 3]}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="setup-section">
        <h2>5. Tutorial</h2>
        <label className="tutorial-toggle">
          <input
            type="checkbox"
            checked={tutorialMode}
            onChange={(e) => setTutorialMode(e.target.checked)}
          />
          <span>
            <b>Show tutorial tips</b> — recommended for first-time players. In-game
            hints will explain action points, irrigation, and the family panel.
          </span>
        </label>
      </section>

      <button
        className="start-button"
        type="button"
        onClick={() =>
          onStart(
            location,
            totalYears,
            members,
            startFarm,
            tutorialMode,
            startPlayer,
          )
        }
      >
        Start <b>{startFarm}</b> with {startPlayer} in {loc.name} →
      </button>

          <FAQ className="setup-section" />
        </div>
      </div>

      <section className="world-map-bottom">
        <WorldMap selected={location} onSelect={setLocation} />
      </section>
    </div>
  );
}
