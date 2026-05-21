type Props = {
  onClose: () => void;
};

export function HelpModal({ onClose }: Props) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal help-modal">
        <header className="modal-header">
          <h2>The Four Spheres of Earth</h2>
        </header>
        <p>
          The Earth system is often described as four interconnected "spheres."
          They are not separate — they constantly exchange matter and energy.
          Every farming decision ripples through all of them.
        </p>
        <dl className="sphere-defs">
          <dt>🌳 Biosphere</dt>
          <dd>
            All the living things — plants, animals, microbes, fungi. Includes
            your crops, the pollinators, the soil microbes, the pests, and your
            own family.
          </dd>
          <dt>💧 Hydrosphere</dt>
          <dd>
            All water on, under, and above the surface — rain, rivers, soil
            moisture, groundwater, the water in plant tissues, and water vapor.
          </dd>
          <dt>☁️ Atmosphere</dt>
          <dd>
            The gases surrounding Earth — weather, climate, wind, temperature,
            humidity, air pollution, and the greenhouse effect.
          </dd>
          <dt>🪨 Geosphere</dt>
          <dd>
            The solid earth — rock, soil, minerals. For a farmer, this is mostly
            about <em>topsoil</em>: the thin, fertile, hard-won layer where
            crops grow.
          </dd>
        </dl>
        <p>
          When you see an event modal, look for which sphere{' '}
          <em>started</em> the trouble, and which spheres carried it through.
          You will see the same chain again and again — that is the point.
        </p>
        <footer className="modal-footer">
          <button type="button" className="action-btn" onClick={onClose}>
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
