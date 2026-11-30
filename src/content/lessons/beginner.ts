import type { Lesson } from './types';

/** Lessons 1–10: the home row, then the top-row letters. */
export const beginnerLessons: Lesson[] = [
  {
    id: 1,
    slug: 'home-keys-f-and-j',
    level: 'beginner',
    title: 'Find your home: F and J',
    objective: 'Place your index fingers on F and J without looking, and press the space bar with your thumb.',
    explanation: [
      'Touch typing starts from one resting position called the home row. Every other key is reached from here, and your fingers always come back to it.',
      'Feel for the small bumps on F and J. They are there so you can find home without looking down. Rest your left index finger on F and your right index finger on J.',
    ],
    newKeys: ['f', 'j', ' '],
    fingerTips: [
      'Left index finger rests on F, right index finger on J.',
      'Either thumb presses the space bar; pick one and stay with it.',
      'Keep your wrists relaxed and slightly raised, not resting on the desk.',
    ],
    exercises: [
      { title: 'Press each key', text: 'fff jjj fff jjj ff jj ff jj f j f j' },
      { title: 'Swap hands', text: 'fj fj jf jf ffj jjf fjf jfj fj jf' },
    ],
    assessment: { text: 'jf fj fff jjj fjf jfj ffj jjf fj jf ff jj fjj jff', minAccuracy: 90, minWpm: 0 },
  },
  {
    id: 2,
    slug: 'middle-fingers-d-and-k',
    level: 'beginner',
    title: 'Middle fingers: D and K',
    objective: 'Type D and K with your middle fingers while your index fingers stay home.',
    explanation: [
      'With your index fingers on F and J, your middle fingers fall naturally onto D and K. You don\'t move your hand to reach them; you only press down.',
      'Say the letters quietly as you type them. It helps your brain link each letter to a finger.',
    ],
    newKeys: ['d', 'k'],
    fingerTips: [
      'Left middle finger presses D, right middle finger presses K.',
      'Lift only the finger that types; the others stay resting on their keys.',
    ],
    exercises: [
      { title: 'New keys', text: 'ddd kkk ddd kkk dk kd dk kd dd kk' },
      { title: 'Mix with F and J', text: 'fd jk df kj fdf jkj dfd kjk fd jk' },
    ],
    assessment: { text: 'fdk jkd dkf kdj fjd jfk ddf kkj fdj kjf dfj jdk', minAccuracy: 90, minWpm: 0 },
  },
  {
    id: 3,
    slug: 'ring-fingers-s-and-l',
    level: 'beginner',
    title: 'Ring fingers: S and L',
    objective: 'Use your ring fingers for S and L and type short home-row patterns.',
    explanation: [
      'Ring fingers are the least independent fingers, so they feel clumsy at first. That is normal. Slow, accurate presses train them faster than rushing.',
      'Keep all eight fingers resting on the home row: S D F with the left hand, J K L with the right.',
    ],
    newKeys: ['s', 'l'],
    fingerTips: [
      'Left ring finger presses S, right ring finger presses L.',
      'If your hand lifts when you press S or L, slow down and press with the finger only.',
    ],
    exercises: [
      { title: 'New keys', text: 'sss lll sl ls sss lll sl ls ss ll' },
      { title: 'Roll across the row', text: 'sdf lkj fds jkl sdf lkj sl ls fs jl' },
      { title: 'Pairs', text: 'fdsl jkls sdfj lkjf ssdd llkk' },
    ],
    assessment: { text: 'sdf jkl fds lkj sjd lfk dls ksf jsl fkd slj dkf', minAccuracy: 90, minWpm: 0 },
  },
  {
    id: 4,
    slug: 'little-fingers-a-and-semicolon',
    level: 'beginner',
    title: 'Little fingers: A and semicolon',
    objective: 'Complete the home row with A and ; and type your first real words.',
    explanation: [
      'Your little fingers rest on A and the semicolon key. Now all eight fingers have a home: A S D F for the left hand and J K L ; for the right.',
      'With A added, you can already type real words such as "add", "ask" and "fall".',
    ],
    newKeys: ['a', ';'],
    fingerTips: [
      'Left little finger presses A, right little finger presses ;.',
      'Little fingers are short: curve your other fingers slightly so the little fingers can reach comfortably.',
    ],
    exercises: [
      { title: 'New keys', text: 'aaa ;;; a; ;a aaa ;;; a; ;a aa ;;' },
      { title: 'The whole home row', text: 'asdf jkl; fdsa ;lkj asdf jkl; fdsa ;lkj' },
      { title: 'First words', text: 'a as ad add all ask lad sad dad fad' },
    ],
    assessment: { text: 'asdf jkl; a lad; a dad; all fall; ask a lass; add salad;', minAccuracy: 90, minWpm: 0 },
  },
  {
    id: 5,
    slug: 'home-row-words',
    level: 'beginner',
    title: 'Your first home-row words',
    objective: 'Type whole words using only the home row, keeping a steady rhythm.',
    explanation: [
      'Typing letters one by one is a start. Typing whole words is where touch typing begins to feel natural. Your fingers learn common shapes like "as", "all" and "add".',
      'Aim for an even rhythm: the same small gap between every key, including the space bar.',
    ],
    newKeys: [],
    fingerTips: [
      'Return each finger to its home key straight after pressing.',
      'Double letters like "ll" in "fall" are typed by the same finger twice; keep it light.',
    ],
    exercises: [
      { title: 'Short words', text: 'as ask all add lad sad dad fall flask' },
      { title: 'Phrases', text: 'alas a lad falls; dad asks; add salsa' },
      { title: 'Longer words', text: 'a sad lass; all dads ask; alfalfa salad' },
    ],
    assessment: { text: 'a lad asks dad; all lads fall; dad adds salsa; a flask falls; ask a lass', minAccuracy: 90, minWpm: 0 },
  },
  {
    id: 6,
    slug: 'index-reach-g-and-h',
    level: 'beginner',
    title: 'Index reach: G and H',
    objective: 'Reach G and H with your index fingers and return to F and J.',
    explanation: [
      'G and H sit in the middle of the keyboard, between the two hands. Your index fingers stretch sideways to reach them, then slide straight back home.',
      'This is your first reach away from the home row. The skill you build here, reaching out and coming back, is the same for every key that follows.',
    ],
    newKeys: ['g', 'h'],
    fingerTips: [
      'Left index finger reaches right from F to G.',
      'Right index finger reaches left from J to H.',
      'Keep your other fingers anchored on the home row while you reach.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'fgf jhj fgf jhj gg hh gh hg fg jh' },
      { title: 'Words', text: 'gas has had hall half glad flag dash shall flash' },
      { title: 'Phrases', text: 'a glad lad has a flag; dad had a half glass' },
    ],
    assessment: { text: 'a glad lad has a flag; dad shall add half a glass; all lads dash a hall', minAccuracy: 90, minWpm: 8 },
  },
  {
    id: 7,
    slug: 'top-row-e-and-i',
    level: 'beginner',
    title: 'Up to E and I',
    objective: 'Reach up to E and I with your middle fingers.',
    explanation: [
      'E is the most common letter in English, so this lesson unlocks a huge number of words. Your middle fingers reach up and slightly left to E and I.',
      'Move only the finger, not the whole hand. Your index fingers should still feel the bumps on F and J.',
    ],
    newKeys: ['e', 'i'],
    fingerTips: [
      'Left middle finger reaches up from D to E.',
      'Right middle finger reaches up from K to I.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'ded kik ded kik de ki ed ik' },
      { title: 'Words', text: 'she is he did hide life side like file idea' },
      { title: 'Phrases', text: 'she likes a fish dish; he feels glad; aid a kid' },
    ],
    assessment: { text: 'she said he had a glass dish; a kid slides as dad fishes; ideal fields lie ahead', minAccuracy: 90, minWpm: 8 },
  },
  {
    id: 8,
    slug: 'top-row-r-and-u',
    level: 'beginner',
    title: 'Up to R and U',
    objective: 'Reach R and U with your index fingers.',
    explanation: [
      'Your index fingers cover two columns each, so they do more work than any other finger. R and U are straight above F and J, slightly to the left.',
      'Practise the reach slowly until it feels automatic. Speed comes later.',
    ],
    newKeys: ['r', 'u'],
    fingerTips: [
      'Left index finger reaches up from F to R.',
      'Right index finger reaches up from J to U.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'frf juj frf juj fr ju rf uj' },
      { title: 'Words', text: 'fur rule sure user rush ride fire hire area dear' },
      { title: 'Phrases', text: 'a red rug is sure; her rule is fair; she rushes ahead' },
    ],
    assessment: { text: 'a user asked her dad if surge rules are fair; he rushed his ideas', minAccuracy: 90, minWpm: 10 },
  },
  {
    id: 9,
    slug: 'top-row-t-and-y',
    level: 'beginner',
    title: 'Up to T and Y',
    objective: 'Reach T and Y, the furthest index-finger keys on the top row.',
    explanation: [
      'T and Y are the longest reaches so far: up and towards the middle. With them you can type "the", the most common word in English.',
      'Watch for the right index finger: Y belongs to it, not the left hand.',
    ],
    newKeys: ['t', 'y'],
    fingerTips: [
      'Left index finger reaches up and right from F to T.',
      'Right index finger reaches up and left from J to Y.',
    ],
    exercises: [
      { title: 'Reach and return', text: 'ftf jyj ftf jyj ft jy tf yj' },
      { title: 'Words', text: 'the they that yet try stay day year tidy light' },
      { title: 'Phrases', text: 'they said the day is easy; try it yet' },
    ],
    assessment: { text: 'the tired kids stayed at the lake; they really try hard; a light rest is easy', minAccuracy: 90, minWpm: 10 },
  },
  {
    id: 10,
    slug: 'beginner-check',
    level: 'beginner',
    title: 'Beginner check',
    objective: 'Show that you can type the home row and the keys above it accurately.',
    explanation: [
      'You now know 16 letters plus the semicolon and space. This lesson mixes all of them so you can check your progress before the next level.',
      'Accuracy matters more than speed. If you make a mistake, fix it calmly and carry on.',
    ],
    newKeys: [],
    fingerTips: [
      'Before you start, place your fingers on the home row and feel the bumps on F and J.',
      'Look at the screen, not your hands. Trust the reaches you have practised.',
    ],
    exercises: [
      { title: 'Reach review', text: 'fgf jhj ded kik frf juj ftf jyj' },
      { title: 'Words', text: 'first third sugar tidy kettle duty lately sight' },
      { title: 'Sentence', text: 'she had a great idea; they laughed at their dirty files' },
    ],
    assessment: { text: 'the eight kids hiked a high ridge; they shared fresh fruit at the lake; at dusk they rested; it is a great day', minAccuracy: 90, minWpm: 12 },
  },
];
