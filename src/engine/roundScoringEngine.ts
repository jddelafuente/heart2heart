import type {
  ActivityRoundRecord,
  GameSession,
  PeerRating,
  Player,
  TraitMap,
} from "../domain/types";
import { getActivityById } from "./cellActivityEngine";
import { createId } from "../utils/id";
import { clamp } from "../utils/math";

export interface RoundScoringSummary {
  activePlayerId: string;
  participationAverage: number;
  listeningAverage: number;
  specialCriterionAverage: number;
  socialScore: number;
  profileScore: number;
  finalScore: number;
  pieceEarned: 0 | 1;

  scoreAdjustment: number;
  pieceThreshold: number;
  effectDescription: string;
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function clampFivePointScale(value: number): number {
  return Math.max(1, Math.min(5, value));
}

function getActivePlayer(session: GameSession): Player {
  const player = session.players[session.activePlayerIndex];

  if (!player) {
    throw new Error("No se encontró el jugador activo.");
  }

  return player;
}

function calculateObservedTraits(
  ratings: PeerRating[],
  durationSeconds: number
): TraitMap {
  const participationAverage = average(
    ratings.map((rating) => rating.participation)
  );

  const listeningAverage = average(
    ratings.map((rating) => rating.listening)
  );

  const specialAverage = average(
    ratings.map((rating) => rating.specialCriterion)
  );

  const observedAC = clamp(participationAverage * 20);

  const observedEF = clamp(
    listeningAverage * 12 + specialAverage * 8
  );

  let durationAdjustment = 0;

  if (durationSeconds < 20) {
    durationAdjustment = 15;
  } else if (durationSeconds < 45) {
    durationAdjustment = 8;
  } else if (durationSeconds >= 180) {
    durationAdjustment = -6;
  }

  const observedEV = clamp(
    100 -
      participationAverage * 11 -
      listeningAverage * 7 +
      durationAdjustment
  );

  return {
    AC: Math.round(observedAC),
    EV: Math.round(observedEV),
    EF: Math.round(observedEF),
  };
}

function smoothTraits(
  previousTraits: TraitMap,
  observedTraits: TraitMap
): TraitMap {
  const AC = Math.round(
    (previousTraits.AC ?? 50) * 0.7 +
      (observedTraits.AC ?? 50) * 0.3
  );

  const EV = Math.round(
    (previousTraits.EV ?? 50) * 0.7 +
      (observedTraits.EV ?? 50) * 0.3
  );

  const EF = Math.round(
    (previousTraits.EF ?? 50) * 0.7 +
      (observedTraits.EF ?? 50) * 0.3
  );

  const total = Math.round(
    AC * 0.4 + (100 - EV) * 0.3 + EF * 0.3
  );

  return {
    AC: clamp(AC),
    EV: clamp(EV),
    EF: clamp(EF),
    total: clamp(total),
  };
}

function getActivityEffect(input: {
  session: GameSession;
  durationSeconds: number;
}): {
  scoreAdjustment: number;
  pieceThreshold: number;
  effectDescription: string;
} {
  const activity = getActivityById(
    input.session.currentActivityId ?? null
  );

  const effect = activity?.effect;

  let scoreAdjustment = 0;
  let pieceThreshold = 3.7;
  let effectDescription = "";

  if (!effect) {
    return {
      scoreAdjustment,
      pieceThreshold,
      effectDescription,
    };
  }

  effectDescription = effect.description;

  switch (effect.type) {
    case "scoreBonus":
      scoreAdjustment += effect.value ?? 0.25;
      break;

    case "scorePenalty":
      scoreAdjustment -= effect.value ?? 0.25;
      break;

    case "timeLimit": {
      const timeLimit = effect.value ?? 45;

      if (input.durationSeconds <= timeLimit) {
        scoreAdjustment += 0.15;
        effectDescription +=
          " El desafío se completó dentro del tiempo.";
      } else {
        scoreAdjustment -= 0.25;
        effectDescription +=
          " El desafío superó el límite de tiempo.";
      }

      break;
    }

    case "secondChance":
      pieceThreshold -= effect.value ?? 0.25;
      break;

    case "allowHelp":
    case "placementRestriction":
    case "none":
      break;
  }

  return {
    scoreAdjustment,
    pieceThreshold,
    effectDescription,
  };
}

function advanceTurn(session: GameSession): GameSession {
  return {
    ...session,
    roundNumber: session.roundNumber + 1,
    activePlayerIndex:
      (session.activePlayerIndex + 1) % session.players.length,
    currentTurnStartedAt: new Date().toISOString(),
    currentAssignedTokenId: null,
    currentCellType: null,
    currentDifficulty: null,
    currentActivityId: null,
  };
}

export function resolveActivityRound(input: {
  session: GameSession;
  ratings: PeerRating[];
  durationSeconds: number;
}): {
  session: GameSession;
  summary: RoundScoringSummary;
} {
  const { session, ratings, durationSeconds } = input;

  if (ratings.length === 0) {
    throw new Error(
      "Debe existir al menos una evaluación para terminar la ronda."
    );
  }

  const activePlayer = getActivePlayer(session);

  const participationAverage = average(
    ratings.map((rating) => rating.participation)
  );

  const listeningAverage = average(
    ratings.map((rating) => rating.listening)
  );

  const specialCriterionAverage = average(
    ratings.map((rating) => rating.specialCriterion)
  );

  const socialScore =
    participationAverage * 0.35 +
    listeningAverage * 0.35 +
    specialCriterionAverage * 0.3;

  const observedTraits = calculateObservedTraits(
    ratings,
    durationSeconds
  );

  const updatedTraits = smoothTraits(
    activePlayer.traits,
    observedTraits
  );

  const profileScore = updatedTraits.total ?? 50;
  const normalizedProfileScore = (profileScore / 100) * 5;

  const baseFinalScore =
    socialScore * 0.75 +
    normalizedProfileScore * 0.25;

  const activityEffect = getActivityEffect({
    session,
    durationSeconds,
  });

  const finalScore = clampFivePointScale(
    baseFinalScore + activityEffect.scoreAdjustment
  );

  const pieceEarned: 0 | 1 =
    finalScore >= activityEffect.pieceThreshold ? 1 : 0;

  const updatedPlayer: Player = {
    ...activePlayer,
    traits: updatedTraits,
    resources: {
      ...activePlayer.resources,
      pathPieces:
        (activePlayer.resources.pathPieces ?? 0) +
        pieceEarned,
    },
  };

  const record: ActivityRoundRecord = {
    id: createId("activityRound"),
    roundNumber: session.roundNumber,
    activePlayerId: activePlayer.id,

    tokenId: session.currentAssignedTokenId,
    cellType: session.currentCellType,
    activityId: session.currentActivityId,

    durationSeconds,
    ratings,

    participationAverage: roundToTwo(
      participationAverage
    ),
    listeningAverage: roundToTwo(listeningAverage),
    specialCriterionAverage: roundToTwo(
      specialCriterionAverage
    ),
    socialScore: roundToTwo(socialScore),
    profileScore: roundToTwo(profileScore),
    finalScore: roundToTwo(finalScore),

    pieceEarned,

    traitsBefore: { ...activePlayer.traits },
    traitsAfter: { ...updatedTraits },

    effectDescription: activityEffect.effectDescription,
    scoreAdjustment: activityEffect.scoreAdjustment,
    pieceThreshold: activityEffect.pieceThreshold,

    createdAt: new Date().toISOString(),
  };

  const updatedSession: GameSession = {
    ...session,
    players: session.players.map((player) =>
      player.id === updatedPlayer.id
        ? updatedPlayer
        : player
    ),
    activityRounds: [
      ...(session.activityRounds ?? []),
      record,
    ],
  };

  return {
    session: advanceTurn(updatedSession),
    summary: {
      activePlayerId: activePlayer.id,
      participationAverage: roundToTwo(
        participationAverage
      ),
      listeningAverage: roundToTwo(
        listeningAverage
      ),
      specialCriterionAverage: roundToTwo(
        specialCriterionAverage
      ),
      socialScore: roundToTwo(socialScore),
      profileScore: roundToTwo(profileScore),
      finalScore: roundToTwo(finalScore),
      pieceEarned,

      scoreAdjustment: roundToTwo(
        activityEffect.scoreAdjustment
      ),
      pieceThreshold: roundToTwo(
        activityEffect.pieceThreshold
      ),
      effectDescription:
        activityEffect.effectDescription,
    },
  };
}