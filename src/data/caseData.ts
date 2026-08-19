import { Suspect, ClueItem } from '../types';

import diamondPhoto from '../assets/images/diamond_case_photo_1786895183436.jpg';
import mayaPhoto from '../assets/images/maya_portrait_1786895197769.jpg';
import ryanPhoto from '../assets/images/ryan_portrait_1786895211598.jpg';
import alexPhoto from '../assets/images/alex_portrait_1786895229790.jpg';

export const INITIAL_CASE_INFO = {
  caseId: 'CASE-2026-915',
  title: 'The Missing Blue Diamond',
  stolenItem: 'Priceless Blue Diamond',
  crimeTime: '9:15 PM',
  location: 'Royal Museum - Grand Velvet Exhibit Hall',
  heroImage: diamondPhoto,
  openingLine: 'Detective, we have a case. A priceless blue diamond disappeared from the Royal Museum at exactly 9:15 PM. Three suspects were inside. Ask your first question.'
};

export const INITIAL_SUSPECTS: Suspect[] = [
  {
    id: 'maya',
    name: 'Maya',
    role: 'Cafeteria Staff / Museum Assistant',
    statement: 'I was in the cafeteria.',
    hiddenEvidence: 'CCTV shows Maya left the cafeteria at 9:05 PM.',
    image: mayaPhoto,
    revealedEvidence: [],
    status: 'suspect',
  },
  {
    id: 'ryan',
    name: 'Ryan',
    role: 'Museum Visitor',
    statement: 'I was outside the museum.',
    hiddenEvidence: 'CCTV shows Ryan near the museum entrance at 9:12 PM.',
    image: ryanPhoto,
    revealedEvidence: [],
    status: 'suspect',
  },
  {
    id: 'alex',
    name: 'Alex',
    role: 'Security Officer',
    statement: 'I was in the security room.',
    hiddenEvidence: "Alex's security access card was used at 9:12 PM.",
    image: alexPhoto,
    revealedEvidence: [],
    status: 'suspect',
  },
];

export const INITIAL_CLUES: ClueItem[] = [
  {
    id: 'clue-maya-cctv',
    title: 'Cafeteria CCTV Footage',
    category: 'cctv',
    time: '9:05 PM',
    description: 'CCTV camera captures Maya leaving the cafeteria at 9:05 PM, contradicting her alibi that she remained inside.',
    revealed: false,
    relatedSuspectId: 'maya',
  },
  {
    id: 'clue-ryan-cctv',
    title: 'Entrance Security Camera',
    category: 'cctv',
    time: '9:12 PM',
    description: 'CCTV camera spots Ryan standing near the museum entrance doors at 9:12 PM.',
    revealed: false,
    relatedSuspectId: 'ryan',
  },
  {
    id: 'clue-alex-keycard',
    title: 'Security Access Card Log',
    category: 'keycard',
    time: '9:12 PM',
    description: "Digital log verifies Alex's master security access card swiped into the security terminal at 9:12 PM.",
    revealed: false,
    relatedSuspectId: 'alex',
  },
  {
    id: 'clue-theft-time',
    title: 'Crime Scene Vault Alarm',
    category: 'timeline',
    time: '9:15 PM',
    description: 'Museum pressure plate alarm triggered when the Blue Diamond was removed from display.',
    revealed: true,
    relatedSuspectId: 'none',
  },
];

export const QUICK_QUESTIONS = [
  "Did anyone see Maya around 9:05 PM?",
  "Was there CCTV footage near the cafeteria?",
  "Where was Ryan at 9:12 PM?",
  "Who swiped into the security room at 9:12 PM?",
  "Check all CCTV camera records.",
  "I accuse Maya!"
];
