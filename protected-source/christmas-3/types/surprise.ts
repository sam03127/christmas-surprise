/** Identifier of a visual Christmas theme. */
export type ThemeId = 'evergreen' | 'velvet' | 'golden' | 'snowfall' | 'classic';

/** A single story in the Christmas Times newspaper. */
export interface Article {
  id: string;
  headline: string;
  body: string;
}

/** Editable content of the personalised newspaper. */
export interface NewspaperContent {
  masthead: string;
  headline: string;
  subheadline: string;
  date: string;
  feature: string;
  articles: Article[];
}

/** A photograph with its caption and memory. `url` is optional so sample content can use illustrated art. */
export interface Memory {
  id: string;
  url?: string;
  caption: string;
  description: string;
  /** Index used to pick a tone for illustrated placeholders. */
  tone: number;
}

/** An interactive mystery gift. */
export interface Gift {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  memory?: string;
}

/** Which optional scenes are included in the experience. */
export interface SectionToggles {
  newspaper: boolean;
  memories: boolean;
  gifts: boolean;
  letter: boolean;
}

/** Everything a creator authors for one Christmas surprise. */
export interface SurpriseData {
  creatorName: string;
  recipientName: string;
  relationship: string;
  greeting: string;
  theme: ThemeId;
  newspaper: NewspaperContent;
  memories: Memory[];
  gifts: Gift[];
  letter: string;
  closing: string;
  sections: SectionToggles;
}
