import { CARDS } from "../content/cards";
import { TOKENS } from "../content/tokens";
import type { GameSession, HistoryItem, Player, Token } from "../domain/types";

type TokenRecommendation = {
  token: Token;
  score: number;
  reasons: string[];
};

function getAvailableCategories(): Set<string> {
  return new Set(CARDS.map((card) => card.category));
}

function getPlayerHistory(session: GameSession, player: Player): HistoryItem[] {
  return session.history.filter((item) => item.activePlayerId === player.id);
}

function countCategoryUses(
  session: GameSession,
  player: Player,
  category: string
): number {
  const cardsById = new Map(CARDS.map((card) => [card.id, card]));

  return getPlayerHistory(session, player).filter((historyItem) => {
    const card = cardsById.get(historyItem.cardId);
    return card?.category === category;
  }).length;
}

function getAverageTurnDuration(
  session: GameSession,
  player: Player
): number | null {
  const playerHistory = getPlayerHistory(session, player);

  if (playerHistory.length === 0) {
    return null;
  }

  const totalSeconds = playerHistory.reduce(
    (sum, item) => sum + item.turnDurationSeconds,
    0
  );

  return Math.round(totalSeconds / playerHistory.length);
}

function getIntensityScore(token: Token, player: Player): number {
  const AC = player.traits.AC ?? 50;
  const EV = player.traits.EV ?? 50;
  const EF = player.traits.EF ?? 50;
  const total = player.traits.total ?? 50;

  if (token.intensity === "soft") {
    if (EV >= 70 || AC < 40) return 18;
    if (EV >= 55) return 10;
    return 4;
  }

  if (token.intensity === "medium") {
    if (total >= 45 && EV < 75) return 12;
    return 4;
  }

  if (token.intensity === "deep") {
    if (EV >= 65) return -25;
    if (AC < 45) return -18;
    if (EF >= 65 && total >= 60) return 16;
    if (total >= 55) return 8;
    return -8;
  }

  return 0;
}

function getTimeScore(
  token: Token,
  averageTurnDuration: number | null
): number {
  if (averageTurnDuration === null) {
    return 0;
  }

  if (averageTurnDuration < 30) {
    return token.intensity === "soft" ? 12 : -8;
  }

  if (averageTurnDuration < 60) {
    return token.intensity === "soft" ? 8 : 0;
  }

  if (averageTurnDuration >= 180) {
    return token.intensity === "deep" ? 8 : 2;
  }

  return 0;
}

function scoreToken(
  token: Token,
  session: GameSession,
  player: Player
): TokenRecommendation {
  const reasons: string[] = [];

  const categoryScore = player.categoryScores[token.category] ?? 0;
  let score = categoryScore * 10;

  if (categoryScore > 0) {
    reasons.push(`Categoría relevante por cuestionario: +${categoryScore * 10}`);
  }

  const intensityScore = getIntensityScore(token, player);
  score += intensityScore;

  if (intensityScore !== 0) {
    reasons.push(`Ajuste por perfil AC/EV/EF: ${intensityScore}`);
  }

  const averageTurnDuration = getAverageTurnDuration(session, player);
  const timeScore = getTimeScore(token, averageTurnDuration);
  score += timeScore;

  if (timeScore !== 0) {
    reasons.push(`Ajuste por tiempo promedio: ${timeScore}`);
  }

  const categoryUses = countCategoryUses(session, player, token.category);
  const repetitionPenalty = categoryUses * 12;
  score -= repetitionPenalty;

  if (repetitionPenalty > 0) {
    reasons.push(`Penalización por repetición: -${repetitionPenalty}`);
  }

  if (categoryUses === 0) {
    score += 6;
    reasons.push("Bonus por categoría no jugada: +6");
  }

  return {
    token,
    score,
    reasons,
  };
}

export function getRecommendedTokenRecommendations(
  session: GameSession,
  player: Player,
  limit = 3
): TokenRecommendation[] {
  const availableCategories = getAvailableCategories();

  const availableTokens = TOKENS.filter((token) =>
    availableCategories.has(token.category)
  );

  const recommendations = availableTokens
    .map((token) => scoreToken(token, session, player))
    .sort((a, b) => b.score - a.score);

  return recommendations.slice(0, limit);
}

export function getRecommendedTokens(
  session: GameSession,
  player: Player,
  limit = 3
): Token[] {
  return getRecommendedTokenRecommendations(session, player, limit).map(
    (recommendation) => recommendation.token
  );
}