export interface CardCount {
  official: number;
  total: number;
  firstEd?: number;
  holo?: number;
  normal?: number;
  reverse?: number;
}

export interface SerieBrief {
  id: string;
  name: string;
  logo?: string;
}

export interface SetBrief {
  id: string;
  name: string;
  logo?: string;
  symbol?: string;
  cardCount: CardCount;
  releaseDate?: string;
}

export interface Serie {
  id: string;
  name: string;
  logo?: string;
  releaseDate?: string;
  sets: SetBrief[];
}

export interface CardBrief {
  id: string;
  localId: string | number;
  name: string;
  image?: string;
}

export interface Set {
  id: string;
  name: string;
  logo?: string;
  symbol?: string;
  releaseDate?: string;
  cardCount: CardCount;
  cards: CardBrief[];
  serie?: { id: string; name: string };
}

export interface CardDetail {
  id: string;
  localId: string | number;
  name: string;
  image?: string;
  rarity?: string;
  category?: string;
  illustrator?: string;
  hp?: number;
  types?: string[];
  stage?: string;
  suffix?: string;
  regulationMark?: string;
  set?: { id: string; name: string; cardCount?: CardCount };
}

export interface CardSummary {
  id: string;
  localId: string;
  name: string;
  image?: string;
  rarity?: string;
  category?: string;
  illustrator?: string;
  hp?: number;
  types?: string[];
  stage?: string;
  setId: string;
  setName: string;
  seriesId: string;
  seriesName: string;
  setOfficial: number;
  setTotal: number;
}
