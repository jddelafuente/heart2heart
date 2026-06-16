import { PROFILE_WEIGHTS } from "../config/gameConfig";
import type { RoundInput, TraitMap } from "../domain/types";
import { clamp } from "../utils/math";

export function calculateAC(input: RoundInput): number {
  const comfort = input.comfort ?? 3;
  const responseLength = input.responseLength ?? 3;

  const score = comfort * 20 * 0.6 + responseLength * 20 * 0.4;

  return clamp(Math.round(score));
}

export function calculateEV(input: RoundInput): number {
  const comfort = input.comfort ?? 3;
  const tension = input.tension ?? 3;
  const turnDurationSeconds = input.turnDurationSeconds ?? 90;

  let score = 0;

  score += (6 - comfort) * 10;
  score += tension * 10;
  score += input.changedTopic ? 20 : 0;
  score += input.shortAnswer ? 15 : 0;
  score += input.rushedRound ? 10 : 0;

  if (turnDurationSeconds < 20) {
    score += 20;
  } else if (turnDurationSeconds < 45) {
    score += 10;
  } else if (turnDurationSeconds < 90) {
    score += 5;
  } else if (turnDurationSeconds < 180) {
    score += 0;
  } else if (turnDurationSeconds < 300) {
    score -= 8;
  } else {
    score -= 12;
  }

  return clamp(Math.round(score));
}

export function calculateEF(input: RoundInput): number {
  const perceivedAccuracy = input.perceivedAccuracy ?? 5;
  const feelingHeard = input.feelingHeard ?? 3;
  const respectfulTone = input.respectfulTone ?? 3;

  const score =
    perceivedAccuracy * 10 * 0.4 +
    feelingHeard * 20 * 0.3 +
    respectfulTone * 20 * 0.3;

  return clamp(Math.round(score));
}

export function calculateProfileTotal(traits: TraitMap): number {
  const AC = traits.AC ?? 50;
  const EV = traits.EV ?? 50;
  const EF = traits.EF ?? 50;

  const total =
    PROFILE_WEIGHTS.AC * AC +
    PROFILE_WEIGHTS.EV_INVERTED * (100 - EV) +
    PROFILE_WEIGHTS.EF * EF;

  return clamp(Math.round(total));
}

export function updateTraits(previousTraits: TraitMap, input: RoundInput): TraitMap {
  const newTraits = {
    AC: calculateAC(input),
    EV: calculateEV(input),
    EF: calculateEF(input),
  };

  const updatedTraits = {
    AC: Math.round(((previousTraits.AC ?? 50) + newTraits.AC) / 2),
    EV: Math.round(((previousTraits.EV ?? 50) + newTraits.EV) / 2),
    EF: Math.round(((previousTraits.EF ?? 50) + newTraits.EF) / 2),
  };

  return {
    ...updatedTraits,
    total: calculateProfileTotal(updatedTraits),
  };
}