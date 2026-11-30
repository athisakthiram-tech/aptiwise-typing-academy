import type { Lesson } from './types';

/** Lessons 11–20: the rest of the alphabet, capitals and punctuation. */
export const intermediateLessons: Lesson[] = [
  {
    id: 11,
    slug: 'top-row-w-and-o',
    level: 'intermediate',
    title: 'W and O',
    objective: 'Reach W and O with your ring fingers.',
    explanation: [
      'Your ring fingers reach up from S and L to W and O. O is one of the most used letters, so this lesson opens up words like "how", "work" and "world".',
      'Ring-finger reaches feel awkward at first. Keep the movement small and let the finger return to home straight away.',
    ],
    newKeys: ['w', 'o'],
    fingerTips: [
      'Left ring finger reaches up from S to W.',
      'Right ring finger reaches up from L to O.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'sws lol sws lol sw lo ws ol' },
      { title: 'Words', text: 'we how two word work would world show slow follow' },
      { title: 'Phrase', text: 'we would show the world how to work' },
    ],
    assessment: { text: 'we would like a slow walk; the world is wide; she told us how to follow her work', minAccuracy: 93, minWpm: 12 },
  },
  {
    id: 12,
    slug: 'top-row-q-and-p',
    level: 'intermediate',
    title: 'Q and P: top row complete',
    objective: 'Reach Q and P with your little fingers and finish the top row.',
    explanation: [
      'Q and P sit at the outer edges of the top row, reached by your little fingers. In English, Q is almost always followed by U, so you will often type "qu" as one movement.',
      'With these two keys, you know every letter on the top row and the home row.',
    ],
    newKeys: ['q', 'p'],
    fingerTips: [
      'Left little finger reaches up from A to Q.',
      'Right little finger reaches up from ; to P.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'aqa ;p; aqa ;p; aq ;p qa p;' },
      { title: 'Words', text: 'quiet quite quote equal square paper people help hope top' },
      { title: 'Phrase', text: 'people like quiet paper shops; please keep it equal' },
    ],
    assessment: { text: 'the quiet shop sells paper; people queue up to pay; please keep the top pages equal; it is quite a hot day', minAccuracy: 93, minWpm: 12 },
  },
  {
    id: 13,
    slug: 'bottom-row-v-and-m',
    level: 'intermediate',
    title: 'Down to V and M',
    objective: 'Reach down to V and M with your index fingers.',
    explanation: [
      'Now we move to the bottom row. Reaching down is different from reaching up: curl the finger slightly under, rather than stretching it.',
      'V is below and to the right of F; M is below and slightly to the right of J.',
    ],
    newKeys: ['v', 'm'],
    fingerTips: [
      'Left index finger reaches down from F to V.',
      'Right index finger reaches down from J to M.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'fvf jmj fvf jmj fv jm vf mj' },
      { title: 'Words', text: 'move more have very time make home love give form' },
      { title: 'Phrase', text: 'my mother loves her home; we have very little time' },
    ],
    assessment: { text: 'most people move home every few years; my mother gave me a map of the old valley; we love the view from the hill', minAccuracy: 93, minWpm: 12 },
  },
  {
    id: 14,
    slug: 'bottom-row-c-and-comma',
    level: 'intermediate',
    title: 'C and the comma',
    objective: 'Type C and the comma with your middle fingers.',
    explanation: [
      'Your middle fingers reach down from D and K to C and the comma. The comma is your first everyday punctuation mark.',
      'In English text, a comma is followed by a space. Practise "comma, space" as one smooth movement.',
    ],
    newKeys: ['c', ','],
    fingerTips: [
      'Left middle finger reaches down from D to C.',
      'Right middle finger reaches down from K to the comma.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'dcd k,k dcd k,k dc k, cd ,k' },
      { title: 'Words', text: 'come cold city face place voice rice coffee music clock' },
      { title: 'Lists', text: 'coffee, rice, juice, apples, peas, figs, cake' },
    ],
    assessment: { text: 'each day, the cook makes rice, fish, peas, eggs, cake; the cafe gets very full; we sit close, chat, sip coffee', minAccuracy: 93, minWpm: 14 },
  },
  {
    id: 15,
    slug: 'bottom-row-x-and-full-stop',
    level: 'intermediate',
    title: 'X and the full stop',
    objective: 'Type X and the full stop (period) with your ring fingers.',
    explanation: [
      'Your ring fingers reach down from S and L to X and the full stop. Now you can end sentences.',
      'After a full stop, press space once and keep going. Capital letters come in a later lesson.',
    ],
    newKeys: ['x', '.'],
    fingerTips: [
      'Left ring finger reaches down from S to X.',
      'Right ring finger reaches down from L to the full stop.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'sxs l.l sxs l.l sx l. xs .l' },
      { title: 'Words', text: 'six fix mix vex tax wax text extra exam relax' },
      { title: 'Short sentences', text: 'relax. it is six. fix the latch. see the text.' },
    ],
    assessment: { text: 'the exam is at six. relax, take a seat, read the text twice. check each mark, fix errors, stay calm.', minAccuracy: 93, minWpm: 14 },
  },
  {
    id: 16,
    slug: 'z-b-and-n-every-letter',
    level: 'intermediate',
    title: 'Z, B and N: every letter',
    objective: 'Learn the last three letters and type the full alphabet.',
    explanation: [
      'Z is a little-finger reach down from A. B and N are the longest index-finger reaches on the bottom row: B belongs to the left hand, N to the right.',
      'A common habit is typing B with the right hand. Watch for it: B is always the left index finger.',
    ],
    newKeys: ['z', 'b', 'n'],
    fingerTips: [
      'Left little finger reaches down from A to Z.',
      'Left index finger reaches down and right from F to B.',
      'Right index finger reaches down and left from J to N.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'aza fbf jnj aza fbf jnj az fb jn' },
      { title: 'Words', text: 'zero zone size lazy maze buzz bank but been nine' },
      { title: 'Phrase', text: 'nine brown zebras bounced; a lazy dog naps in the sun.' },
    ],
    assessment: { text: 'a brown zebra and nine big bears ran across the zone. the lazy one napped in the sun, but the band of bees buzzed on.', minAccuracy: 93, minWpm: 14 },
  },
  {
    id: 17,
    slug: 'whole-alphabet',
    level: 'intermediate',
    title: 'The whole alphabet',
    objective: 'Type words that use every part of the keyboard smoothly.',
    explanation: [
      'You have learned all 26 letters. This lesson mixes rare letters (J, Q, X, Z) with common ones so that every finger gets a workout.',
      'If one letter keeps tripping you up, go back to the lesson that introduced it for a few minutes.',
    ],
    newKeys: [],
    fingerTips: [
      'Notice which hand types each letter before you press it.',
      'Keep the rhythm even, even on rare letters. Slow down for them rather than speeding up elsewhere.',
    ],
    exercises: [
      { title: 'Rare letters', text: 'jump fox quiz vow lick dry wax bench gentle' },
      { title: 'Mixed words', text: 'jazz, quiz, oxygen, rhythm, kayak, vivid, jumbo.' },
      { title: 'Sentence', text: 'a quick jog by the zoo gave me fresh energy.' },
    ],
    assessment: { text: 'every week, a quiet expert fixes broken jukeboxes in a small town. he jogs, plays violin, and visits the zoo.', minAccuracy: 93, minWpm: 15 },
  },
  {
    id: 18,
    slug: 'shift-and-capital-letters',
    level: 'intermediate',
    title: 'Shift and capital letters',
    objective: 'Type capital letters using the Shift key on the opposite hand.',
    explanation: [
      'To type a capital letter, hold Shift with one little finger and press the letter with the other hand. The rule is simple: use the Shift key on the opposite side from the letter.',
      'For a capital A (left hand), hold right Shift with your right little finger. For a capital J (right hand), hold left Shift with your left little finger.',
    ],
    newKeys: ['shift'],
    fingerTips: [
      'Left-hand letters: hold right Shift with your right little finger.',
      'Right-hand letters: hold left Shift with your left little finger.',
      'Press Shift first, then the letter, then release both.',
    ],
    exercises: [
      { title: 'Names', text: 'Al Jo Sam Ken Dee Fay Lia Kip' },
      { title: 'Days and places', text: 'Monday Tuesday Friday April June Paris India Tokyo' },
      { title: 'Sentences', text: 'Anna and Ravi met in Delhi. They visited the Red Fort.' },
    ],
    assessment: { text: 'Maya lives in Chennai. Every Sunday, she calls her friend Leo in Lisbon, and they talk about books and films.', minAccuracy: 93, minWpm: 15 },
  },
  {
    id: 19,
    slug: 'apostrophe-question-exclamation',
    level: 'intermediate',
    title: "Apostrophes, ? and !",
    objective: 'Type apostrophes, question marks and exclamation marks.',
    explanation: [
      'The apostrophe is on the key to the right of ; and is pressed by your right little finger. The question mark is Shift + / and the exclamation mark is Shift + 1.',
      "Apostrophes appear in short forms like don't and it's. Question and exclamation marks end sentences, just like a full stop.",
    ],
    newKeys: ["'", '?', '!'],
    fingerTips: [
      "Apostrophe: right little finger, one key right of ;.",
      'Question mark: hold left Shift, right little finger presses /.',
      'Exclamation mark: hold right Shift, left little finger reaches up to 1.',
    ],
    exercises: [
      { title: 'Short forms', text: "it's don't can't I'm we're you'll she's isn't" },
      { title: 'Questions and answers', text: 'Is it ready? Yes! Where is Sam? Over here!' },
      { title: 'Mixed', text: "Don't worry, it's fine. Can you help me? Of course!" },
    ],
    assessment: { text: "Where's the meeting? It's in Room B, isn't it? Yes, and don't be late! We'll start at ten sharp.", minAccuracy: 93, minWpm: 15 },
  },
  {
    id: 20,
    slug: 'intermediate-check',
    level: 'intermediate',
    title: 'Intermediate check',
    objective: 'Type full sentences with capitals and punctuation accurately.',
    explanation: [
      'This check brings together every letter, capitals and the punctuation you have learned. It reads like real writing, which is what touch typing is for.',
      'Read a word or two ahead of where you are typing. It keeps your rhythm steady.',
    ],
    newKeys: [],
    fingerTips: [
      'Use opposite-hand Shift for every capital.',
      'Keep your eyes on the screen even for punctuation.',
    ],
    exercises: [
      { title: 'Warm-up', text: "The bus was late, so we walked. Isn't it lovely?" },
      { title: 'Advice', text: 'Keep calm, check your work, and fix small mistakes.' },
    ],
    assessment: { text: "Good typing starts with good habits. Sit up straight, keep your wrists relaxed, and let each finger do its own job. Don't rush! Is your accuracy high? Then speed will follow.", minAccuracy: 93, minWpm: 18 },
  },
];
