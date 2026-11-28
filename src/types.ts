export type ChallengeCategory = 'grammar' | 'rhetoric' | 'errors';

export type ActiveView = 'home' | 'game' | 'assistant';

export interface QuizQuestion {
  id: string;
  category: ChallengeCategory;
  prompt: string;
  contextSentence?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChallengeMeta {
  id: ChallengeCategory;
  title: string;
  subtitle: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  accent: 'purple' | 'turquoise' | 'gold';
  timedSeconds?: number;
  questionCount: number;
}

export interface RoundSummary {
  challengeTitle: string;
  roundCoins: number;
  correctCount: number;
  totalQuestions: number;
  totalJarCoins: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
