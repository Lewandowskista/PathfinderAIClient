export interface SkillData {
  id: string;
  name: string;
  keyAbility: "str" | "dex" | "con" | "int" | "wis" | "cha";
  trainedOnly: boolean;
  armorCheckPenalty: boolean;
}

export const SKILLS: SkillData[] = [
  { id: "acrobatics", name: "Acrobatics", keyAbility: "dex", trainedOnly: false, armorCheckPenalty: true },
  { id: "appraise", name: "Appraise", keyAbility: "int", trainedOnly: false, armorCheckPenalty: false },
  { id: "bluff", name: "Bluff", keyAbility: "cha", trainedOnly: false, armorCheckPenalty: false },
  { id: "climb", name: "Climb", keyAbility: "str", trainedOnly: false, armorCheckPenalty: true },
  { id: "craft", name: "Craft", keyAbility: "int", trainedOnly: false, armorCheckPenalty: false },
  { id: "diplomacy", name: "Diplomacy", keyAbility: "cha", trainedOnly: false, armorCheckPenalty: false },
  { id: "disable-device", name: "Disable Device", keyAbility: "dex", trainedOnly: true, armorCheckPenalty: true },
  { id: "disguise", name: "Disguise", keyAbility: "cha", trainedOnly: false, armorCheckPenalty: false },
  { id: "escape-artist", name: "Escape Artist", keyAbility: "dex", trainedOnly: false, armorCheckPenalty: true },
  { id: "fly", name: "Fly", keyAbility: "dex", trainedOnly: false, armorCheckPenalty: true },
  { id: "handle-animal", name: "Handle Animal", keyAbility: "cha", trainedOnly: true, armorCheckPenalty: false },
  { id: "heal", name: "Heal", keyAbility: "wis", trainedOnly: false, armorCheckPenalty: false },
  { id: "intimidate", name: "Intimidate", keyAbility: "cha", trainedOnly: false, armorCheckPenalty: false },
  { id: "knowledge-arcana", name: "Knowledge (Arcana)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-dungeoneering", name: "Knowledge (Dungeoneering)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-engineering", name: "Knowledge (Engineering)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-geography", name: "Knowledge (Geography)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-history", name: "Knowledge (History)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-local", name: "Knowledge (Local)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-nature", name: "Knowledge (Nature)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-nobility", name: "Knowledge (Nobility)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-planes", name: "Knowledge (Planes)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "knowledge-religion", name: "Knowledge (Religion)", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "linguistics", name: "Linguistics", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "perception", name: "Perception", keyAbility: "wis", trainedOnly: false, armorCheckPenalty: false },
  { id: "perform", name: "Perform", keyAbility: "cha", trainedOnly: false, armorCheckPenalty: false },
  { id: "profession", name: "Profession", keyAbility: "wis", trainedOnly: true, armorCheckPenalty: false },
  { id: "ride", name: "Ride", keyAbility: "dex", trainedOnly: false, armorCheckPenalty: true },
  { id: "sense-motive", name: "Sense Motive", keyAbility: "wis", trainedOnly: false, armorCheckPenalty: false },
  { id: "sleight-of-hand", name: "Sleight of Hand", keyAbility: "dex", trainedOnly: true, armorCheckPenalty: true },
  { id: "spellcraft", name: "Spellcraft", keyAbility: "int", trainedOnly: true, armorCheckPenalty: false },
  { id: "stealth", name: "Stealth", keyAbility: "dex", trainedOnly: false, armorCheckPenalty: true },
  { id: "survival", name: "Survival", keyAbility: "wis", trainedOnly: false, armorCheckPenalty: false },
  { id: "swim", name: "Swim", keyAbility: "str", trainedOnly: false, armorCheckPenalty: true },
  { id: "use-magic-device", name: "Use Magic Device", keyAbility: "cha", trainedOnly: true, armorCheckPenalty: false },
];
