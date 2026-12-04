import type { Skill, World, WorldId } from './types';

export const WORLDS: World[] = [
  { id: 'counting-cove', name: 'Counting Cove', badge: '123', available: true, unlockOrder: 1 },
  { id: 'bond-bay', name: 'Bond Bay', badge: '10', available: true, unlockOrder: 2, requires: 'counting-cove' },
  { id: 'plus-peaks', name: 'Plus Peaks', badge: '+', available: true, unlockOrder: 3, requires: 'bond-bay' },
  { id: 'times-town', name: 'Times Town', badge: '×', available: true, unlockOrder: 4, requires: 'counting-cove' },
  { id: 'fraction-falls', name: 'Fraction Falls', badge: '½', available: true, unlockOrder: 5, requires: 'times-town' },
  { id: 'coin-castle', name: 'Coin Castle', badge: '£', available: true, unlockOrder: 6, requires: 'counting-cove' },
  { id: 'clock-island', name: 'Clock Island', badge: '3:00', available: true, unlockOrder: 7, requires: 'counting-cove' },
];

/** National Curriculum (England) number strands, Years 1–3. */
export const SKILLS: Skill[] = [
  // Counting Cove — counting and place value
  { id: 'cc-count-20', world: 'counting-cove', year: 1, name: 'Count objects to 20', curriculumRef: 'Y1 NPV: identify and represent numbers using objects and pictorial representations', unlockOrder: 1 },
  { id: 'cc-one-more-less', world: 'counting-cove', year: 1, name: 'One more and one less', curriculumRef: 'Y1 NPV: given a number, identify one more and one less', unlockOrder: 2 },
  { id: 'cc-tens-ones', world: 'counting-cove', year: 2, name: 'Tens and ones to 100', curriculumRef: 'Y2 NPV: recognise the place value of each digit in a two-digit number (tens, ones)', unlockOrder: 3 },
  { id: 'cc-compare', world: 'counting-cove', year: 2, name: 'Compare numbers to 100', curriculumRef: 'Y2 NPV: compare and order numbers from 0 up to 100', unlockOrder: 4 },
  { id: 'cc-hto', world: 'counting-cove', year: 3, name: 'Hundreds, tens and ones', curriculumRef: 'Y3 NPV: recognise the place value of each digit in a three-digit number (hundreds, tens, ones)', unlockOrder: 5 },
  { id: 'cc-10-100-more-less', world: 'counting-cove', year: 3, name: '10 or 100 more or less', curriculumRef: 'Y3 NPV: find 10 or 100 more or less than a given number', unlockOrder: 6 },
  // Bond Bay — number bonds
  { id: 'bb-bonds-10', world: 'bond-bay', year: 1, name: 'Bonds to 10', curriculumRef: 'Y1 AS: represent and use number bonds and related subtraction facts within 20', unlockOrder: 1 },
  { id: 'bb-bridge-10', world: 'bond-bay', year: 1, name: 'Adding through 10', curriculumRef: 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', unlockOrder: 2 },
  { id: 'bb-bonds-20', world: 'bond-bay', year: 1, name: 'Bonds to 20', curriculumRef: 'Y1 AS: represent and use number bonds and related subtraction facts within 20', unlockOrder: 3 },
  { id: 'bb-tens-100', world: 'bond-bay', year: 2, name: 'Tens that make 100', curriculumRef: 'Y2 AS: recall and use addition and subtraction facts to 20 fluently, and derive and use related facts up to 100', unlockOrder: 4 },
  { id: 'bb-bonds-100', world: 'bond-bay', year: 3, name: 'Bonds to 100', curriculumRef: 'Y3 AS: add and subtract numbers mentally', unlockOrder: 5 },
  // Plus Peaks — addition and subtraction
  { id: 'pp-add-20', world: 'plus-peaks', year: 1, name: 'Adding within 20', curriculumRef: 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', unlockOrder: 1 },
  { id: 'pp-sub-20', world: 'plus-peaks', year: 1, name: 'Taking away within 20', curriculumRef: 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', unlockOrder: 2 },
  { id: 'pp-add-tens', world: 'plus-peaks', year: 2, name: 'Adding tens', curriculumRef: 'Y2 AS: add and subtract numbers mentally, including a two-digit number and tens', unlockOrder: 3 },
  { id: 'pp-add-ones', world: 'plus-peaks', year: 2, name: 'Adding ones past a ten', curriculumRef: 'Y2 AS: add and subtract numbers mentally, including a two-digit number and ones', unlockOrder: 4 },
  { id: 'pp-sub-tens-3d', world: 'plus-peaks', year: 3, name: 'Taking away tens from 3-digit numbers', curriculumRef: 'Y3 AS: add and subtract numbers mentally, including a three-digit number and tens', unlockOrder: 5 },
  // Times Town — multiplication and division
  { id: 'tt-groups', world: 'times-town', year: 1, name: 'Equal groups', curriculumRef: 'Y1 MD: solve one-step problems involving multiplication and division, by calculating the answer using concrete objects, pictorial representations and arrays', unlockOrder: 1 },
  { id: 'tt-tables-2-5-10', world: 'times-town', year: 2, name: '2, 5 and 10 times tables', curriculumRef: 'Y2 MD: recall and use multiplication and division facts for the 2, 5 and 10 multiplication tables', unlockOrder: 2 },
  { id: 'tt-share', world: 'times-town', year: 2, name: 'Sharing equally', curriculumRef: 'Y2 MD: calculate mathematical statements for multiplication and division within the multiplication tables', unlockOrder: 3 },
  { id: 'tt-tables-3-4-8', world: 'times-town', year: 3, name: '3, 4 and 8 times tables', curriculumRef: 'Y3 MD: recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables', unlockOrder: 4 },
  // Fraction Falls — fractions
  { id: 'ff-half', world: 'fraction-falls', year: 1, name: 'Halves', curriculumRef: 'Y1 F: recognise, find and name a half as one of two equal parts of an object, shape or quantity', unlockOrder: 1 },
  { id: 'ff-quarter', world: 'fraction-falls', year: 1, name: 'Quarters', curriculumRef: 'Y1 F: recognise, find and name a quarter as one of four equal parts of an object, shape or quantity', unlockOrder: 2 },
  { id: 'ff-name', world: 'fraction-falls', year: 2, name: 'Naming fractions of shapes', curriculumRef: 'Y2 F: recognise, find, name and write fractions 1/3, 1/4, 2/4 and 3/4 of a length, shape, set of objects or quantity', unlockOrder: 3 },
  { id: 'ff-of-amount', world: 'fraction-falls', year: 3, name: 'Fractions of amounts', curriculumRef: 'Y3 F: recognise, find and write fractions of a discrete set of objects: unit fractions and non-unit fractions with small denominators', unlockOrder: 4 },
  // Coin Castle — money
  { id: 'co-coins', world: 'coin-castle', year: 1, name: 'Counting coins', curriculumRef: 'Y1 M: recognise and know the value of different denominations of coins and notes', unlockOrder: 1 },
  { id: 'co-total', world: 'coin-castle', year: 2, name: 'Adding up coins', curriculumRef: 'Y2 M: recognise and use symbols for pounds (£) and pence (p); combine amounts to make a particular value', unlockOrder: 2 },
  { id: 'co-change', world: 'coin-castle', year: 3, name: 'Change from £1', curriculumRef: 'Y3 M: add and subtract amounts of money to give change, using both £ and p in practical contexts', unlockOrder: 3 },
  // Clock Island — time
  { id: 'ci-oclock-half', world: 'clock-island', year: 1, name: "O'clock and half past", curriculumRef: 'Y1 M: tell the time to the hour and half past the hour and draw the hands on a clock face to show these times', unlockOrder: 1 },
  { id: 'ci-quarter', world: 'clock-island', year: 2, name: 'Quarter past and quarter to', curriculumRef: 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', unlockOrder: 2 },
  { id: 'ci-five-minutes', world: 'clock-island', year: 2, name: 'Time to 5 minutes', curriculumRef: 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', unlockOrder: 3 },
  { id: 'ci-duration', world: 'clock-island', year: 3, name: 'How long it takes', curriculumRef: 'Y3 M: compare durations of events', unlockOrder: 4 },
];

export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;
export const skillById = (id: string) => SKILLS.find((s) => s.id === id);
export const skillsInWorld = (id: WorldId) =>
  SKILLS.filter((s) => s.world === id).sort((a, b) => a.unlockOrder - b.unlockOrder);
