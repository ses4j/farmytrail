import { CROPS } from '../game/data/crops';
import type { Tile } from '../game/types';

type Props = {
  tile: Tile;
  selected: boolean;
  onClick: () => void;
};

export function TileButton({ tile, selected, onClick }: Props) {
  const crop = tile.crop ? CROPS[tile.crop] : null;
  const moistureLevel =
    tile.moisture < 25 ? 'dry' : tile.moisture > 75 ? 'wet' : 'ok';
  const soilLevel =
    tile.soilHealth < 30 ? 'poor' : tile.soilHealth > 70 ? 'rich' : 'ok';

  return (
    <button
      type="button"
      className={`tile ${selected ? 'tile-selected' : ''} ${
        tile.ready ? 'tile-ready' : ''
      }`}
      data-soil={soilLevel}
      data-moisture={moistureLevel}
      onClick={onClick}
      title={
        crop
          ? `${crop.name} · ${Math.round(tile.growth)}% grown · soil ${Math.round(tile.soilHealth)} · moisture ${Math.round(tile.moisture)}`
          : `Empty · soil ${Math.round(tile.soilHealth)} · moisture ${Math.round(tile.moisture)}`
      }
    >
      <div className="tile-emoji">{crop ? crop.emoji : '🟫'}</div>
      {crop && (
        <div className="tile-growth-bar">
          <div
            className="tile-growth-fill"
            style={{ width: `${tile.growth}%` }}
          />
        </div>
      )}
      {tile.ready && <div className="tile-ready-badge">✓</div>}
    </button>
  );
}
