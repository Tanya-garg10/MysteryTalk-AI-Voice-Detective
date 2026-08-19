export type Sender = 'detective' | 'ai';

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  audioBase64?: string;
  timestamp: string;
  cluesRevealed?: string[];
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  statement: string;
  hiddenEvidence: string;
  image: string;
  revealedEvidence?: string[];
  status: 'suspect' | 'cleared' | 'accused';
}

export interface ClueItem {
  id: string;
  title: string;
  category: 'cctv' | 'keycard' | 'witness' | 'timeline';
  description: string;
  revealed: boolean;
  time?: string;
  relatedSuspectId: string;
}

export interface FinalScoreData {
  score: number;
  isCorrect: boolean;
  summary: string;
  evidenceDiscovered: string[];
  culprit: string;
  ratingTitle: string;
}

export interface CaseState {
  caseId: string;
  title: string;
  stolenItem: string;
  crimeTime: string;
  location: string;
  isClosed: boolean;
  finalAccusation?: FinalScoreData;
  discoveredClues: string[];
  suggestedQuestions: string[];
}
