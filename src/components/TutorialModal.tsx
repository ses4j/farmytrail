type Props = {
  members: number;
  onClose: () => void;
};

export function TutorialModal({ members, onClose }: Props) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal tutorial-modal">
        <header className="modal-header">
          <h2>📖 How to play Farmy Trail</h2>
        </header>

        <section>
          <h3>The basics</h3>
          <ul>
            <li>
              You start in <b>late winter</b> (week 4). Most crops are out of
              season. Use this time for off-farm work, family time, and field
              maintenance.
            </li>
            <li>
              Press <b>End Turn (3 weeks)</b> to advance time. The 3-week turn
              applies irrigation, weather, growth, and family upkeep.
            </li>
            <li>
              The game ends when you win (survive your chosen number of years),
              go bankrupt, or have a week with no food.
            </li>
          </ul>
        </section>

        <section>
          <h3>Action Points (⚡ AP)</h3>
          <ul>
            <li>
              Each turn you have a budget of AP based on your household size and
              morale.
            </li>
            <li>
              Planting (1), harvesting (1), irrigation (0–3), and off-farm
              actions all spend AP.
            </li>
            <li>
              Unused AP is lost at end of turn. Low morale ({'<'}70) costs you
              AP next turn.
            </li>
          </ul>
        </section>

        <section>
          <h3>Irrigation strategy</h3>
          <ul>
            <li>
              Pick one of four plans each turn. <b>Skip</b> is free but risky in
              dry weather.
            </li>
            <li>
              <b>Drip</b> is efficient and easy on the Hydrosphere.{' '}
              <b>Flood</b> is fast but adds Hydrosphere impact and erodes soil
              slightly.
            </li>
          </ul>
        </section>

        <section>
          <h3>Feeding your household</h3>
          <ul>
            <li>
              Your family eats <b>{members} food unit{members === 1 ? '' : 's'}</b>{' '}
              every week. <b>One week of zero food = you lose.</b>
            </li>
            <li>
              Refill the pantry two ways:
              <ol>
                <li>
                  Harvest an edible crop (sweet corn, peaches, tomatoes,
                  etc.), then click <b>→ pantry +N</b> in the Inventory panel.
                  That moves the harvested units into the pantry, where the
                  family eats from them each week.
                </li>
                <li>
                  Open the <b>🏪 Market</b> and use the <b>Buy food</b> buttons
                  ($25 per unit).
                </li>
              </ol>
            </li>
            <li>
              You eat <b>{members}</b> per week because your household has{' '}
              <b>{members} member{members === 1 ? '' : 's'}</b>. Bigger
              household = more mouths to feed.
            </li>
          </ul>
        </section>

        <section>
          <h3>The four spheres</h3>
          <p>
            Whenever a disaster or bonus event hits, a modal explains the
            chain reaction through the Biosphere, Hydrosphere, Atmosphere, and
            Geosphere. The end-game recap will rank which sphere your farm
            affected most.
          </p>
        </section>

        <footer className="modal-footer">
          <button type="button" className="action-btn primary" onClick={onClose}>
            Got it — let's farm
          </button>
        </footer>
      </div>
    </div>
  );
}
