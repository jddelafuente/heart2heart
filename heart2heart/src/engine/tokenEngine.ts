import { TOKENS } from "../content/tokens";
import type { Player, Token } from "../domain/types";

export function getRecommendedTokens(player: Player, limit = 3): Token[] {
  const sortedTokens = [...TOKENS].sort((a, b) => {
    const scoreA = player.categoryScores[a.category] ?? 0;
    const scoreB = player.categoryScores[b.category] ?? 0;

    return scoreB - scoreA;
  });

  return sortedTokens.slice(0, limit);
}