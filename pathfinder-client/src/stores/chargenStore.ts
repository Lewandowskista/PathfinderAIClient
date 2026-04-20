import { create } from "zustand";
import { abilityModifier } from "@/lib/utils";

export interface AbilityScoreAllocation {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface RaceSelection {
  id: string;
  name: string;
  abilityMods: Partial<AbilityScoreAllocation>;
}

export interface ClassSelection {
  id: string;
  name: string;
  hitDie: number;
  skillPoints: number;
  classSkills: string[];
}

export interface SkillAllocation {
  skillId: string;
  ranks: number;
}

export interface CharacterBuild {
  name: string;
  race: RaceSelection;
  class: ClassSelection;
  baseScores: AbilityScoreAllocation;
  finalScores: AbilityScoreAllocation;
  skills: SkillAllocation[];
  feats: string[];
  traits: string[];
  equipment: string[];
  gold: number;
}

const DEFAULT_SCORES: AbilityScoreAllocation = {
  str: 10,
  dex: 10,
  con: 10,
  int: 10,
  wis: 10,
  cha: 10,
};

// 20-point buy cost table
const POINT_BUY_COST: Record<number, number> = {
  7: -4, 8: -2, 9: -1, 10: 0, 11: 1, 12: 2, 13: 3, 14: 5, 15: 7, 16: 10, 17: 13, 18: 17,
};

function calcPointsSpent(scores: AbilityScoreAllocation): number {
  return Object.values(scores).reduce(
    (sum, v) => sum + (POINT_BUY_COST[v] ?? 0),
    0
  );
}

interface ChargenState {
  currentStep: number;
  characterName: string;
  race: RaceSelection | null;
  selectedClass: ClassSelection | null;
  baseScores: AbilityScoreAllocation;
  skills: SkillAllocation[];
  feats: string[];
  traits: string[];
  equipment: string[];
  gold: number;

  // Computed
  finalScores: () => AbilityScoreAllocation;
  pointsSpent: () => number;
  pointsRemaining: () => number;
  skillRanksUsed: () => number;
  maxSkillRanks: () => number;

  // Mutators
  setStep: (step: number) => void;
  setCharacterName: (name: string) => void;
  setRace: (race: RaceSelection) => void;
  setClass: (cls: ClassSelection) => void;
  setScore: (ability: keyof AbilityScoreAllocation, value: number) => void;
  setSkillRanks: (skillId: string, ranks: number) => void;
  toggleFeat: (featId: string) => void;
  toggleTrait: (traitId: string) => void;
  toggleEquipment: (itemId: string) => void;
  setGold: (gold: number) => void;
  reset: () => void;
  toCharacterBuild: () => CharacterBuild | null;
}

const POINT_BUY_TOTAL = 20;

export const useChargenStore = create<ChargenState>((set, get) => ({
  currentStep: 0,
  characterName: "",
  race: null,
  selectedClass: null,
  baseScores: { ...DEFAULT_SCORES },
  skills: [],
  feats: [],
  traits: [],
  equipment: [],
  gold: 0,

  finalScores: () => {
    const { race, baseScores } = get();
    if (!race) return { ...baseScores };
    return {
      str: baseScores.str + (race.abilityMods.str ?? 0),
      dex: baseScores.dex + (race.abilityMods.dex ?? 0),
      con: baseScores.con + (race.abilityMods.con ?? 0),
      int: baseScores.int + (race.abilityMods.int ?? 0),
      wis: baseScores.wis + (race.abilityMods.wis ?? 0),
      cha: baseScores.cha + (race.abilityMods.cha ?? 0),
    };
  },

  pointsSpent: () => calcPointsSpent(get().baseScores),
  pointsRemaining: () => POINT_BUY_TOTAL - calcPointsSpent(get().baseScores),

  skillRanksUsed: () => get().skills.reduce((sum, s) => sum + s.ranks, 0),

  maxSkillRanks: () => {
    const { selectedClass, finalScores } = get();
    if (!selectedClass) return 0;
    const intMod = abilityModifier(finalScores().int);
    return Math.max(1, selectedClass.skillPoints + intMod);
  },

  setStep: (currentStep) => set({ currentStep }),
  setCharacterName: (characterName) => set({ characterName }),
  setRace: (race) => set({ race }),
  setClass: (selectedClass) => set({ selectedClass, gold: selectedClass.hitDie * 10 }),

  setScore: (ability, value) =>
    set((state) => ({
      baseScores: { ...state.baseScores, [ability]: value },
    })),

  setSkillRanks: (skillId, ranks) =>
    set((state) => {
      const existing = state.skills.find((s) => s.skillId === skillId);
      if (existing) {
        return {
          skills: state.skills.map((s) =>
            s.skillId === skillId ? { ...s, ranks } : s
          ),
        };
      }
      return { skills: [...state.skills, { skillId, ranks }] };
    }),

  toggleFeat: (featId) =>
    set((state) => ({
      feats: state.feats.includes(featId)
        ? state.feats.filter((f) => f !== featId)
        : [...state.feats, featId],
    })),

  toggleTrait: (traitId) =>
    set((state) => ({
      traits: state.traits.includes(traitId)
        ? state.traits.filter((t) => t !== traitId)
        : [...state.traits, traitId],
    })),

  toggleEquipment: (itemId) =>
    set((state) => ({
      equipment: state.equipment.includes(itemId)
        ? state.equipment.filter((e) => e !== itemId)
        : [...state.equipment, itemId],
    })),

  setGold: (gold) => set({ gold }),

  reset: () =>
    set({
      currentStep: 0,
      characterName: "",
      race: null,
      selectedClass: null,
      baseScores: { ...DEFAULT_SCORES },
      skills: [],
      feats: [],
      traits: [],
      equipment: [],
      gold: 0,
    }),

  toCharacterBuild: () => {
    const { race, selectedClass, characterName, baseScores, skills, feats, traits, equipment, gold, finalScores } = get();
    if (!race || !selectedClass || !characterName) return null;
    return {
      name: characterName,
      race,
      class: selectedClass,
      baseScores,
      finalScores: finalScores(),
      skills,
      feats,
      traits,
      equipment,
      gold,
    };
  },
}));
