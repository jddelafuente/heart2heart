import { TOKENS } from "../content/tokens";
import { getProfileLevel, selectTokenForTurn } from "./tokenEngine";

import {
  INITIAL_FAMILY_RESOURCES,
  INITIAL_PLAYER_RESOURCES,
} from "../config/gameConfig";
import { CARDS } from "../content/cards";
import type {
  BoardCellType,
  CardOption,
  GameCard,
  GameSession,
  Player,
  PlayerRole,
  QuestionnaireAnswer,
  RoundInput,
  Token,
  TokenAssignment
} from "../domain/types";
import { createId } from "../utils/id";
import { applyEffects } from "./effectEngine";
import { updateTraits } from "./profileEngine";
import {
  calculateInitialCategoryScores,
  calculateInitialTraits,
} from "./questionnaireEngine";
import { selectActivityForCell } from "./cellActivityEngine";

export function createPlayer(input: {
  alias: string;
  role: PlayerRole;
  questionnaireAnswers?: QuestionnaireAnswer[];
}): Player {
  const answers = input.questionnaireAnswers ?? [];

  return {
    id: createId("player"),
    alias: input.alias,
    role: input.role,
    resources: { ...INITIAL_PLAYER_RESOURCES },
    traits: calculateInitialTraits(answers),
    categoryScores: calculateInitialCategoryScores(answers),
  };
}

export function createSession(
  playersInput: {
    alias: string;
    role: PlayerRole;
    questionnaireAnswers?: QuestionnaireAnswer[];
  }[]
): GameSession {
  const now = new Date().toISOString();

  return {
    id: createId("session"),
    createdAt: now,
    status: "active",
    roundNumber: 1,
    activePlayerIndex: 0,
    currentTurnStartedAt: now,
    players: playersInput.map(createPlayer),
    familyResources: { ...INITIAL_FAMILY_RESOURCES },
    history: [],
    currentAssignedTokenId: null,
    tokenAssignments: [],
    currentCellType: null,
currentDifficulty: null,
currentActivityId: null,
activityRounds: [],
    
  };
}

export function getActivePlayer(session: GameSession): Player {
  return session.players[session.activePlayerIndex];
}

export function getCardsByCategory(category: string): GameCard[] {
  return CARDS.filter((card) => card.category === category);
}

export function getFirstCardByCategory(category: string): GameCard | null {
  return getCardsByCategory(category)[0] ?? null;
}

export function getOptionById(card: GameCard, optionId: string): CardOption {
  const option = card.options.find((item) => item.id === optionId);

  if (!option) {
    throw new Error(`No existe la opción ${optionId}`);
  }

  return option;
}

function getTurnDurationSeconds(startedAt: string, endedAt: string): number {
  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();

  return Math.max(0, Math.round((end - start) / 1000));
}

function updatePlayer(session: GameSession, updatedPlayer: Player): GameSession {
  return {
    ...session,
    players: session.players.map((player) =>
      player.id === updatedPlayer.id ? updatedPlayer : player
    ),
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

export function selectCellForCurrentTurn(
  session: GameSession,
  cellType: BoardCellType
): GameSession {
  const activePlayer = getActivePlayer(session);
  const token = getCurrentAssignedToken(session);

  if (!token) {
    throw new Error(
      "No hay un token asignado para el turno actual."
    );
  }

  const result = selectActivityForCell({
    session,
    player: activePlayer,
    token,
    cellType,
  });

  return {
    ...session,
    currentCellType: cellType,
    currentDifficulty: result.difficulty,
    currentActivityId: result.activity.id,
  };
}




export function getCurrentAssignedToken(
  session: GameSession
): Token | null {
  if (!session.currentAssignedTokenId) {
    return null;
  }

  return (
    TOKENS.find(
      (token) =>
        token.id === session.currentAssignedTokenId
    ) ?? null
  );
}

export function assignTokenForCurrentTurn(
  session: GameSession
): {
  session: GameSession;
  token: Token;
  reasons: string[];
  profileLevel: "low" | "medium" | "high";
} {
  /*
   * Si la sesión fue recuperada o la pantalla se renderizó otra vez,
   * no asignamos un token diferente.
   */
  const existingToken = getCurrentAssignedToken(session);

  if (existingToken) {
    const activePlayer = getActivePlayer(session);

    return {
    session,
  token: existingToken,
  reasons: ["Token ya asignado a este turno."],
  profileLevel: getProfileLevel(activePlayer),
};
  }

  const activePlayer = getActivePlayer(session);
  const selection = selectTokenForTurn(
    session,
    activePlayer
  );

  if (!selection) {
    throw new Error(
      "No existen tokens compatibles y con contenido disponible."
    );
  }

  const assignment: TokenAssignment = {
    id: createId("tokenAssignment"),
    roundNumber: session.roundNumber,
    playerId: activePlayer.id,
    tokenId: selection.token.id,
    assignedAt: new Date().toISOString(),
  };

  const updatedSession: GameSession = {
    ...session,
    currentAssignedTokenId: selection.token.id,
    tokenAssignments: [
      ...(session.tokenAssignments ?? []),
      assignment,
    ],
  };

  return {
    session: updatedSession,
    token: selection.token,
    reasons: selection.reasons,
    profileLevel: selection.profileLevel,
  };
}





export function resolveCardOption(params: {
  session: GameSession;
  card: GameCard;
  optionId: string;
  roundInput?: RoundInput;
}) {
  const { session, card, optionId, roundInput = {} } = params;

  const activePlayer = getActivePlayer(session);
  const option = getOptionById(card, optionId);

  const turnEndedAt = new Date().toISOString();

  const turnDurationSeconds = getTurnDurationSeconds(
    session.currentTurnStartedAt,
    turnEndedAt
  );

  const roundInputWithTime: RoundInput = {
    ...roundInput,
    turnDurationSeconds,
  };

  const sessionAfterEffects = applyEffects(
    session,
    option.effects,
    activePlayer.id
  );

  const updatedActivePlayer = sessionAfterEffects.players.find(
    (player) => player.id === activePlayer.id
  );

  if (!updatedActivePlayer) {
    throw new Error("No se encontró el jugador activo.");
  }

  const playerWithUpdatedTraits: Player = {
    ...updatedActivePlayer,
    traits: updateTraits(updatedActivePlayer.traits, roundInputWithTime),
  };

  const sessionAfterTraits = updatePlayer(
    sessionAfterEffects,
    playerWithUpdatedTraits
  );

  const sessionWithHistory: GameSession = {
    ...sessionAfterTraits,
    history: [
      ...sessionAfterTraits.history,
      {
        roundNumber: session.roundNumber,
        activePlayerId: activePlayer.id,
        cardId: card.id,
        optionId: option.id,
        effects: option.effects,
        roundInput: roundInputWithTime,
        turnStartedAt: session.currentTurnStartedAt,
        turnEndedAt,
        turnDurationSeconds,
        createdAt: turnEndedAt,
      },
    ],
  };

  return {
    session: advanceTurn(sessionWithHistory),
    feedback: option.feedback ?? "",
    turnDurationSeconds,
  };
}
export function resetTurnTimer(session: GameSession): GameSession {
  return {
    ...session,
    currentTurnStartedAt: new Date().toISOString(),
  };
}