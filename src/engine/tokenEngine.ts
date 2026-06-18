import { CARDS } from "../content/cards";
import { TOKENS } from "../content/tokens";
import type {
  GameSession,
  Player,
  Token,
  TokenAssignment,
} from "../domain/types";

export type ProfileLevel = "low" | "medium" | "high";

export interface ScoredToken {
  token: Token;
  score: number;
  reasons: string[];
}

export interface TokenSelectionResult {
  token: Token;
  score: number;
  reasons: string[];
  profileLevel: ProfileLevel;
}

const RANDOM_POOL_SIZE = 5;

function getAssignments(session: GameSession): TokenAssignment[] {
  // También funciona con sesiones antiguas guardadas antes de este cambio.
  return session.tokenAssignments ?? [];
}

function getAvailableCategories(): Set<string> {
  return new Set(CARDS.map((card) => card.category));
}

export function getProfileLevel(player: Player): ProfileLevel {
  const AC = player.traits.AC ?? 50;
  const EV = player.traits.EV ?? 50;
  const EF = player.traits.EF ?? 50;
  const total = player.traits.total ?? 50;

  const allowsDeepContent =
    total >= 65 &&
    AC >= 60 &&
    EV <= 45 &&
    EF >= 55;

  if (allowsDeepContent) {
    return "high";
  }

  const allowsMediumContent =
    total >= 45 &&
    AC >= 40 &&
    EV < 70;

  if (allowsMediumContent) {
    return "medium";
  }

  return "low";
}

function isIntensityAllowed(
  token: Token,
  profileLevel: ProfileLevel
): boolean {
  if (profileLevel === "low") {
    return token.intensity === "soft";
  }

  if (profileLevel === "medium") {
    return (
      token.intensity === "soft" ||
      token.intensity === "medium"
    );
  }

  return true;
}

function getPlayerAssignments(
  session: GameSession,
  player: Player
): TokenAssignment[] {
  return getAssignments(session).filter(
    (assignment) => assignment.playerId === player.id
  );
}

function countTokenUses(
  session: GameSession,
  player: Player,
  tokenId: string
): number {
  return getPlayerAssignments(session, player).filter(
    (assignment) => assignment.tokenId === tokenId
  ).length;
}

function countGlobalTokenUses(
  session: GameSession,
  tokenId: string
): number {
  return getAssignments(session).filter(
    (assignment) => assignment.tokenId === tokenId
  ).length;
}

function countCategoryUses(
  session: GameSession,
  player: Player,
  category: string
): number {
  const tokenById = new Map(
    TOKENS.map((token) => [token.id, token])
  );

  return getPlayerAssignments(session, player).filter(
    (assignment) =>
      tokenById.get(assignment.tokenId)?.category === category
  ).length;
}

function getRecentTokenIds(
  session: GameSession,
  player: Player,
  limit = 2
): Set<string> {
  const recentAssignments = getPlayerAssignments(session, player)
    .slice(-limit);

  return new Set(
    recentAssignments.map((assignment) => assignment.tokenId)
  );
}

function getAverageTurnDuration(
  session: GameSession,
  player: Player
): number | null {
  const durations = session.history
    .filter((item) => item.activePlayerId === player.id)
    .map((item) => item.turnDurationSeconds)
    .filter(
      (duration) =>
        typeof duration === "number" &&
        Number.isFinite(duration)
    );

  if (durations.length === 0) {
    return null;
  }

  const total = durations.reduce(
    (sum, duration) => sum + duration,
    0
  );

  return Math.round(total / durations.length);
}

function getIntensityScore(
  token: Token,
  profileLevel: ProfileLevel
): number {
  if (profileLevel === "low") {
    return token.intensity === "soft" ? 18 : -100;
  }

  if (profileLevel === "medium") {
    if (token.intensity === "medium") return 15;
    if (token.intensity === "soft") return 8;
    return -100;
  }

  if (token.intensity === "deep") return 16;
  if (token.intensity === "medium") return 10;

  return 4;
}

function getTimeScore(
  token: Token,
  averageTurnDuration: number | null
): number {
  if (averageTurnDuration === null) {
    return 0;
  }

  if (averageTurnDuration < 30) {
    if (token.intensity === "soft") return 12;
    if (token.intensity === "deep") return -20;

    return -5;
  }

  if (averageTurnDuration < 60) {
    if (token.intensity === "soft") return 8;
    if (token.intensity === "deep") return -10;

    return 0;
  }

  if (averageTurnDuration >= 180) {
    if (token.intensity === "deep") return 8;
    if (token.intensity === "medium") return 4;
  }

  return 0;
}

