import type { SphereId, SphereTable as SphereTableData } from '../game/types';

const SPHERE_LABELS: Record<SphereId, { name: string; emoji: string; tint: string }> = {
  biosphere: { name: 'Biosphere', emoji: '🌳', tint: '#2f6f3a' },
  hydrosphere: { name: 'Hydrosphere', emoji: '💧', tint: '#1f6fb3' },
  atmosphere: { name: 'Atmosphere', emoji: '☁️', tint: '#7a8aa3' },
  geosphere: { name: 'Geosphere', emoji: '🪨', tint: '#7a5a36' },
};

type Props = {
  sphereTable: SphereTableData;
  affected?: SphereId[];
};

export function SphereTable({ sphereTable, affected }: Props) {
  const order: SphereId[] = ['biosphere', 'hydrosphere', 'atmosphere', 'geosphere'];
  const affectedSet = new Set(affected ?? order);
  return (
    <table className="sphere-table">
      <thead>
        <tr>
          <th>Sphere</th>
          <th>How it played into this event</th>
        </tr>
      </thead>
      <tbody>
        {order.map((s) => {
          const meta = SPHERE_LABELS[s];
          const isAffected = affectedSet.has(s);
          return (
            <tr key={s} className={isAffected ? 'sphere-row affected' : 'sphere-row'}>
              <td className="sphere-name" style={{ color: meta.tint }}>
                <span className="sphere-emoji">{meta.emoji}</span>
                {meta.name}
              </td>
              <td>{sphereTable[s]}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
