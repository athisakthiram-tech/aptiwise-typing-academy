import type { Lesson } from './types';

/** Lessons 21–30: numbers, symbols, speed, flow and the final assessment. */
export const advancedLessons: Lesson[] = [
  {
    id: 21,
    slug: 'numbers-1-to-5',
    level: 'advanced',
    title: 'Numbers 1 to 5',
    objective: 'Type the numbers 1 to 5 with your left hand without looking.',
    explanation: [
      'The number row is the longest reach on the keyboard: two rows up from home. Each finger keeps its own column, so the finger that types Q also types 1.',
      'Your left index finger covers two numbers, 4 and 5, just as it covers R and T.',
    ],
    newKeys: ['1', '2', '3', '4', '5'],
    fingerTips: [
      '1: left little finger. 2: left ring finger. 3: left middle finger.',
      '4 and 5: left index finger.',
      'Reach up and come straight back to the home row after each number.',
    ],
    exercises: [
      { title: 'Columns', text: 'aqa1 sws2 ded3 frf4 ftf5 1 2 3 4 5' },
      { title: 'Groups', text: '12 23 34 45 51 135 245 1234 54321' },
      { title: 'In a sentence', text: 'I have 3 cats, 2 dogs and 1 parrot.' },
    ],
    assessment: { text: 'Buy 4 apples, 2 lemons and 5 eggs. Room 3 seats 12 people, and the bus leaves at 4. We need 15 chairs for 25 guests.', minAccuracy: 95, minWpm: 15 },
  },
  {
    id: 22,
    slug: 'numbers-6-to-0',
    level: 'advanced',
    title: 'Numbers 6 to 0',
    objective: 'Type the numbers 6 to 0 with your right hand and combine all ten digits.',
    explanation: [
      'The right hand covers 6, 7, 8, 9 and 0. The right index finger takes both 6 and 7; many people wrongly use the left hand for 6.',
      'With all ten digits you can type years, prices, phone numbers and codes.',
    ],
    newKeys: ['6', '7', '8', '9', '0'],
    fingerTips: [
      '6 and 7: right index finger.',
      '8: right middle finger. 9: right ring finger. 0: right little finger.',
    ],
    exercises: [
      { title: 'Columns', text: 'jyj6 juj7 kik8 lol9 ;p;0 6 7 8 9 0' },
      { title: 'Groups', text: '67 78 89 90 60 789 1960 2026 1000' },
      { title: 'In a sentence', text: 'My flat is number 806, and the code is 7790.' },
    ],
    assessment: { text: 'The train has 10 coaches and 680 seats. Last year, about 9,750 people used it every day, and 48 staff kept it running.', minAccuracy: 95, minWpm: 15 },
  },
  {
    id: 23,
    slug: 'times-dates-and-hyphens',
    level: 'advanced',
    title: 'Times, dates and hyphens',
    objective: 'Type times with a colon, dates and words joined by hyphens.',
    explanation: [
      'The colon is Shift + ; and appears in times such as 9:30. The hyphen is on the number row, to the right of 0, and joins words like "well-known" and dates like 2026-04-07.',
      'Both keys belong to your right little finger.',
    ],
    newKeys: ['-', ':'],
    fingerTips: [
      'Colon: hold left Shift, right little finger presses ;.',
      'Hyphen: right little finger reaches up past 0.',
    ],
    exercises: [
      { title: 'Times', text: '9:30 10:45 12:00 6:15 7:05 11:20' },
      { title: 'Dates and words', text: '2026-03-15 2025-12-01 x-ray e-mail well-known up-to-date' },
      { title: 'In a sentence', text: 'The meeting runs 9:00-10:30 on 2026-04-07.' },
    ],
    assessment: { text: 'Shop hours: Monday-Friday 9:00-18:00, Saturday 10:00-14:00. Note: the store closes early on 2026-12-24 at 13:30.', minAccuracy: 95, minWpm: 18 },
  },
  {
    id: 24,
    slug: 'quotes-and-brackets',
    level: 'advanced',
    title: 'Quotes and brackets',
    objective: 'Type quotation marks and round brackets accurately.',
    explanation: [
      'Double quotation marks are Shift + the apostrophe key. Round brackets are Shift + 9 and Shift + 0.',
      'Quotes and brackets come in pairs. Typing both halves carefully is a good test of accuracy.',
    ],
    newKeys: ['"', '(', ')'],
    fingerTips: [
      'Quotation mark: hold left Shift, right little finger presses the apostrophe key.',
      '( : hold left Shift, right ring finger presses 9.',
      ') : hold left Shift, right little finger presses 0.',
    ],
    exercises: [
      { title: 'Pairs', text: '(a) (b) (c) "yes" "no" (1) (2)' },
      { title: 'Speech', text: 'She said, "See you at 6." (Bring a coat.)' },
      { title: 'Asides', text: 'The answer (as far as we know) is "maybe".' },
    ],
    assessment: { text: 'Our teacher said, "Practice a little every day." She was right (as usual), and my speed rose from 20 to 35 words per minute.', minAccuracy: 95, minWpm: 18 },
  },
  {
    id: 25,
    slug: 'everyday-symbols',
    level: 'advanced',
    title: 'Everyday symbols',
    objective: 'Type the symbols used in emails, prices and percentages.',
    explanation: [
      'Symbols such as @, #, $, % and & live on the number row and need Shift. You meet them in email addresses, order numbers, prices and company names.',
      'Each symbol uses the same finger as the number below it.',
    ],
    newKeys: ['@', '#', '$', '%', '&'],
    fingerTips: [
      '@ = Shift + 2 (left ring). # = Shift + 3 (left middle).',
      '$ = Shift + 4 and % = Shift + 5 (left index), with right Shift.',
      '& = Shift + 7 (right index), with left Shift.',
    ],
    exercises: [
      { title: 'Symbols', text: '@ # $ % & @@ ## $$ %% &&' },
      { title: 'In use', text: 'name@example.com #1 $25 50% R&D' },
      { title: 'In a sentence', text: 'Email us at hello@example.com for a 10% discount.' },
    ],
    assessment: { text: 'Order #4512 costs $38, and shipping is free over $50. Send questions to help@example.org. Save 15% this week at Smith & Sons!', minAccuracy: 95, minWpm: 18 },
  },
  {
    id: 26,
    slug: 'common-words-for-speed',
    level: 'advanced',
    title: 'Common words for speed',
    objective: 'Build speed on the words that appear most often in English.',
    explanation: [
      'A small set of words makes up a large share of everyday writing. When your fingers type "the", "and" and "with" as single movements, your speed rises naturally.',
      'Push your pace a little in this lesson, but keep accuracy above 95%.',
    ],
    newKeys: [],
    fingerTips: [
      'Think of each common word as one shape, not separate letters.',
      'Keep the space bar part of the rhythm: word, space, word, space.',
    ],
    exercises: [
      { title: 'Top words', text: 'the and that have with this from they will would there their' },
      { title: 'More top words', text: 'about which when make like time just know take people into year' },
    ],
    assessment: { text: 'people know that good work takes time. when you have a plan and stick with it, you will see your speed grow from one week to the next.', minAccuracy: 95, minWpm: 22 },
  },
  {
    id: 27,
    slug: 'tricky-letter-patterns',
    level: 'advanced',
    title: 'Tricky letter patterns',
    objective: 'Type common letter patterns like "th", "ing" and "tion" smoothly.',
    explanation: [
      'Some letter groups appear again and again: th, ing, tion, ough, qu. Practising them as patterns makes long words much easier.',
      'Patterns that switch hands, like "th", are fast. Patterns on one hand, like "tr" or "ed", need extra care.',
    ],
    newKeys: [],
    fingerTips: [
      'For "ing", the right hand types i and n, the left types g.',
      'For "tion", watch the switch from the left index (t) to the right hand (i, o, n).',
    ],
    exercises: [
      { title: 'th', text: 'th the then there through though thought' },
      { title: 'ing and tion', text: 'being going thing nothing nation station action' },
      { title: 'qu and ough', text: 'queen quick quote tough rough enough bright night' },
    ],
    assessment: { text: "Although the night was rough, the station staff kept everything moving. Their quick action brought the nation's trains through the storm.", minAccuracy: 95, minWpm: 22 },
  },
  {
    id: 28,
    slug: 'sentences-that-flow',
    level: 'advanced',
    title: 'Sentences that flow',
    objective: 'Keep a steady rhythm through full sentences.',
    explanation: [
      'Fast typists are not the ones who hit single keys fastest. They are the ones who never stop: they read slightly ahead and keep an even beat.',
      'In this lesson, aim for no pauses between words, even if each word feels a little slower.',
    ],
    newKeys: [],
    fingerTips: [
      'Read one or two words ahead of the cursor.',
      'If you make a mistake, fix it and pick the rhythm straight back up.',
    ],
    exercises: [
      { title: 'Look ahead', text: 'Read a few words ahead while you type.' },
      { title: 'Steady beat', text: 'Keep a steady beat, like a slow drum.' },
    ],
    assessment: { text: 'Smooth typing feels like walking at a steady pace. You look a little ahead, your fingers know the way, and every key lands on time. If you stumble, slow down for a moment and find the rhythm again.', minAccuracy: 95, minWpm: 22 },
  },
  {
    id: 29,
    slug: 'paragraph-practice',
    level: 'advanced',
    title: 'Paragraph practice',
    objective: 'Type a full paragraph with steady speed and high accuracy.',
    explanation: [
      'Real writing comes in paragraphs. Keeping focus for longer is a skill on its own: your speed should stay the same at the end as at the start.',
      'Sit comfortably before you begin, and keep your shoulders relaxed.',
    ],
    newKeys: [],
    fingerTips: [
      'If your hands tire, pause between exercises and shake them out gently.',
      'Keep your wrists floating; resting them on the desk slows down reaches.',
    ],
    exercises: [
      { title: 'Opening', text: 'A river starts as a small stream high in the hills.' },
      { title: 'Building up', text: 'Rain, snow, and springs all feed the flow downstream.' },
    ],
    assessment: { text: 'Rivers shape the land in quiet ways. Over thousands of years, moving water carves valleys, carries soil to the sea, and builds fertile plains where farms can grow. Many great cities began beside a river, because it offered water, food, and a road for trade long before trains or trucks existed.', minAccuracy: 95, minWpm: 25 },
  },
  {
    id: 30,
    slug: 'final-assessment',
    level: 'advanced',
    title: 'Final assessment',
    objective: 'Show that you can touch type letters, capitals, numbers and symbols accurately at a steady speed.',
    explanation: [
      'This is the last lesson of the course. The text uses everything you have learned: letters, capitals, numbers, punctuation and symbols.',
      'Take a breath before you start. Accuracy first; speed will be there.',
    ],
    newKeys: [],
    fingerTips: [
      'Start with your fingers on the home row and your eyes on the screen.',
      'If you feel yourself rushing, ease off for a sentence.',
    ],
    exercises: [
      { title: 'Warm-up', text: "Ready? Let's check a few keys: q, z, 7, (, \", @, %, &, ? and !" },
    ],
    assessment: { text: "Congratulations on reaching the final lesson! Over 29 lessons you learned the home row, every letter, capitals, numbers (0-9), and symbols like @, #, $ and %. Today's test asks for 95% accuracy at 25 words per minute. Take a breath, keep your eyes on the screen, and type at a pace you can hold.", minAccuracy: 95, minWpm: 25 },
  },
];
