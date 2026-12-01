import { MissionDefinition } from '../../types/game';
import { MISSIONS_WORLD_1_TO_4 } from './world1to4';
import { MISSIONS_WORLD_5_TO_8 } from './world5to8';

export const ALL_MISSIONS: MissionDefinition[] = [
  ...MISSIONS_WORLD_1_TO_4,
  ...MISSIONS_WORLD_5_TO_8,
];

export function getMissionById(id: number): MissionDefinition | undefined {
  return ALL_MISSIONS.find((m) => m.id === id);
}

export function getMissionsForWorld(worldId: number): MissionDefinition[] {
  return ALL_MISSIONS.filter((m) => m.worldId === worldId).sort(
    (a, b) => a.orderInWorld - b.orderInWorld
  );
}
