import { updateTraits } from "./profileEngine";


import {
  INITIAL_FAMILY_RESOURCES,
  INITIAL_PLAYER_RESOURCES,
} from "../config/gameConfig";
import { CARDS } from "../content/cards";
import type {
  CardOption,
  GameCard,
  GameSession,
  Player,
  PlayerRole,
  QuestionnaireAnswer,
  RoundInput,
} from "../domain/types";
import { createId } from "../utils/id";
import { applyEffects } from "./effectEngine";
import {
  calculateInitialCategoryScores,
  calculateInitialTraits,
} from "./questionnaireEngine";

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
  return {
    id: createId("session"),
    createdAt: new Date().toISOString(),
    status: "active",
    roundNumber: 1,
    activePlayerIndex: 0,
    players: playersInput.map(createPlayer),
    familyResources: { ...INITIAL_FAMILY_RESOURCES },
    history: [],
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

function advanceTurn(session: GameSession): GameSession {
  return {
    ...session,
    roundNumber: session.roundNumber + 1,
    activePlayerIndex:
      (session.activePlayerIndex + 1) % session.players.length,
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
  traits: updateTraits(updatedActivePlayer.traits, roundInput),
};

const sessionAfterTraits: GameSession = {
  ...sessionAfterEffects,
  players: sessionAfterEffects.players.map((player) =>
    player.id === playerWithUpdatedTraits.id ? playerWithUpdatedTraits : player
  ),
};
const sessionWithHistory: GameSession = {
  ...sessionAfterTraits,
    history: [
      ...sessionAfterEffects.history,
      {
        roundNumber: session.roundNumber,
        activePlayerId: activePlayer.id,
        cardId: card.id,
        optionId: option.id,
        effects: option.effects,
        roundInput,
        createdAt: new Date().toISOString(),
      },
    ],
  };

  return {
    session: advanceTurn(sessionWithHistory),
    feedback: option.feedback ?? "",
  };
}