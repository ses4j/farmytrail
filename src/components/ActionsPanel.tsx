import {
  AP_COST,
  FAMILY_TIME_MORALE,
  FIELD_MAINTENANCE_COST,
  FIELD_MAINTENANCE_SOIL,
  OFF_FARM_WORK_MORALE,
  OFF_FARM_WORK_PAY,
  familyTimeCost,
} from '../game/engine';
import type { State } from '../game/types';

type Props = {
  state: State;
  onWorkOffFarm: () => void;
  onFamilyTime: () => void;
  onFieldMaintenance: () => void;
};

export function ActionsPanel({
  state,
  onWorkOffFarm,
  onFamilyTime,
  onFieldMaintenance,
}: Props) {
  const ap = state.actionPoints;
  const familyCost = familyTimeCost(state.family.members);
  return (
    <section className="panel actions-panel">
      <h3>🛠️ Off-farm actions</h3>
      <ul className="action-list">
        <li>
          <button
            type="button"
            disabled={ap < AP_COST.workOffFarm}
            onClick={onWorkOffFarm}
            title={`Take a part-time job in town`}
          >
            <span className="emoji">💼</span>
            <span className="action-text">
              <b>Work in town</b>
              <span className="sub">
                +${OFF_FARM_WORK_PAY} · {OFF_FARM_WORK_MORALE} morale
              </span>
            </span>
            <span className="ap-tag">{AP_COST.workOffFarm} AP</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            disabled={ap < AP_COST.familyTime || state.money < familyCost}
            onClick={onFamilyTime}
            title={`-$${familyCost} (scales with ${state.family.members} family members)`}
          >
            <span className="emoji">🎲</span>
            <span className="action-text">
              <b>Family time</b>
              <span className="sub">
                -${familyCost} · +{FAMILY_TIME_MORALE} morale
              </span>
            </span>
            <span className="ap-tag">{AP_COST.familyTime} AP</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            disabled={
              ap < AP_COST.fieldMaintenance || state.money < FIELD_MAINTENANCE_COST
            }
            onClick={onFieldMaintenance}
            title="Tilling, composting, fence repair, cover-crop work — helps every tile's soil"
          >
            <span className="emoji">🚜</span>
            <span className="action-text">
              <b>Field maintenance</b>
              <span className="sub">
                -${FIELD_MAINTENANCE_COST} · +{FIELD_MAINTENANCE_SOIL} soil all
              </span>
            </span>
            <span className="ap-tag">{AP_COST.fieldMaintenance} AP</span>
          </button>
        </li>
      </ul>
    </section>
  );
}
