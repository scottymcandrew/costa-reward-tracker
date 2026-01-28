export interface Strike {
  id: string;
  behavior: BehaviorType;
  timestamp: Date;
}

export type BehaviorType = 'dinner' | 'room' | 'cheek';

export interface Daughter {
  id: string;
  name: string;
  strikes: Strike[];
  emoji: string;
}

export interface WeekData {
  weekStart: string;
  daughters: Daughter[];
}

export const BEHAVIOR_LABELS: Record<BehaviorType, string> = {
  dinner: "Didn't eat dinner",
  room: "Didn't tidy room",
  cheek: "Gave cheek",
};

export const BEHAVIOR_EMOJIS: Record<BehaviorType, string> = {
  dinner: "🍽️",
  room: "🧹",
  cheek: "😤",
};

export const MAX_STRIKES = 3;