function scoreToken(
  token: Token,
  session: GameSession,
  player: Player,
  profileLevel: ProfileLevel
): ScoredToken {
  const reasons: string[] = [];

  const categoryScore =
    player.categoryScores[token.category] ?? 0;

  let score = categoryScore * 12;

  if (categoryScore > 0) {
    reasons.push(
      `Afinidad del cuestionario: +${categoryScore * 12}`
    );
  }

  const intensityScore = getIntensityScore(
    token,
    profileLevel
  );

  score += intensityScore;

  reasons.push(
    `Compatibilidad con perfil ${profileLevel}: ${
      intensityScore >= 0 ? "+" : ""
    }${intensityScore}`
  );

  const averageTurnDuration = getAverageTurnDuration(
    session,
    player
  );

  const timeScore = getTimeScore(
    token,
    averageTurnDuration
  );

  score += timeScore;

  if (timeScore !== 0) {
    reasons.push(
      `Ajuste por duración promedio: ${
        timeScore >= 0 ? "+" : ""
      }${timeScore}`
    );
  }

  const playerTokenUses = countTokenUses(
    session,
    player,
    token.id
  );

  const globalTokenUses = countGlobalTokenUses(
    session,
    token.id
  );

  const categoryUses = countCategoryUses(
    session,
    player,
    token.category
  );

  const exactTokenPenalty = playerTokenUses * 18;
  const categoryPenalty = categoryUses * 8;
  const globalPenalty = globalTokenUses * 4;

  score -= exactTokenPenalty;
  score -= categoryPenalty;
  score -= globalPenalty;

  if (exactTokenPenalty > 0) {
    reasons.push(
      `Token ya utilizado por el jugador: -${exactTokenPenalty}`
    );
  }

  if (categoryPenalty > 0) {
    reasons.push(
      `Categoría ya trabajada: -${categoryPenalty}`
    );
  }

  if (globalPenalty > 0) {
    reasons.push(
      `Token ya utilizado en la familia: -${globalPenalty}`
    );
  }

  if (playerTokenUses === 0) {
    score += 8;
    reasons.push("Token nuevo para el jugador: +8");
  }

  if (categoryUses === 0) {
    score += 5;
    reasons.push("Categoría nueva para el jugador: +5");
  }

  return {
    token,
    score,
    reasons,
  };
}

export function getTokenCandidates(
  session: GameSession,
  player: Player
): ScoredToken[] {
  const profileLevel = getProfileLevel(player);
  const availableCategories = getAvailableCategories();

  const compatibleTokens = TOKENS.filter(
    (token) =>
      availableCategories.has(token.category) &&
      isIntensityAllowed(token, profileLevel)
  );

  const recentTokenIds = getRecentTokenIds(
    session,
    player
  );

  /*
   * Evitamos repetir los últimos dos tokens si hay suficientes
   * alternativas. Si no las hay, volvemos a usar el conjunto completo.
   */
  const nonRecentTokens = compatibleTokens.filter(
    (token) => !recentTokenIds.has(token.id)
  );

  const tokensToScore =
    nonRecentTokens.length >= 3
      ? nonRecentTokens
      : compatibleTokens;

  return tokensToScore
    .map((token) =>
      scoreToken(token, session, player, profileLevel)
    )
    .sort((a, b) => b.score - a.score);
}

function selectWeightedCandidate(
  candidates: ScoredToken[]
): ScoredToken | null {
  if (candidates.length === 0) {
    return null;
  }

  /*
   * Solo entra al sorteo el grupo de mejores candidatos.
   * Por eso el resultado tiene azar, pero sigue siendo adaptativo.
   */
  const pool = candidates.slice(
    0,
    Math.min(RANDOM_POOL_SIZE, candidates.length)
  );

  const minimumScore = Math.min(
    ...pool.map((candidate) => candidate.score)
  );

  const weightedPool = pool.map((candidate) => {
    const normalizedScore =
      candidate.score - minimumScore + 1;

    return {
      candidate,
      weight: Math.pow(normalizedScore, 1.35),
    };
  });

  const totalWeight = weightedPool.reduce(
    (sum, item) => sum + item.weight,
    0
  );

  let randomValue = Math.random() * totalWeight;

  for (const item of weightedPool) {
    randomValue -= item.weight;

    if (randomValue <= 0) {
      return item.candidate;
    }
  }

  return weightedPool[weightedPool.length - 1].candidate;
}

export function selectTokenForTurn(
  session: GameSession,
  player: Player
): TokenSelectionResult | null {
  const profileLevel = getProfileLevel(player);
  const candidates = getTokenCandidates(session, player);
  const selectedCandidate =
    selectWeightedCandidate(candidates);

  if (!selectedCandidate) {
    return null;
  }

  return {
    token: selectedCandidate.token,
    score: selectedCandidate.score,
    reasons: selectedCandidate.reasons,
    profileLevel,
  };
}