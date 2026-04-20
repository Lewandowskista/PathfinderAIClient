export interface RaceData {
  id: string;
  name: string;
  size: "Small" | "Medium";
  speed: number;
  abilityMods: Partial<Record<"str" | "dex" | "con" | "int" | "wis" | "cha", number>>;
  racialTraits: string[];
  languages: string[];
  favoredClasses: string[];
  description: string;
}

export const RACES: RaceData[] = [
  {
    id: "human",
    name: "Human",
    size: "Medium",
    speed: 30,
    abilityMods: {},
    racialTraits: ["Bonus Feat", "+1 skill rank/level", "Skilled"],
    languages: ["Common", "+ 1 bonus language"],
    favoredClasses: ["Any"],
    description: "Humans are the most adaptable and diverse of all races, gaining a bonus feat and extra skill ranks.",
  },
  {
    id: "elf",
    name: "Elf",
    size: "Medium",
    speed: 30,
    abilityMods: { dex: 2, int: 2, con: -2 },
    racialTraits: ["Low-Light Vision", "Elven Immunities", "Keen Senses", "Elven Magic", "Weapon Familiarity"],
    languages: ["Common", "Elven", "+ bonus languages"],
    favoredClasses: ["Wizard"],
    description: "Elves are slender, long-lived folk with keen senses and an affinity for magic.",
  },
  {
    id: "dwarf",
    name: "Dwarf",
    size: "Medium",
    speed: 20,
    abilityMods: { con: 2, wis: 2, cha: -2 },
    racialTraits: ["Darkvision 60ft", "Defensive Training", "Greed", "Hatred", "Hardy", "Stability", "Stonecunning", "Weapon Familiarity"],
    languages: ["Common", "Dwarven"],
    favoredClasses: ["Fighter"],
    description: "Dwarves are a stoic but stern race known for their hardiness and combat prowess.",
  },
  {
    id: "gnome",
    name: "Gnome",
    size: "Small",
    speed: 20,
    abilityMods: { con: 2, cha: 2, str: -2 },
    racialTraits: ["Low-Light Vision", "Defensive Training", "Hatred", "Illusion Resistance", "Keen Senses", "Obsessive", "Gnome Magic", "Weapon Familiarity"],
    languages: ["Common", "Gnome", "Sylvan"],
    favoredClasses: ["Bard", "Sorcerer"],
    description: "Gnomes are a curious, energetic people known for their love of tinkering and illusion magic.",
  },
  {
    id: "halfling",
    name: "Halfling",
    size: "Small",
    speed: 20,
    abilityMods: { dex: 2, cha: 2, str: -2 },
    racialTraits: ["Small", "Fearless", "Halfling Luck", "Keen Senses", "Sure-Footed", "Weapon Familiarity"],
    languages: ["Common", "Halfling"],
    favoredClasses: ["Rogue"],
    description: "Halflings are clever, capable opportunists with a natural gift for stealth and luck.",
  },
  {
    id: "half-elf",
    name: "Half-Elf",
    size: "Medium",
    speed: 30,
    abilityMods: {},
    racialTraits: ["Adaptability (Skill Focus bonus feat)", "Elven Immunities", "Keen Senses", "Low-Light Vision", "Multitalented"],
    languages: ["Common", "Elven", "+ bonus languages"],
    favoredClasses: ["Any two"],
    description: "Born of two worlds, half-elves are versatile and adaptable, combining human ambition with elven grace.",
  },
  {
    id: "half-orc",
    name: "Half-Orc",
    size: "Medium",
    speed: 30,
    abilityMods: {},
    racialTraits: ["Darkvision 60ft", "Intimidating", "Orc Blood", "Orc Ferocity", "Weapon Familiarity"],
    languages: ["Common", "Orc"],
    favoredClasses: ["Barbarian"],
    description: "Half-orcs are fierce warriors born of humanity and orc blood, equally at home in savage combat.",
  },
];
