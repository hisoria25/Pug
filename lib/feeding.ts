// Daily-calorie / portion calculator for a pug.
// RER = 70 * (bodyweight_kg ^ 0.75), then a life-stage / neuter / activity factor.
// Ported from the web prototype; keep in sync with the vet-reviewed version.

import type { Tables } from './database.types';

type Pet = Pick<Tables<'pets'>, 'dob' | 'dob_is_estimate' | 'neutered'>;
type Food = Partial<Tables<'food_profiles'>> | null | undefined;

export type LifeStage = 'puppy' | 'adult' | 'senior';

export function ageMonths(dob: string | null): number | null {
  if (!dob) return null;
  const d = new Date(dob + 'T00:00:00');
  const now = new Date();
  let m = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  if (now.getDate() < d.getDate()) m--;
  return Math.max(0, m);
}

export function lifeStage(dob: string | null): LifeStage {
  const m = ageMonths(dob);
  if (m == null) return 'adult';
  if (m < 12) return 'puppy';
  return m >= 84 ? 'senior' : 'adult';
}

export interface FeedPlan {
  ready: boolean;
  currentKg: number | null;
  targetKg: number | null;
  basisKg?: number;
  rer?: number;
  factor?: number;
  factorNote?: string;
  kcalPerDay?: number;
  gramsPerDay?: number | null;
  meals?: number;
  gramsPerMeal?: number | null;
  treatKcal?: number;
}

export function feedPlan(pet: Pet, food: Food, latestWeightKg: number | null): FeedPlan {
  const target = food?.target_kg ?? null;
  const current = latestWeightKg ?? null;
  const weightLoss = food?.activity === 'weightloss';
  const basis = weightLoss ? target ?? current : current ?? target;
  if (!basis || basis <= 0) return { ready: false, currentKg: current, targetKg: target };

  const stage = lifeStage(pet.dob);
  const rer = 70 * Math.pow(basis, 0.75);

  let factor: number;
  let note: string;
  if (stage === 'puppy') {
    const m = ageMonths(pet.dob);
    if (m != null && m < 4) { factor = 3.0; note = 'puppy under 4 months'; }
    else { factor = 2.0; note = 'puppy 4–12 months'; }
  } else if (weightLoss) {
    factor = 1.0; note = 'weight-loss plan (resting energy for the goal weight)';
  } else {
    let base = pet.neutered ? 1.4 : 1.6;
    if (food?.activity === 'active') base = 1.8;
    else if (food?.activity === 'low') base = 1.3;
    if (stage === 'senior') base = Math.max(1.2, base - 0.2);
    factor = base;
    note = `${pet.neutered ? 'neutered ' : ''}${stage === 'senior' ? 'senior ' : ''}adult`;
  }

  const kcalPerDay = Math.round(rer * factor);
  const kcalPerKg = food?.kcal_per_kg ?? null;
  const gramsPerDay = kcalPerKg ? Math.round(kcalPerDay / (kcalPerKg / 1000)) : null;
  const meals = food?.meals_per_day ?? 2;

  return {
    ready: true,
    currentKg: current,
    targetKg: target,
    basisKg: Math.round(basis * 10) / 10,
    rer: Math.round(rer),
    factor,
    factorNote: note,
    kcalPerDay,
    gramsPerDay,
    meals,
    gramsPerMeal: gramsPerDay ? Math.round(gramsPerDay / meals) : null,
    treatKcal: Math.round(kcalPerDay * 0.1),
  };
}

/** Portion (g/day) for a given recipe energy, from a target calorie need. */
export function portionForRecipe(kcalPerDay: number, recipeKcalPerKg: number): number {
  return Math.round(kcalPerDay / (recipeKcalPerKg / 1000));
}
