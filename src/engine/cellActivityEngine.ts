import { CELL_ACTIVITIES } from "../content/cellActivities";
import type {
  BoardCellType,
  CellActivity,
  DifficultyLevel,
  GameSession,
  Player,
  Token,
} from "../domain/types";

export function calculateActivityDifficulty(
  player: Player,
  token: Token
): DifficultyLevel {
  const AC = player.traits.AC ?? 50;
  const EV = player.traits.EV ?? 50;
  const EF = player.traits.EF ?? 50;
  const total = player.traits.total ?? 50;

  if (
    total < 45 ||
    AC < 40 ||
    EV >= 70 ||
    EF < 40
  ) {
    return "soft";
  }

  if (
    total >= 65 &&
    AC >= 60 &&
    EV <= 45 &&
    EF >= 55
  ) {
    return token.intensity;
  }

  return token.intensity === "deep"
    ? "medium"
    : token.intensity;
}

function getRecentlyUsedActivityIds(
  session: GameSession,
  limit = 3
): Set<string> {
  /*
   * En el MVP solo evitamos la actividad actual.
   * Después podemos guardar un historial formal de actividades.
   */
  const ids: string[] = [];

  if (session.currentActivityId) {
    ids.push(session.currentActivityId);
  }

  return new Set(ids.slice(-limit));
}

export function selectActivityForCell(input: {
  session: GameSession;
  player: Player;
  token: Token;
  cellType: BoardCellType;
}): {
  activity: CellActivity;
  difficulty: DifficultyLevel;
} {
  const difficulty = calculateActivityDifficulty(
    input.player,
    input.token
  );

  const compatibleActivities = CELL_ACTIVITIES.filter(
    (activity) =>
      activity.cellType === input.cellType &&
      activity.difficulty === difficulty
  );

  const recentIds = getRecentlyUsedActivityIds(input.session);

  const nonRepeated = compatibleActivities.filter(
    (activity) => !recentIds.has(activity.id)
  );

  const pool =
    nonRepeated.length > 0
      ? nonRepeated
      : compatibleActivities;

  if (pool.length === 0) {
    throw new Error(
      `No existen actividades para ${input.cellType} con dificultad ${difficulty}.`
    );
  }

  const randomIndex = Math.floor(
    Math.random() * pool.length
  );

  return {
    activity: pool[randomIndex],
    difficulty,
  };
}

export function getActivityById(
  activityId: string | null
): CellActivity | null {
  if (!activityId) {
    return null;
  }

  return (
    CELL_ACTIVITIES.find(
      (activity) => activity.id === activityId
    ) ?? null
  );
}