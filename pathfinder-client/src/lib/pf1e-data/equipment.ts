export type EquipmentCategory = "Weapon" | "Armor" | "Shield" | "Adventuring Gear" | "Tool";

export interface EquipmentData {
  id: string;
  name: string;
  category: EquipmentCategory;
  cost: number; // in gold pieces
  weight: number; // in pounds
  description: string;
  // Weapon properties
  damage?: string;
  damageType?: string;
  critical?: string;
  range?: number;
  // Armor properties
  acBonus?: number;
  maxDex?: number;
  checkPenalty?: number;
  arcaneFailure?: number;
  armorType?: "Light" | "Medium" | "Heavy";
}

export const EQUIPMENT: EquipmentData[] = [
  // Weapons
  { id: "longsword", name: "Longsword", category: "Weapon", cost: 15, weight: 4, description: "A standard-issue sword.", damage: "1d8", damageType: "S", critical: "19-20/×2" },
  { id: "shortsword", name: "Shortsword", category: "Weapon", cost: 10, weight: 2, description: "A light, quick blade.", damage: "1d6", damageType: "P", critical: "19-20/×2" },
  { id: "dagger", name: "Dagger", category: "Weapon", cost: 2, weight: 1, description: "A versatile light blade, can be thrown.", damage: "1d4", damageType: "P or S", critical: "19-20/×2", range: 10 },
  { id: "greataxe", name: "Greataxe", category: "Weapon", cost: 20, weight: 12, description: "A massive two-handed axe.", damage: "1d12", damageType: "S", critical: "×3" },
  { id: "greatsword", name: "Greatsword", category: "Weapon", cost: 50, weight: 8, description: "A massive two-handed sword.", damage: "2d6", damageType: "S", critical: "19-20/×2" },
  { id: "handaxe", name: "Handaxe", category: "Weapon", cost: 6, weight: 3, description: "A light axe.", damage: "1d6", damageType: "S", critical: "×3" },
  { id: "longbow", name: "Longbow", category: "Weapon", cost: 75, weight: 3, description: "A powerful bow for ranged attacks.", damage: "1d8", damageType: "P", critical: "×3", range: 100 },
  { id: "shortbow", name: "Shortbow", category: "Weapon", cost: 30, weight: 2, description: "A compact ranged weapon.", damage: "1d6", damageType: "P", critical: "×3", range: 60 },
  { id: "quarterstaff", name: "Quarterstaff", category: "Weapon", cost: 0, weight: 4, description: "A simple wooden staff.", damage: "1d6/1d6", damageType: "B", critical: "×2" },
  { id: "rapier", name: "Rapier", category: "Weapon", cost: 20, weight: 2, description: "A slender thrusting blade.", damage: "1d6", damageType: "P", critical: "18-20/×2" },
  { id: "scimitar", name: "Scimitar", category: "Weapon", cost: 15, weight: 4, description: "A curved slashing blade.", damage: "1d6", damageType: "S", critical: "18-20/×2" },
  { id: "crossbow-light", name: "Light Crossbow", category: "Weapon", cost: 35, weight: 4, description: "A compact crossbow.", damage: "1d8", damageType: "P", critical: "19-20/×2", range: 80 },
  // Armor
  { id: "padded-armor", name: "Padded Armor", category: "Armor", cost: 5, weight: 10, description: "Layered quilted cloth.", acBonus: 1, maxDex: 8, checkPenalty: 0, arcaneFailure: 5, armorType: "Light" },
  { id: "leather-armor", name: "Leather Armor", category: "Armor", cost: 10, weight: 15, description: "Hardened leather.", acBonus: 2, maxDex: 6, checkPenalty: 0, arcaneFailure: 10, armorType: "Light" },
  { id: "studded-leather", name: "Studded Leather", category: "Armor", cost: 25, weight: 20, description: "Leather reinforced with metal studs.", acBonus: 3, maxDex: 5, checkPenalty: -1, arcaneFailure: 15, armorType: "Light" },
  { id: "chain-shirt", name: "Chain Shirt", category: "Armor", cost: 100, weight: 25, description: "A shirt of interlocking metal rings.", acBonus: 4, maxDex: 4, checkPenalty: -2, arcaneFailure: 20, armorType: "Light" },
  { id: "scale-mail", name: "Scale Mail", category: "Armor", cost: 50, weight: 30, description: "Armor of metal scales.", acBonus: 5, maxDex: 3, checkPenalty: -4, arcaneFailure: 25, armorType: "Medium" },
  { id: "chainmail", name: "Chainmail", category: "Armor", cost: 150, weight: 40, description: "Full suit of interlocking rings.", acBonus: 6, maxDex: 2, checkPenalty: -5, arcaneFailure: 30, armorType: "Medium" },
  { id: "breastplate", name: "Breastplate", category: "Armor", cost: 200, weight: 30, description: "Solid chest protection.", acBonus: 6, maxDex: 3, checkPenalty: -4, arcaneFailure: 25, armorType: "Medium" },
  // Shields
  { id: "buckler", name: "Buckler", category: "Shield", cost: 5, weight: 5, description: "A small strapped shield.", acBonus: 1, checkPenalty: -1, arcaneFailure: 5 },
  { id: "light-wooden-shield", name: "Light Wooden Shield", category: "Shield", cost: 3, weight: 5, description: "A small wooden shield.", acBonus: 1, checkPenalty: -1, arcaneFailure: 5 },
  { id: "heavy-wooden-shield", name: "Heavy Wooden Shield", category: "Shield", cost: 7, weight: 10, description: "A sturdy wooden shield.", acBonus: 2, checkPenalty: -2, arcaneFailure: 15 },
  { id: "light-steel-shield", name: "Light Steel Shield", category: "Shield", cost: 9, weight: 6, description: "A light metal shield.", acBonus: 1, checkPenalty: -1, arcaneFailure: 5 },
  // Adventuring Gear
  { id: "backpack", name: "Backpack", category: "Adventuring Gear", cost: 2, weight: 2, description: "A sturdy pack for carrying equipment." },
  { id: "bedroll", name: "Bedroll", category: "Adventuring Gear", cost: 0.1, weight: 5, description: "A rolled blanket for sleeping." },
  { id: "rope-hemp", name: "Hemp Rope (50 ft)", category: "Adventuring Gear", cost: 1, weight: 10, description: "50 feet of sturdy rope." },
  { id: "torch", name: "Torch", category: "Adventuring Gear", cost: 0.01, weight: 1, description: "Burns for 1 hour, illuminates 20 ft." },
  { id: "rations", name: "Trail Rations (1 day)", category: "Adventuring Gear", cost: 0.5, weight: 1, description: "One day of preserved food." },
  { id: "waterskin", name: "Waterskin", category: "Adventuring Gear", cost: 1, weight: 4, description: "Holds 1/2 gallon of liquid." },
  { id: "flint-steel", name: "Flint and Steel", category: "Tool", cost: 1, weight: 0, description: "Used to start fires." },
  { id: "grappling-hook", name: "Grappling Hook", category: "Adventuring Gear", cost: 1, weight: 4, description: "A metal hook for climbing." },
  { id: "healers-kit", name: "Healer's Kit", category: "Tool", cost: 50, weight: 1, description: "10 uses. +2 circumstance bonus on Heal checks." },
  { id: "arrows-20", name: "Arrows (20)", category: "Adventuring Gear", cost: 1, weight: 3, description: "20 standard arrows." },
  { id: "crossbow-bolts-10", name: "Crossbow Bolts (10)", category: "Adventuring Gear", cost: 1, weight: 1, description: "10 crossbow bolts." },
];
