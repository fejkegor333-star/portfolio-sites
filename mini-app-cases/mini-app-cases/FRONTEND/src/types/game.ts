export interface Gift {
  id: string;
  level: number;
  lottieUrl: string;
  giftName: string;
  itemId?: string; // ID карточки на крафт-столе
}

export type GameSlots = (Gift | null)[];

export interface TouchPosition {
  x: number;
  y: number;
}

export enum SwipeDirection {
  UP = "UP",
  DOWN = "DOWN",
  LEFT = "LEFT",
  RIGHT = "RIGHT",
  NONE = "NONE",
}
