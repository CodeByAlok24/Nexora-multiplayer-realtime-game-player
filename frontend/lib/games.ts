import { clamp, normalizeAnswer, pickRandom, seededShuffle } from './utils';
import type { GameId } from './types';
import type { EmojiChallenge, QuizChallenge, ScrambleChallenge } from './game-catalog';
export type { EmojiChallenge, GameMeta, QuizChallenge, ScrambleChallenge } from './game-catalog';
export type Challenge = QuizChallenge | EmojiChallenge | ScrambleChallenge;

const QUIZ: QuizChallenge[] = [
  { id: 'sq-01', type: 'quiz', prompt: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], correctIndex: 1 },
  { id: 'sq-02', type: 'quiz', prompt: 'How many minutes are in a full day?', options: ['1,200', '1,440', '1,680', '2,400'], correctIndex: 1 },
  { id: 'sq-03', type: 'quiz', prompt: 'Which language has the most native speakers worldwide?', options: ['English', 'Spanish', 'Mandarin Chinese', 'Hindi'], correctIndex: 2 },
  { id: 'sq-04', type: 'quiz', prompt: 'In computing, what does “CPU” stand for?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Core Processing Unit'], correctIndex: 0 },
  { id: 'sq-05', type: 'quiz', prompt: 'Which ocean is the largest on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3 },
  { id: 'sq-06', type: 'quiz', prompt: 'Who painted the Mona Lisa?', options: ['Vincent van Gogh', 'Leonardo da Vinci', 'Pablo Picasso', 'Claude Monet'], correctIndex: 1 },
  { id: 'sq-07', type: 'quiz', prompt: 'What is the chemical symbol for gold?', options: ['Go', 'Gd', 'Au', 'Ag'], correctIndex: 2 },
  { id: 'sq-08', type: 'quiz', prompt: 'How many players are on the field per team in a standard soccer match?', options: ['9', '10', '11', '12'], correctIndex: 2 },
  { id: 'sq-09', type: 'quiz', prompt: 'Which country is modern sushi most associated with?', options: ['Japan', 'China', 'Thailand', 'South Korea'], correctIndex: 0 },
  { id: 'sq-10', type: 'quiz', prompt: 'What does “WWW” stand for?', options: ['World Wide Web', 'Wide World Web', 'Web World Wide', 'World Web Wide'], correctIndex: 0 },
  { id: 'sq-11', type: 'quiz', prompt: 'Which gas do plants primarily absorb for photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correctIndex: 2 },
  { id: 'sq-12', type: 'quiz', prompt: 'Which company originally created the Android operating system?', options: ['Samsung', 'Google', 'Android Inc.', 'Nokia'], correctIndex: 2 },
  { id: 'sq-13', type: 'quiz', prompt: 'What is the largest mammal on Earth?', options: ['African elephant', 'Blue whale', 'Giraffe', 'Orca'], correctIndex: 1 },
  { id: 'sq-14', type: 'quiz', prompt: 'In 4/4 time, how many beats does a whole note get?', options: ['1', '2', '3', '4'], correctIndex: 3 },
  { id: 'sq-15', type: 'quiz', prompt: 'Which currency is used in Japan?', options: ['Won', 'Yuan', 'Yen', 'Ringgit'], correctIndex: 2 },
  { id: 'sq-16', type: 'quiz', prompt: 'Which of these is a prime number?', options: ['21', '29', '33', '39'], correctIndex: 1 },
  { id: 'sq-17', type: 'quiz', prompt: 'Who wrote “Romeo and Juliet”?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], correctIndex: 1 },
  { id: 'sq-18', type: 'quiz', prompt: 'What is the approximate speed of light in a vacuum?', options: ['300,000 km/s', '30,000 km/s', '3,000 km/s', '3 million km/s'], correctIndex: 0 },
  { id: 'sq-19', type: 'quiz', prompt: 'Which of these is NOT a primary color of light?', options: ['Red', 'Green', 'Yellow', 'Blue'], correctIndex: 2 },
  { id: 'sq-20', type: 'quiz', prompt: 'In which year did the first iPhone launch?', options: ['2005', '2006', '2007', '2008'], correctIndex: 2 },
  { id: 'sq-21', type: 'quiz', prompt: 'What is the tallest mountain above sea level?', options: ['K2', 'Mount Kilimanjaro', 'Mount Everest', 'Denali'], correctIndex: 2 },
  { id: 'sq-22', type: 'quiz', prompt: 'Which organ pumps blood through the human body?', options: ['Liver', 'Lungs', 'Heart', 'Kidneys'], correctIndex: 2 },
  { id: 'sq-23', type: 'quiz', prompt: 'What does “URL” stand for?', options: ['Uniform Resource Locator', 'Universal Reference Link', 'Unified Routing Layer', 'User Registered Location'], correctIndex: 0 },
  { id: 'sq-24', type: 'quiz', prompt: 'Which board game features Boardwalk and Park Place?', options: ['Clue', 'Monopoly', 'Risk', 'Catan'], correctIndex: 1 },
];

const EMOJI: EmojiChallenge[] = [
  { id: 'em-01', type: 'emoji', parts: ['⭐', '🐟'], answer: 'Starfish', accepted: ['star fish'], hint: 'It lives on the ocean floor.' },
  { id: 'em-02', type: 'emoji', parts: ['🌞', '🌼'], answer: 'Sunflower', accepted: ['sun flower'], hint: 'It turns to face the sun.' },
  { id: 'em-03', type: 'emoji', parts: ['🦁', '👑'], answer: 'The Lion King', accepted: ['lion king'], hint: 'A 1994 Disney animated film.' },
  { id: 'em-04', type: 'emoji', parts: ['🕷️', '👨'], answer: 'Spider-Man', accepted: ['spiderman', 'spider man'], hint: 'Your friendly neighborhood superhero.' },
  { id: 'em-05', type: 'emoji', parts: ['🦇', '👨'], answer: 'Batman', accepted: ['bat man'], hint: 'The Dark Knight.' },
  { id: 'em-06', type: 'emoji', parts: ['🐟', '🍟'], answer: 'Fish and Chips', accepted: ['fish chips', 'fish n chips'], hint: 'A classic British takeaway.' },
  { id: 'em-07', type: 'emoji', parts: ['⭐', '⚔️'], answer: 'Star Wars', accepted: ['starwars'], hint: 'A galaxy far, far away.' },
  { id: 'em-08', type: 'emoji', parts: ['🌞', '🕶️'], answer: 'Sunglasses', accepted: ['sun glasses'], hint: 'You wear them on a bright day.' },
  { id: 'em-09', type: 'emoji', parts: ['🐱', '🐟'], answer: 'Catfish', accepted: ['cat fish'], hint: 'A whiskered freshwater fish.' },
  { id: 'em-10', type: 'emoji', parts: ['🐝', '🍯'], answer: 'Honey', accepted: ['honey'], hint: 'Bees make it.' },
  { id: 'em-11', type: 'emoji', parts: ['🍎', '🥧'], answer: 'Apple Pie', accepted: ['applepie'], hint: 'A dessert, often served warm.' },
  { id: 'em-12', type: 'emoji', parts: ['🧊', '🏔️'], answer: 'Iceberg', accepted: ['ice berg'], hint: 'Most of it is hidden underwater.' },
  { id: 'em-13', type: 'emoji', parts: ['🌙', '💡'], answer: 'Moonlight', accepted: ['moon light'], hint: 'What lights up a clear night.' },
  { id: 'em-14', type: 'emoji', parts: ['🎃', '👻'], answer: 'Halloween', accepted: ['halloween'], hint: 'October 31.' },
  { id: 'em-15', type: 'emoji', parts: ['🚀', '🧑‍🚀'], answer: 'Astronaut', accepted: ['spaceman', 'cosmonaut'], hint: 'A job that requires a spacesuit.' },
  { id: 'em-16', type: 'emoji', parts: ['🎸', '⭐'], answer: 'Rockstar', accepted: ['rock star'], hint: 'A stadium-filling musician.' },
  { id: 'em-17', type: 'emoji', parts: ['🌊', '🏄'], answer: 'Surfing', accepted: ['surfing'], hint: 'Riding waves on a board.' },
  { id: 'em-18', type: 'emoji', parts: ['🏠', '👦'], answer: 'Home Alone', accepted: ['homealone'], hint: 'A 1990 Christmas comedy.' },
  { id: 'em-19', type: 'emoji', parts: ['🕰️', '🍊'], answer: 'A Clockwork Orange', accepted: ['clockwork orange'], hint: 'A Stanley Kubrick film.' },
  { id: 'em-20', type: 'emoji', parts: ['🥛', '🛣️'], answer: 'Milky Way', accepted: ['milkyway'], hint: 'Our home galaxy.' },
];

const SCRAMBLE_WORDS: Array<{ word: string; hint: string }> = [
  { word: 'NOTEBOOK', hint: 'You jot meeting notes in it.' },
  { word: 'ESPRESSO', hint: 'A strong shot of coffee.' },
  { word: 'STRATEGY', hint: 'The plan behind the win.' },
  { word: 'KANGAROO', hint: 'An animal that hops around Australia.' },
  { word: 'DEADLINE', hint: 'It always arrives faster than you expect.' },
  { word: 'MOMENTUM', hint: 'What a team builds after a few wins.' },
  { word: 'KEYBOARD', hint: 'You type on it.' },
  { word: 'VACATION', hint: 'Time away from the office.' },
  { word: 'BRAINSTORM', hint: 'A group idea session.' },
  { word: 'CHAMPION', hint: 'The last one standing.' },
  { word: 'AUDIENCE', hint: 'The people watching the show.' },
  { word: 'MOUNTAIN', hint: 'Everest is one.' },
  { word: 'TREASURE', hint: 'X marks the spot.' },
  { word: 'CELEBRATE', hint: 'What you do after a win.' },
  { word: 'LAUGHTER', hint: 'The best sound during a break.' },
  { word: 'TEAMWORK', hint: 'Many hands, one goal.' },
  { word: 'VICTORY', hint: 'Another word for a win.' },
  { word: 'LIGHTNING', hint: 'It flashes before thunder.' },
  { word: 'PIZZA', hint: 'A Friday team lunch classic.' },
  { word: 'FRIDAY', hint: 'The best day for a game break.' },
  { word: 'CREATIVE', hint: 'Full of original ideas.' },
  { word: 'SYNERGY', hint: 'Working together to achieve more.' },
];

const SCRAMBLE: ScrambleChallenge[] = SCRAMBLE_WORDS.map((item, index) => ({
  id: `ws-${String(index + 1).padStart(2, '0')}`,
  type: 'scramble',
  word: item.word,
  hint: item.hint,
}));

const POOLS: Record<GameId, Challenge[]> = {
  'speed-quiz': QUIZ,
  'guess-emoji': EMOJI,
  'word-scramble': SCRAMBLE,
};

export function getChallengePool(gameId: GameId): Challenge[] {
  return POOLS[gameId] ?? [];
}

export function getChallenge(gameId: GameId, challengeId: string): Challenge | null {
  return getChallengePool(gameId).find((item) => item.id === challengeId) ?? null;
}

export function pickChallengeId(gameId: GameId, usedIds: string[] = []): string {
  const pool = getChallengePool(gameId);
  const unused = pool.filter((item) => !usedIds.includes(item.id));
  const candidates = unused.length > 0 ? unused : pool;
  return pickRandom(candidates).id;
}

export function isAnswerCorrect(gameId: GameId, challengeId: string, value: string | number | null): boolean {
  if (value === null || value === undefined) return false;
  const challenge = getChallenge(gameId, challengeId);
  if (!challenge) return false;
  if (challenge.type === 'quiz') {
    return typeof value === 'number' && value === challenge.correctIndex;
  }
  const normalized = normalizeAnswer(String(value));
  if (!normalized) return false;
  if (challenge.type === 'emoji') {
    return [challenge.answer, ...challenge.accepted].some((answer) => normalizeAnswer(answer) === normalized);
  }
  return normalizeAnswer(challenge.word) === normalized;
}

export function getAnswerLabel(challenge: Challenge): string {
  if (challenge.type === 'quiz') return challenge.options[challenge.correctIndex];
  if (challenge.type === 'emoji') return challenge.answer;
  return challenge.word;
}

export function getAnswerDisplay(challenge: Challenge, value: string | number | null): string {
  if (value === null || value === undefined) return 'No answer';
  if (challenge.type === 'quiz') {
    return typeof value === 'number' ? challenge.options[value] ?? '—' : String(value);
  }
  const text = String(value).trim();
  return text.length > 0 ? text : 'No answer';
}

export function getScrambledLetters(challenge: ScrambleChallenge): string[] {
  const letters = challenge.word.split('');
  let result = seededShuffle(letters, `${challenge.id}-${challenge.word}`);
  let guard = 0;
  while (result.join('') === challenge.word && guard < 6) {
    result = seededShuffle(result, `${challenge.id}-${guard}`);
    guard += 1;
  }
  if (result.join('') === challenge.word && letters.length > 1) {
    result = [...letters.slice(1), letters[0]];
  }
  return result;
}

export const MAX_POINTS_PER_ROUND = 150;

export function calculatePoints(correct: boolean, responseMs: number, durationMs: number) {
  if (!correct) return 0;
  const speedRatio = 1 - clamp(responseMs / Math.max(durationMs, 1), 0, 1);
  return 100 + Math.round(50 * speedRatio);
}

