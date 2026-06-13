import { INITIAL_PLAYER_TRAITS } from "../config/gameConfig";
import { QUESTIONNAIRE } from "../content/questionnaire";
import type {
  QuestionnaireAnswer,
  ResourceMap,
  TraitMap,
} from "../domain/types";

function addToMap(base: ResourceMap, changes: ResourceMap = {}): ResourceMap {
  const updated = { ...base };

  for (const key of Object.keys(changes)) {
    updated[key] = (updated[key] ?? 0) + changes[key];
  }

  return updated;
}

function addToTraits(base: TraitMap, changes: TraitMap = {}): TraitMap {
  const updated = { ...base };

  for (const key of Object.keys(changes)) {
    updated[key] = Math.max(0, Math.min(100, (updated[key] ?? 0) + changes[key]));
  }

  return updated;
}

export function calculateInitialCategoryScores(
  answers: QuestionnaireAnswer[]
): ResourceMap {
  let categoryScores: ResourceMap = {};

  for (const answer of answers) {
    const question = QUESTIONNAIRE.find((item) => item.id === answer.questionId);
    const option = question?.options.find((item) => item.id === answer.optionId);

    if (!option) continue;

    categoryScores = addToMap(categoryScores, option.categoryEffects);
  }

  return categoryScores;
}

export function calculateInitialTraits(
  answers: QuestionnaireAnswer[]
): TraitMap {
  let traits: TraitMap = { ...INITIAL_PLAYER_TRAITS };

  for (const answer of answers) {
    const question = QUESTIONNAIRE.find((item) => item.id === answer.questionId);
    const option = question?.options.find((item) => item.id === answer.optionId);

    if (!option?.traitEffects) continue;

    traits = addToTraits(traits, option.traitEffects);
  }

  traits.total = Math.round(
    traits.AC * 0.4 + (100 - traits.EV) * 0.3 + traits.EF * 0.3
  );

  return traits;
}