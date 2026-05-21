import { CROPS } from '../game/data/crops';
import { LOCATIONS } from '../game/data/locations';
import {
  AP_COST,
  WEEKS_PER_TURN,
  WEEKS_PER_YEAR,
  expectedWeeksToReady,
  seasonForWeek,
} from '../game/engine';
import type { CropId, State, Tile } from '../game/types';

type Props = {
  state: State;
  tile: Tile;
  onPlant: (cropId: CropId) => void;
  onPlantAll: (cropId: CropId) => void;
  onHarvest: () => void;
  onClose: () => void;
};

export function TileActionMenu({
  state,
  tile,
  onPlant,
  onPlantAll,
  onHarvest,
  onClose,
}: Props) {
  const loc = LOCATIONS[state.location];
  const weekOfYear = ((state.week - 1) % WEEKS_PER_YEAR) + 1;
  const season = seasonForWeek(state.week);
  const weeksLeft = expectedWeeksToReady(tile, season);
  const turnsLeft = weeksLeft !== null ? Math.ceil(weeksLeft / WEEKS_PER_TURN) : null;

  return (
    <div className="tile-action-menu" role="dialog" aria-label="Tile actions">
      <header className="menu-header">
        <h3>Tile #{tile.id + 1}</h3>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✕
        </button>
      </header>

      <div className="tile-stats">
        <div>
          <span className="stat-label">Soil health</span>
          <div className="bar">
            <div className="bar-fill bar-soil" style={{ width: `${tile.soilHealth}%` }} />
          </div>
          <span className="stat-value">{Math.round(tile.soilHealth)}/100</span>
        </div>
        <div>
          <span className="stat-label">Moisture</span>
          <div className="bar">
            <div className="bar-fill bar-water" style={{ width: `${tile.moisture}%` }} />
          </div>
          <span className="stat-value">{Math.round(tile.moisture)}/100</span>
        </div>
        {tile.crop && (
          <div>
            <span className="stat-label">Growth</span>
            <div className="bar">
              <div className="bar-fill bar-growth" style={{ width: `${tile.growth}%` }} />
            </div>
            <span className="stat-value">{Math.round(tile.growth)}/100</span>
          </div>
        )}
      </div>

      {tile.crop && !tile.ready && weeksLeft !== null && (
        <p className="grow-eta" title="Based on current moisture, soil, season, and average luck.">
          ⏱ Ready in ~<b>{weeksLeft}</b> week{weeksLeft === 1 ? '' : 's'}{' '}
          (~{turnsLeft} turn{turnsLeft === 1 ? '' : 's'})
        </p>
      )}

      {!tile.crop && (
        <div className="plant-list">
          <h4>Plant a crop ({AP_COST.plant} AP each)</h4>
          {loc.availableCrops.map((cid) => {
            const crop = CROPS[cid];
            const seeds = state.inventory.seeds[cid] ?? 0;
            const inSeason = crop.plantWeeks.includes(weekOfYear);
            const apOk = state.actionPoints >= AP_COST.plant;
            const disabled = seeds <= 0 || !inSeason || !apOk;
            return (
              <div key={cid} className="plant-row">
                <button
                  type="button"
                  className="plant-option"
                  disabled={disabled}
                  onClick={() => onPlant(cid)}
                  title={
                    !apOk
                      ? 'Not enough action points. End the turn to reset.'
                      : !inSeason
                        ? `${crop.name} is in season weeks ${crop.plantWeeks[0]}–${crop.plantWeeks[crop.plantWeeks.length - 1]}`
                        : seeds <= 0
                          ? 'No seeds. Buy some at the market.'
                          : `Plant ${crop.name} — grows in about ${crop.growWeeks} weeks under ideal conditions.`
                  }
                >
                  <span className="plant-emoji">{crop.emoji}</span>
                  <span className="plant-name">{crop.name}</span>
                  <span className="plant-grow-time">
                    {crop.growWeeks}w
                    {crop.isPerennial ? ' · perennial' : ''}
                  </span>
                  <span className="plant-seeds">×{seeds}</span>
                  {!inSeason && <span className="off-season">out of season</span>}
                </button>
                <button
                  type="button"
                  className="plant-all-btn"
                  disabled={disabled}
                  onClick={() => onPlantAll(cid)}
                  title={`Plant ${crop.name} on every empty tile until you run out of seeds, empty tiles, or AP.`}
                >
                  All
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tile.crop && tile.ready && (
        <button
          type="button"
          className="action-btn primary"
          onClick={onHarvest}
          disabled={state.actionPoints < AP_COST.harvest}
        >
          🧺 Harvest {CROPS[tile.crop].name} ({AP_COST.harvest} AP)
        </button>
      )}
      {tile.crop && !tile.ready && (
        <p className="tile-tip">
          Growing. Use the <b>Irrigation</b> panel below to keep moisture up.
        </p>
      )}
    </div>
  );
}
