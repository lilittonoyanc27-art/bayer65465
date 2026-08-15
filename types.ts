export interface SentencePair {
  id: string;
  source: string; // The primary display text
  translation: string; // The translated text shown on click
}

export interface TextParagraph {
  id: string;
  sentences: SentencePair[];
}

export interface StoryText {
  id: string;
  title: string;
  titleTranslation: string;
  sourceLang: 'es' | 'am';
  targetLang: 'am' | 'es';
  sourceLangLabel: string;
  targetLangLabel: string;
  paragraphs: TextParagraph[];
}

export interface QuizOption {
  id: string;
  key: 'a' | 'b' | 'c';
  textEs: string;
  textAm: string;
}

export interface QuizQuestion {
  id: number;
  questionEs: string;
  questionAm: string;
  options: QuizOption[];
  correctKey: 'a' | 'b' | 'c';
}

export interface QuizSet {
  id: string;
  storyTitle: string;
  questions: QuizQuestion[];
}

export interface PracticeOption {
  id: string;
  label: string;
  textEs: string;
  textAm: string;
}

export interface PracticeItem {
  id: number;
  questionEs: string;
  questionAm: string;
  options: PracticeOption[];
}
