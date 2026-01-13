
import { Section, Employee } from './types';

export const LIKERT_SCALE = [
  { value: 1, label: 'Strongly Disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly Agree' }
];

export const SECTIONS: Section[] = [
  {
    "id": 1,
    "title": "Learning Agility",
    "description": "The ability to learn quickly from experience, adapt, and apply insights.",
    "questions": [
      "Learns quickly from new experiences and applies lessons effectively",
      "Adapts well when faced with unfamiliar or changing situations",
      "Actively seeks feedback and uses it to improve"
    ]
  },
  {
    "id": 2,
    "title": "Integrity & Ethical Judgment",
    "description": "Acts with honesty, consistency, and principled decision-making.",
    "questions": [
      "Acts consistently with stated values, even under pressure",
      "Makes fair and ethical decisions",
      "Is trusted by peers and leaders"
    ]
  },
  {
    "id": 3,
    "title": "Self-Awareness",
    "description": "Understands personal strengths, weaknesses, and emotional impact.",
    "questions": [
      "Acknowledges own strengths and development areas",
      "Seeks and uses feedback for personal growth",
      "Understands how own emotions and actions affect others"
    ]
  },
  {
    "id": 4,
    "title": "Emotional Intelligence (EQ)",
    "description": "Empathy, listening, relationship management, and conflict resolution.",
    "questions": [
      "Demonstrates empathy and understanding of others",
      "Communicates clearly and listens actively",
      "Handles conflict in a respectful and productive way"
    ]
  },
  {
    "id": 5,
    "title": "Strategic Thinking",
    "description": "Big-picture thinking, connects ideas, anticipates risks and opportunities.",
    "questions": [
      "Thinks beyond immediate tasks to long-term impact",
      "Connects ideas, people, and priorities effectively",
      "Anticipates risks and opportunities"
    ]
  },
  {
    "id": 6,
    "title": "Decision-Making & Bias for Action",
    "description": "Decisive, accountable, and balances risk with judgment.",
    "questions": [
      "Makes timely decisions with available information",
      "Takes accountability for decisions and outcomes",
      "Balances risk with sound judgment"
    ]
  },
  {
    "id": 7,
    "title": "Resilience & Grit",
    "description": "Handles pressure, recovers from setbacks, and perseveres.",
    "questions": [
      "Remains effective under pressure",
      "Recovers quickly from setbacks",
      "Demonstrates persistence in achieving goals"
    ]
  },
  {
    "id": 8,
    "title": "Influence Without Authority",
    "description": "Persuades, collaborates, and aligns others without relying on title.",
    "questions": [
      "Persuades and aligns stakeholders effectively",
      "Builds strong cross-functional relationships",
      "Gains cooperation without relying on position"
    ]
  },
  {
    "id": 9,
    "title": "Talent Development Mindset",
    "description": "Coaches, delegates, and builds future leaders.",
    "questions": [
      "Actively supports others’ development",
      "Delegates appropriately and builds capability",
      "Recognizes and encourages potential in others"
    ]
  },
  {
    "id": 10,
    "title": "Purpose & Values Alignment",
    "description": "Driven by mission, acts with integrity, intrinsically motivated.",
    "questions": [
      "Demonstrates strong commitment to organizational purpose",
      "Acts in ways consistent with stated values",
      "Is motivated by impact, not just position"
    ]
  },
  {
    "id": 11,
    "title": "Extreme Ownership",
    "description": "Takes full responsibility, avoids blame, and drives solutions to closure.",
    "questions": [
      "Takes full responsibility for results, including failures",
      "Avoids blaming others; focuses on solutions",
      "Proactively addresses problems beyond formal role scope",
      "Follows through until issues are fully resolved"
    ]
  }
];

import employees from './employees.json';

export const EMPLOYEES_LIST: Employee[] = employees as unknown as Employee[];
