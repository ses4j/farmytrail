import type { State } from '../game/types';
import { TileButton } from './TileButton';

type Props = {
  state: State;
  selectedTile: number | null;
  onSelectTile: (id: number | null) => void;
};

export function FarmGrid({ state, selectedTile, onSelectTile }: Props) {
  return (
    <div className="farm-grid" role="grid" aria-label="Farm tiles">
      {state.tiles.map((tile) => (
        <TileButton
          key={tile.id}
          tile={tile}
          selected={selectedTile === tile.id}
          onClick={() =>
            onSelectTile(selectedTile === tile.id ? null : tile.id)
          }
        />
      ))}
    </div>
  );
}
