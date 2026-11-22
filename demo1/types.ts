
export enum ElementType {
  FIRE = 'FIRE',
  LIGHTNING = 'LIGHTNING',
  THUNDER_FALL = 'THUNDER_FALL',
  VOID = 'VOID',
  WIND = 'WIND',
  EARTH = 'EARTH',
  NONE = 'NONE'
}

export interface Skill {
  id: ElementType;
  name: string;
  japaneseName: string;
  description: string;
  handSignDescription: string;
  color: string;
  icon: string;
  cooldownMs: number;
  isTwoHanded: boolean;
}

export interface CombatLog {
  id: string;
  skillName: string;
  timestamp: number;
  aiCommentary: string;
  damage: number;
}

export const SKILLS: Record<ElementType, Skill> = {
  [ElementType.FIRE]: {
    id: ElementType.FIRE,
    name: "Flame Breathing: Purgatory",
    japaneseName: "Honō no kokyū: Rengoku",
    description: "A devastating rush of flame that incinerates everything in its path.",
    handSignDescription: "Two Hands: Form a Triangle window (Thumbs & Index fingers touching).",
    color: "#e74c3c", // Red
    icon: "🔥",
    cooldownMs: 3000,
    isTwoHanded: true,
  },
  [ElementType.LIGHTNING]: {
    id: ElementType.LIGHTNING,
    name: "Thunder Breathing: Flash",
    japaneseName: "Kaminari no kokyū: Hekireki Issen",
    description: "Focus power into a single, blindingly fast strike.",
    handSignDescription: "Two Hands: Right 'Sword' fingers hitting Left Fist.",
    color: "#f1c40f", // Yellow
    icon: "⚡",
    cooldownMs: 2000,
    isTwoHanded: true,
  },
  [ElementType.THUNDER_FALL]: {
    id: ElementType.THUNDER_FALL,
    name: "Thunder Breathing: God Speed",
    japaneseName: "Kaminari no kokyū: Shinsoku",
    description: "Summon a lightning bolt from the heavens.",
    handSignDescription: "Single Hand: Sword Finger (Index & Middle extended, others curled).",
    color: "#fff700", // Bright Yellow
    icon: "🌩️",
    cooldownMs: 2500,
    isTwoHanded: false,
  },
  [ElementType.VOID]: {
    id: ElementType.VOID,
    name: "Moon Breathing: Catastrophe",
    japaneseName: "Tsuki no kokyū: Gekka",
    description: "Surround the enemy with chaotic crescent blades.",
    handSignDescription: "Two Hands: Prayer / Namaste (Clasp palms together).",
    color: "#9b59b6", // Purple
    icon: "🌙",
    cooldownMs: 4000,
    isTwoHanded: true,
  },
  [ElementType.WIND]: {
    id: ElementType.WIND,
    name: "Wind Breathing: Typhon",
    japaneseName: "Kaze no kokyū: Iddaten",
    description: "A cyclone of slicing winds.",
    handSignDescription: "Single Hand: Open Palm facing camera.",
    color: "#2ecc71", // Green
    icon: "🌪️",
    cooldownMs: 1500,
    isTwoHanded: false,
  },
  [ElementType.EARTH]: {
    id: ElementType.EARTH,
    name: "Stone Breathing: Arcs",
    japaneseName: "Iwa no kokyū: Serpentinite",
    description: "Crush the ground to raise a fortress.",
    handSignDescription: "Single Hand: Closed Fist held up.",
    color: "#e67e22", // Orange/Brown
    icon: "⛰️",
    cooldownMs: 2500,
    isTwoHanded: false,
  },
  [ElementType.NONE]: {
    id: ElementType.NONE,
    name: "Total Concentration",
    japaneseName: "Zen Shūchū",
    description: "Maintain your breathing...",
    handSignDescription: "",
    color: "#ffffff",
    icon: "",
    cooldownMs: 0,
    isTwoHanded: false,
  }
};