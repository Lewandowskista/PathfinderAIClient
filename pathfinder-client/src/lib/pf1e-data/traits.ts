export type TraitCategory = "Combat" | "Faith" | "Magic" | "Social" | "Regional";

export interface TraitData {
  id: string;
  name: string;
  category: TraitCategory;
  benefit: string;
  description: string;
}

export const TRAITS: TraitData[] = [
  // Combat
  {
    id: "anatomist",
    name: "Anatomist",
    category: "Combat",
    benefit: "+1 trait bonus on rolls to confirm critical hits.",
    description: "You have studied the anatomy of many creatures, giving you insight into their vulnerable spots.",
  },
  {
    id: "armor-expert",
    name: "Armor Expert",
    category: "Combat",
    benefit: "Armor check penalty is reduced by 1 (minimum 0).",
    description: "You have worn armor as long as you can remember and are adept at moving in it.",
  },
  {
    id: "reactionary",
    name: "Reactionary",
    category: "Combat",
    benefit: "+2 trait bonus on Initiative checks.",
    description: "You were bullied often as a child, but you learned to react swiftly.",
  },
  {
    id: "resilient",
    name: "Resilient",
    category: "Combat",
    benefit: "+1 trait bonus on Fortitude saving throws.",
    description: "Growing up in rough conditions toughened your body.",
  },
  // Faith
  {
    id: "blessed",
    name: "Blessed",
    category: "Faith",
    benefit: "+1 trait bonus on saving throws against curse effects.",
    description: "A deity's blessing has warded you against misfortune.",
  },
  {
    id: "child-of-the-temple",
    name: "Child of the Temple",
    category: "Faith",
    benefit: "+1 trait bonus on Knowledge (nobility) and Knowledge (religion) checks. One is always a class skill.",
    description: "You grew up in a temple and have a deep understanding of religious matters.",
  },
  {
    id: "indomitable-faith",
    name: "Indomitable Faith",
    category: "Faith",
    benefit: "+1 trait bonus on Will saving throws.",
    description: "You were born in a region where your faith was marginalized, strengthening your resolve.",
  },
  {
    id: "sacred-conduit",
    name: "Sacred Conduit",
    category: "Faith",
    benefit: "+1 trait bonus on channel energy DCs.",
    description: "Your birth was attended by a religious official, and you were blessed as an infant.",
  },
  // Magic
  {
    id: "classically-schooled",
    name: "Classically Schooled",
    category: "Magic",
    benefit: "+1 trait bonus on Spellcraft checks. Spellcraft is always a class skill.",
    description: "Your parents paid for the best magical education money could buy.",
  },
  {
    id: "dangerously-curious",
    name: "Dangerously Curious",
    category: "Magic",
    benefit: "+1 trait bonus on Use Magic Device checks. UMD is always a class skill.",
    description: "You have always been intrigued by magic, even if you don't fully understand it.",
  },
  {
    id: "focused-mind",
    name: "Focused Mind",
    category: "Magic",
    benefit: "+2 trait bonus on concentration checks.",
    description: "Your childhood was spent in meditation and study.",
  },
  {
    id: "magical-knack",
    name: "Magical Knack",
    category: "Magic",
    benefit: "+2 trait bonus on caster level checks; caster level increases by 2 (max character level).",
    description: "You have an innate knack for magic that sets you apart from others of your class.",
  },
  // Social
  {
    id: "fast-talker",
    name: "Fast Talker",
    category: "Social",
    benefit: "+1 trait bonus on Bluff checks. Bluff is always a class skill.",
    description: "You had a talent for getting yourself into (and out of) trouble as a youth.",
  },
  {
    id: "merchant",
    name: "Merchant",
    category: "Social",
    benefit: "+1 trait bonus on Appraise and Sense Motive checks.",
    description: "You grew up in a merchant family and learned early the value of a good deal.",
  },
  {
    id: "convincing-liar",
    name: "Convincing Liar",
    category: "Social",
    benefit: "+1 trait bonus on Bluff and Intimidate checks to cause a target to flee.",
    description: "You have a talent for intimidating others into believing your stories.",
  },
];
