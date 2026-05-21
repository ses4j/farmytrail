import { useState } from 'react';
import { ActionsPanel } from './components/ActionsPanel';
import { CropsInGroundList } from './components/CropsInGroundList';
import { DebugModal } from './components/DebugModal';
import { EndScreen } from './components/EndScreen';
import { EventLog } from './components/EventLog';
import { EventModal } from './components/EventModal';
import { FAQ } from './components/FAQ';
import { FamilyPanel } from './components/FamilyPanel';
import { FarmGrid } from './components/FarmGrid';
import { HeaderBar } from './components/HeaderBar';
import { HelpModal } from './components/HelpModal';
import { InventoryPanel } from './components/InventoryPanel';
import { IrrigationPanel } from './components/IrrigationPanel';
import { MarketModal } from './components/MarketModal';
import { SetupScreen } from './components/SetupScreen';
import { TileActionMenu } from './components/TileActionMenu';
import { TutorialModal } from './components/TutorialModal';
import { useGame } from './hooks/useGame';

export function App() {
  const { store, act } = useGame();
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [showMarket, setShowMarket] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [tutorialDismissed, setTutorialDismissed] = useState(false);

  if (store.status === 'setup' || !store.state) {
    return (
      <SetupScreen
        onStart={(location, totalYears, members, farmName, tutorialMode, playerName) =>
          act({
            type: 'START_GAME',
            location,
            totalYears,
            members,
            farmName,
            tutorialMode,
            playerName,
          })
        }
      />
    );
  }

  const state = store.state;

  if (store.status === 'ended') {
    return <EndScreen state={state} onReset={() => act({ type: 'RESET' })} />;
  }

  const tile = selectedTile !== null ? state.tiles[selectedTile] : null;

  return (
    <div className="game">
      <HeaderBar state={state} />

      <main className="game-main">
        <div className="grid-area">
          <FarmGrid
            state={state}
            selectedTile={selectedTile}
            onSelectTile={setSelectedTile}
          />
          {tile && (
            <TileActionMenu
              state={state}
              tile={tile}
              onPlant={(cid) => act({ type: 'PLANT', tileId: tile.id, cropId: cid })}
              onPlantAll={(cid) => act({ type: 'PLANT_ALL', cropId: cid })}
              onHarvest={() => {
                act({ type: 'HARVEST', tileId: tile.id });
                setSelectedTile(null);
              }}
              onClose={() => setSelectedTile(null)}
            />
          )}
        </div>

        <aside className="side-panels">
          <FamilyPanel state={state} onOpenMarket={() => setShowMarket(true)} />
          <IrrigationPanel
            state={state}
            onSelect={(strategy) => act({ type: 'SELECT_IRRIGATION', strategy })}
          />
          <ActionsPanel
            state={state}
            onWorkOffFarm={() => act({ type: 'WORK_OFF_FARM' })}
            onFamilyTime={() => act({ type: 'FAMILY_TIME' })}
            onFieldMaintenance={() => act({ type: 'FIELD_MAINTENANCE' })}
          />
          <InventoryPanel
            state={state}
            onSell={(cid) => act({ type: 'SELL_HARVEST', cropId: cid, qty: 1 })}
            onEat={(cid) => act({ type: 'EAT_HARVEST', cropId: cid, qty: 1 })}
          />
          <CropsInGroundList state={state} onSelectTile={setSelectedTile} />
        </aside>
      </main>

      <EventLog state={state} />

      <footer className="game-footer">
        <button
          type="button"
          className="action-btn primary end-turn-btn"
          onClick={() => act({ type: 'END_TURN' })}
          disabled={state.pendingEvent !== null}
        >
          End Turn (3 weeks) →
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={() => setShowMarket(true)}
        >
          🏪 Market
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={() => setShowHelp(true)}
        >
          ❓ The 4 Spheres
        </button>
        <button
          type="button"
          className="action-btn debug-btn"
          onClick={() => setShowDebug(true)}
          title="Debug — edit state directly"
        >
          🛠️ Debug
        </button>
      </footer>

      <FAQ className="ingame-faq" />

      {state.pendingEvent && (
        <EventModal
          eventId={state.pendingEvent}
          onDismiss={() => act({ type: 'DISMISS_EVENT' })}
        />
      )}
      {showMarket && (
        <MarketModal
          state={state}
          onBuySeed={(cid, qty) => act({ type: 'BUY_SEED', cropId: cid, qty })}
          onSell={(cid, qty) => act({ type: 'SELL_HARVEST', cropId: cid, qty })}
          onBuyFood={(weeks) => act({ type: 'BUY_FOOD', weeks })}
          onClose={() => setShowMarket(false)}
        />
      )}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {state.tutorialMode && !tutorialDismissed && !state.pendingEvent && (
        <TutorialModal
          members={state.family.members}
          onClose={() => setTutorialDismissed(true)}
        />
      )}
      {showDebug && (
        <DebugModal
          state={state}
          onApply={(patch) => act({ type: 'DEBUG_SET', patch })}
          onClose={() => setShowDebug(false)}
        />
      )}
    </div>
  );
}
