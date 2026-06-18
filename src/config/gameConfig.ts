import type { ResourceMap, TraitMap } from "../domain/types";

export const INITIAL_PLAYER_RESOURCES: ResourceMap = {
  score: 0,
  pathPieces: 0,
};

export const INITIAL_FAMILY_RESOURCES: ResourceMap = {
  score: 0,
};

export const INITIAL_PLAYER_TRAITS: TraitMap = {
  AC: 50, // Apertura comunicativa
  EV: 50, // Evitación
  EF: 50, // Empatía familiar
  total: 50,
};

export const WINNING_SCORE = 100;

export const PROFILE_WEIGHTS = {
  AC: 0.4,
  EV_INVERTED: 0.3,
  EF: 0.3,
};

export const PROFILE_THRESHOLDS = {
  LOW: 40,
  HIGH: 70,
};