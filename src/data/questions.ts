import { QuizQuestion } from '../types';

export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What is the maximum supply limit of Bitcoins that can ever exist?',
    options: ['18 Million', '21 Million', '42 Million', 'Unlimited'],
    correctIndex: 1
  },
  {
    id: 'q2',
    question: 'Which programming language is predominantly used for Android App development alongside Kotlin?',
    options: ['Swift', 'Java', 'Python', 'C++'],
    correctIndex: 1
  },
  {
    id: 'q3',
    question: 'In block-chain terms, what does "HODL" originally stand for?',
    options: ['Hold On for Dear Life', 'High Output Digital Ledger', 'Hold On and Do Little', 'Heuristic Decentralized Link'],
    correctIndex: 0
  },
  {
    id: 'q4',
    question: 'What is the conversion rate of coins to INR in the Coinara app?',
    options: ['10 Coins = ₹1', '50 Coins = ₹1', '100 Coins = ₹1', '500 Coins = ₹1'],
    correctIndex: 1
  },
  {
    id: 'q5',
    question: 'Which company created the Android Operating System before Google acquired it?',
    options: ['Nokia', 'Android Inc.', 'Motorola', 'BlackBerry'],
    correctIndex: 1
  },
  {
    id: 'q6',
    question: 'What is the minimum withdrawal threshold in Coinara?',
    options: ['₹50', '₹100', '₹200', '₹500'],
    correctIndex: 2
  },
  {
    id: 'q7',
    question: 'Which consensus mechanism does Ethereum currently use after "The Merge"?',
    options: ['Proof of Work', 'Proof of Stake', 'Proof of Authority', 'Proof of Elapsed Time'],
    correctIndex: 1
  },
  {
    id: 'q8',
    question: 'What is the name of the main virtual currency used in Coinara?',
    options: ['Ara Token', 'Gold Token', 'Coins', 'Rupees'],
    correctIndex: 2
  },
  {
    id: 'q9',
    question: 'Which company developed the React.js frontend library?',
    options: ['Google', 'Microsoft', 'Meta (Facebook)', 'Apple'],
    correctIndex: 2
  },
  {
    id: 'q10',
    question: 'What is the daily reward claim reward in Coinara?',
    options: ['10 Coins', '50 Coins', '100 Coins', '200 Coins'],
    correctIndex: 2
  },
  {
    id: 'q11',
    question: 'In computer science, what does "API" stand for?',
    options: [
      'Application Programming Interface',
      'Advanced Protocol Integration',
      'Automated Program Implementation',
      'Active Processor Interconnect'
    ],
    correctIndex: 0
  },
  {
    id: 'q12',
    question: 'Which of the following is a non-fungible token category?',
    options: ['Stablecoin', 'ERC-20', 'NFT', 'Fiat'],
    correctIndex: 2
  },
  {
    id: 'q13',
    question: 'What is the block time of Ethereum roughly?',
    options: ['10 minutes', '12 seconds', '2 minutes', '1 second'],
    correctIndex: 1
  },
  {
    id: 'q14',
    question: 'In Android Development, what does MVVM architecture stand for?',
    options: [
      'Model-View-ViewModel',
      'Multi-View-Vector-Map',
      'Main-Velocity-Variable-Mode',
      'Module-Validate-Value-Manager'
    ],
    correctIndex: 0
  },
  {
    id: 'q15',
    question: 'What is the main purpose of Firebase Cloud Messaging (FCM)?',
    options: ['Host database records', 'Authenticate user passwords', 'Send push notifications', 'Execute server-side functions'],
    correctIndex: 2
  }
];

export function getRandomQuizSet(count: number = 10): QuizQuestion[] {
  const shuffled = [...ALL_QUIZ_QUESTIONS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}
