import type { LocationId } from '../game/types';

type Props = {
  selected: LocationId;
  onSelect: (id: LocationId) => void;
};

type Pin = {
  id: string;
  name: string;
  x: number;
  y: number;
  picked: boolean;
  locationId?: LocationId;
};

/**
 * Pin positions are computed from each region's approximate lat/lng using a
 * near-equirectangular projection tuned to the Wikipedia world-map SVG:
 *
 *   x = 475 + lng × 2.64
 *   y = 304 − lat × 2.83
 *
 * (lng 0 = x 475, lat 0 = y 304; ±90° lat ≈ ±254 px from equator.)
 *
 * Coordinates were then nudged a touch to land on the actual country shape.
 */
const PINS: Pin[] = [
  // The three picked locations
  { id: 'california', name: 'California', x: 165, y: 215, picked: true, locationId: 'california' },
  { id: 'iowa', name: 'Iowa', x: 230, y: 200, picked: true, locationId: 'iowa' },
  { id: 'georgia', name: 'Georgia', x: 264, y: 225, picked: true, locationId: 'georgia' },
  // The places I considered
  { id: 'canadian-prairies', name: 'Canadian Prairies', x: 210, y: 170, picked: false },
  { id: 'southern-china', name: 'Southern China', x: 760, y: 245, picked: false },
  { id: 'argentina', name: 'Argentina', x: 330, y: 415, picked: false },
  { id: 'new-zealand', name: 'New Zealand', x: 905, y: 440, picked: false },
  { id: 'kenya', name: 'Kenya', x: 580, y: 320, picked: false },
  { id: 'colombia', name: 'Colombia', x: 290, y: 300, picked: false },
  { id: 'israel', name: 'Israel', x: 568, y: 225, picked: false },
  { id: 'ukraine', name: 'Ukraine', x: 555, y: 175, picked: false },
  { id: 'turkey', name: 'Turkey', x: 562, y: 205, picked: false },
];

const WORLD_VIEWBOX = '0 0 950 620';
const US_VIEWBOX = '100 120 270 170';

type ViewProps = {
  viewBox: string;
  pins: Pin[];
  pinRadius: number;
  labelFontSize: number;
  selected: LocationId;
  onSelect: (id: LocationId) => void;
};

function MapView({
  viewBox,
  pins,
  pinRadius,
  labelFontSize,
  selected,
  onSelect,
}: ViewProps) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="map-svg"
      role="img"
    >
      <image href="/world-map.svg" x="0" y="0" width="950" height="620" />
      {pins.map((p) => {
        const isSelected = p.picked && selected === p.locationId;
        const classes = [
          'map-pin-g',
          p.picked ? 'picked' : 'considered',
          isSelected ? 'selected' : '',
        ].join(' ');
        const handleClick = p.picked && p.locationId
          ? () => onSelect(p.locationId!)
          : undefined;
        const radius = p.picked ? pinRadius : pinRadius * 0.75;
        return (
          <g
            key={p.id}
            className={classes}
            onClick={handleClick}
            tabIndex={p.picked ? 0 : -1}
            role={p.picked ? 'button' : undefined}
            aria-label={p.picked ? `Select ${p.name}` : p.name}
          >
            <circle cx={p.x} cy={p.y} r={radius * 1.4} className="pin-halo" />
            <circle cx={p.x} cy={p.y} r={radius} className="pin-body-c" />
            <circle cx={p.x} cy={p.y} r={radius * 0.4} className="pin-dot-c" />
            <text
              x={p.x}
              y={p.y - radius - 2}
              textAnchor="middle"
              fontSize={labelFontSize}
              className="pin-text"
            >
              {p.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const CALIBRATION_NOTE = (
  <p className="map-calibration-note">
    Note: pin positions might be a little (or a lot) off from where the places
    actually are, I'm still calibrating them.
  </p>
);

export function WorldMap({ selected, onSelect }: Props) {
  return (
    <figure className="map-card map-world">
      <figcaption>All of the Locations I considered:</figcaption>
      {CALIBRATION_NOTE}
      <MapView
        viewBox={WORLD_VIEWBOX}
        pins={PINS}
        pinRadius={9}
        labelFontSize={14}
        selected={selected}
        onSelect={onSelect}
      />
    </figure>
  );
}

export function USMap({ selected, onSelect }: Props) {
  const pickedPins = PINS.filter((p) => p.picked);
  return (
    <div className="us-map">
      <div className="us-map-row">
        <img
          src="/us-flag.svg"
          alt="United States flag"
          className="us-flag"
        />
        <figure className="map-card us-zoomed">
          <figcaption>The three locations to choose from.</figcaption>
          {CALIBRATION_NOTE}
          <MapView
            viewBox={US_VIEWBOX}
            pins={pickedPins}
            pinRadius={3}
            labelFontSize={9}
            selected={selected}
            onSelect={onSelect}
          />
        </figure>
      </div>
    </div>
  );
}
