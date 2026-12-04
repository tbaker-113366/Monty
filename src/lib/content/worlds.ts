import type { Skill, World, WorldId } from './types';

export const WORLDS: World[] = [
  { id: 'counting-cove', name: 'Counting Cove', badge: '123', available: true, unlockOrder: 1 },
  { id: 'bond-bay', name: 'Bond Bay', badge: '10', available: true, unlockOrder: 2 },
  { id: 'plus-peaks', name: 'Plus Peaks', badge: '+', available: false, unlockOrder: 3 },
  { id: 'times-town', name: 'Times Town', badge: '×', available: false, unlockOrder: 4 },
  { id: 'fraction-falls', name: 'Fraction Falls', badge: '½', available: false, unlockOrder: 5 },
  { id: 'coin-castle', name: 'Coin Castle', badge: '£', available: false, unlockOrder: 6 },
  { id: 'clock-island', name: 'Clock Island', badge: '3:00', available: false, unlockOrder: 7 },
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
];

export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;
export const skillById = (id: string) => SKILLS.find((s) => s.id === id);
export const skillsInWorld = (id: WorldId) =>
  SKILLS.filter((s) => s.world === id).sort((a, b) => a.unlockOrder - b.unlockOrder);
