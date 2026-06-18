export type ID = string;

export type PlayerRole = "hijo/a" | "madre/padre" | "otro";

export type ResourceKey = string;
export type TraitKey = string;

export type EffectTarget = "activePlayer" | "family" | "allPlayers";

export type EffectOperation = "add" | "set";

export interface ResourceMap {
  [key: ResourceKey]: number;
}

export interface TraitMap {
  [key: TraitKey]: number;
}

export interface Player {
  id: ID;
  alias: string;
  role: PlayerRole;
  resources: ResourceMap;
  traits: TraitMap;
  categoryScores: ResourceMap;
}

export interface Token {
  id: ID;
  name: string;
  category: string;
  intensity: "soft" | "medium" | "deep";
  description: string;
}

export interface TokenAssignment {
  id: ID;
  roundNumber: number;
  playerId: ID;
  tokenId: ID;
  assignedAt: string;
}

export interface Effect {
  target: EffectTarget;
  resource: ResourceKey;
  operation: EffectOperation;
  value: number;
  reason?: string;
}

export interface CardOption {
  id: ID;
  text: string;
  effects: Effect[];
  feedback?: string;
}

export interface GameCard {
  id: ID;
  type: "case" | "event" | "goodPractice" | "badPractice" | "bridgeQuestion"; // VERIFICAR
  category: string;
  title: string;
  prompt: string;
  question?: string;
  options: CardOption[];
  bridgeQuestion?: string;
}

export type BoardCellType =
  | "neutral"
  | "empathy"
  | "risk"
  | "strategy"
  | "trust";

  export type DifficultyLevel = "soft" | "medium" | "deep";

export type CellActivityType =
  | "trivia"
  | "groupGame"
  | "fortuneEvent"
  | "cyberCase"
  | "trustChallenge";

export interface CellActivity {
  id: ID;
  cellType: BoardCellType;
  activityType: CellActivityType;
  difficulty: DifficultyLevel;

  title: string;
  instructions: string;

  question?: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation?: string;

  effect?: {
    type:
      | "scoreBonus"
      | "scorePenalty"
      | "allowHelp"
      | "timeLimit"
      | "secondChance"
      | "placementRestriction"
      | "none";
    value?: number;
    description: string;
  };
}

export interface ActiveTurnActivity {
  activityId: ID;
  cellType: BoardCellType;
  difficulty: DifficultyLevel;
  startedAt: string;
}

export interface RoundInput {
  comfort?: number; // 1 a 5
  tension?: number; // 1 a 5
  responseLength?: number; // 1 a 5
  perceivedAccuracy?: number; // 0 a 10
  feelingHeard?: number; // 1 a 5
  respectfulTone?: number; // 1 a 5
  changedTopic?: boolean;
  shortAnswer?: boolean;
  rushedRound?: boolean;
  turnDurationSeconds?: number;
}

export interface HistoryItem {
  roundNumber: number;
  activePlayerId: ID;
  cardId: ID;
  optionId: ID;
  effects: Effect[];
  roundInput: RoundInput;
  createdAt: string;
  turnStartedAt: string;
  turnEndedAt: string;
  turnDurationSeconds: number;
}

export interface PeerRating {
  evaluatorPlayerId: ID;
  participation: number;
  listening: number;
  specialCriterion: number;
}

export interface ActivityRoundRecord {
  id: ID;
  roundNumber: number;
  activePlayerId: ID;
  effectDescription?: string;
scoreAdjustment?: number;
pieceThreshold?: number;

  tokenId: ID | null;
  cellType: BoardCellType | null;
  activityId: ID | null;

  durationSeconds: number;
  ratings: PeerRating[];

  participationAverage: number;
  listeningAverage: number;
  specialCriterionAverage: number;
  socialScore: number;
  profileScore: number;
  finalScore: number;

  pieceEarned: 0 | 1;

  traitsBefore: TraitMap;
  traitsAfter: TraitMap;

  createdAt: string;
}

export interface GameSession {
  id: ID;
  createdAt: string;
  status: "active" | "finished";
  roundNumber: number;
  activePlayerIndex: number;
  players: Player[];
  familyResources: ResourceMap;
  history: HistoryItem[];
  currentTurnStartedAt: string;
  currentAssignedTokenId: ID | null;
  tokenAssignments: TokenAssignment[];
  currentCellType: BoardCellType | null;
  currentDifficulty: DifficultyLevel | null;
  currentActivityId: ID | null;
  activityRounds?: ActivityRoundRecord[];
}

export interface QuestionnaireOption {
  id: string;
  text: string;
  categoryEffects: ResourceMap;
  traitEffects?: TraitMap;
}

export interface QuestionnaireQuestion {
  id: string;
  text: string;
  options: QuestionnaireOption[];
}

export interface QuestionnaireAnswer {
  questionId: string;
  optionId: string;
}