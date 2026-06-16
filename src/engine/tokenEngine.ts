import { TOKENS } from "../content/tokens";
import type { Player, Token } from "../domain/types";
import { PROFILE_THRESHOLDS } from "../config/gameConfig";

export function getRecommendedTokens(player: Player, limit = 3): Token[] {
  // 1. Filtrar por dificultad psicológica (El verdadero motor adaptativo)
  const availableTokens = TOKENS.filter((token) => {
    const isTense = player.traits.EV > PROFILE_THRESHOLDS.HIGH; // Si hay mucha evitación (tensión)
    const isOpen = player.traits.AC > PROFILE_THRESHOLDS.HIGH;  // Si hay mucha apertura

    if (isTense && token.intensity === "deep") return false; // Bloquear temas densos si están tensos
    if (!isOpen && token.intensity === "deep") return false; // Solo temas profundos si hay confianza
    return true; // Si todo está normal, permite suaves y medios
  });

  // 2. Ordenar por los intereses del jugador (TikTok, Roblox, etc)
  const sortedTokens = availableTokens.sort((a, b) => {
    const scoreA = player.categoryScores[a.category] ?? 0;
    const scoreB = player.categoryScores[b.category] ?? 0;
    return scoreB - scoreA;
  });

  return sortedTokens.slice(0, limit);
}