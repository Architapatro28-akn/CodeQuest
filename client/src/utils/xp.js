/**
 * Mirrors backend level formula: Level = floor(sqrt(totalXp / 100)) + 1
 */
export function getLevelProgress(totalXp = 0) {
  const safeXp = Math.max(0, Number(totalXp) || 0);
  const level = Math.floor(Math.sqrt(safeXp / 100)) + 1;
  const currentFloor = (level - 1) ** 2 * 100;
  const nextGoal = level ** 2 * 100;
  const span = nextGoal - currentFloor;
  const percent = Math.min(100, Math.round(((safeXp - currentFloor) / span) * 100));

  return { level, safeXp, currentFloor, nextGoal, percent };
}
