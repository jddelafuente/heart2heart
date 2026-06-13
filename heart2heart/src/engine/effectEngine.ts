import type { Effect, GameSession, Player } from "../domain/types";

function applyValue(currentValue: number, operation: string, value: number): number {
  if (operation === "set") {
    return Math.max(0, value);
  }

  return Math.max(0, currentValue + value);
}

function updatePlayerResource(player: Player, effect: Effect): Player {
  const currentValue = player.resources[effect.resource] ?? 0;

  return {
    ...player,
    resources: {
      ...player.resources,
      [effect.resource]: applyValue(
        currentValue,
        effect.operation,
        effect.value
      ),
    },
  };
}

function updateFamilyResource(session: GameSession, effect: Effect): GameSession {
  const currentValue = session.familyResources[effect.resource] ?? 0;

  return {
    ...session,
    familyResources: {
      ...session.familyResources,
      [effect.resource]: applyValue(
        currentValue,
        effect.operation,
        effect.value
      ),
    },
  };
}

export function applyEffect(
  session: GameSession,
  effect: Effect,
  activePlayerId: string
): GameSession {
  if (effect.target === "family") {
    return updateFamilyResource(session, effect);
  }

  if (effect.target === "activePlayer") {
    return {
      ...session,
      players: session.players.map((player) =>
        player.id === activePlayerId
          ? updatePlayerResource(player, effect)
          : player
      ),
    };
  }

  if (effect.target === "allPlayers") {
    return {
      ...session,
      players: session.players.map((player) =>
        updatePlayerResource(player, effect)
      ),
    };
  }

  return session;
}

export function applyEffects(
  session: GameSession,
  effects: Effect[],
  activePlayerId: string
): GameSession {
  let updatedSession = session;

  for (const effect of effects) {
    updatedSession = applyEffect(updatedSession, effect, activePlayerId);
  }

  return updatedSession;
}