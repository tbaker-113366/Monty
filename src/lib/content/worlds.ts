import type { Skill, World, WorldId } from './types';

export const WORLDS: World[] = [
  // Sunny Sea: World 1
  { id: 'counting-cove', name: 'Counting Cove', topic: 'Counting & place value', badge: '123', sea: 'sunny-sea', available: true, unlockOrder: 1 },
  { id: 'bond-bay', name: 'Bond Bay', topic: 'Number bonds to 10 & 20', badge: '10', sea: 'sunny-sea', available: true, unlockOrder: 2, requires: 'counting-cove' },
  { id: 'plus-peaks', name: 'Plus Peaks', topic: 'Adding', badge: '+', sea: 'sunny-sea', available: true, unlockOrder: 3, requires: 'bond-bay' },
  { id: 'times-town', name: 'Times Town', topic: '2, 5 & 10 times tables', badge: '×', sea: 'sunny-sea', available: true, unlockOrder: 4, requires: 'plus-peaks' },
  { id: 'coin-castle', name: 'Coin Castle', topic: 'Money', badge: '£', sea: 'sunny-sea', available: true, unlockOrder: 5, requires: 'times-town' },
  { id: 'clock-island', name: 'Clock Island', topic: 'Telling the time', badge: '3:00', sea: 'sunny-sea', available: true, unlockOrder: 6, requires: 'coin-castle' },
  { id: 'fraction-falls', name: 'Fraction Falls', topic: 'Halves & quarters', badge: '½', sea: 'sunny-sea', available: true, unlockOrder: 7, requires: 'clock-island' },
  // Far Away Worlds: World 2, opens after Fraction Falls
  { id: 'minus-glacier', name: 'Minus Glacier', topic: 'Take away', badge: '−', sea: 'far-away', available: true, unlockOrder: 8, requires: 'fraction-falls' },
  { id: 'measure-jungle', name: 'Measure Jungle', topic: 'Length & height', badge: 'cm', sea: 'far-away', available: true, unlockOrder: 9, requires: 'minus-glacier' },
  { id: 'tally-dunes', name: 'Tally Dunes', topic: 'Charts & tallies', badge: 'IIII', sea: 'far-away', available: true, unlockOrder: 10, requires: 'measure-jungle' },
  { id: 'pattern-reef', name: 'Pattern Reef', topic: 'Patterns & odd/even', badge: '○△', sea: 'far-away', available: true, unlockOrder: 11, requires: 'tally-dunes' },
  { id: 'share-volcano', name: 'Share Volcano', topic: 'Sharing & grouping', badge: '÷', sea: 'far-away', available: true, unlockOrder: 12, requires: 'pattern-reef' },
  { id: 'candy-doubles', name: 'Candy Doubles', topic: 'Doubling & halving', badge: '×2', sea: 'far-away', available: true, unlockOrder: 13, requires: 'share-volcano' },
  { id: 'compass-clouds', name: 'Compass Clouds', topic: 'Position & direction', badge: 'N', sea: 'far-away', available: true, unlockOrder: 14, requires: 'candy-doubles' },
  { id: 'shape-space', name: 'Shape Space', topic: '2D & 3D shapes', badge: '△□', sea: 'far-away', available: true, unlockOrder: 15, requires: 'compass-clouds' },
];

export const SEAS = [
  { id: 'sunny-sea', name: 'Sunny Sea', number: 1 },
  { id: 'far-away', name: 'Far Away Worlds', number: 2 },
] as const;

/** National Curriculum (England) number strands, Years 1–3. */
export const SKILLS: Skill[] = [
  // Counting Cove — counting and place value
  { id: 'cc-count-20', world: 'counting-cove', year: 1, name: 'Count objects to 20', curriculumRef: 'Y1 NPV: identify and represent numbers using objects and pictorial representations', unlockOrder: 1 },
  { id: 'cc-one-more-less', world: 'counting-cove', year: 1, name: 'One more and one less', curriculumRef: 'Y1 NPV: given a number, identify one more and one less', unlockOrder: 2 },
  { id: 'cc-count-100', world: 'counting-cove', year: 1, name: 'Counting to 100, forwards and back', curriculumRef: 'Y1 NPV: count to and across 100, forwards and backwards, beginning with 0 or 1, or from any given number; read and write numbers to 100 in numerals and words', unlockOrder: 3 },
  { id: 'cc-tens-ones', world: 'counting-cove', year: 2, name: 'Tens and ones to 100', curriculumRef: 'Y2 NPV: recognise the place value of each digit in a two-digit number (tens, ones)', unlockOrder: 4 },
  { id: 'cc-compare', world: 'counting-cove', year: 2, name: 'Compare numbers to 100', curriculumRef: 'Y2 NPV: compare and order numbers from 0 up to 100', unlockOrder: 5 },
  { id: 'cc-hto', world: 'counting-cove', year: 3, name: 'Hundreds, tens and ones', curriculumRef: 'Y3 NPV: recognise the place value of each digit in a three-digit number (hundreds, tens, ones)', unlockOrder: 6 },
  { id: 'cc-10-100-more-less', world: 'counting-cove', year: 3, name: '10 or 100 more or less', curriculumRef: 'Y3 NPV: find 10 or 100 more or less than a given number', unlockOrder: 7 },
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
  { id: 'ff-tenths', world: 'fraction-falls', year: 3, name: 'Counting in tenths', curriculumRef: 'Y3 F: count up and down in tenths; recognise that tenths arise from dividing an object into 10 equal parts', unlockOrder: 5 },
  { id: 'ff-compare-add', world: 'fraction-falls', year: 3, name: 'Comparing and adding fractions', curriculumRef: 'Y3 F: compare and order unit fractions, and fractions with the same denominators; add and subtract fractions with the same denominator within one whole', unlockOrder: 6 },
  // Coin Castle — money
  { id: 'co-coins', world: 'coin-castle', year: 1, name: 'Counting coins', curriculumRef: 'Y1 M: recognise and know the value of different denominations of coins and notes', unlockOrder: 1 },
  { id: 'co-total', world: 'coin-castle', year: 2, name: 'Adding up coins', curriculumRef: 'Y2 M: recognise and use symbols for pounds (£) and pence (p); combine amounts to make a particular value', unlockOrder: 2 },
  { id: 'co-change', world: 'coin-castle', year: 3, name: 'Change from £1', curriculumRef: 'Y3 M: add and subtract amounts of money to give change, using both £ and p in practical contexts', unlockOrder: 3 },
  { id: 'co-column', world: 'coin-castle', year: 3, name: 'Column adding and taking away', curriculumRef: 'Y3 AS: add and subtract numbers with up to three digits, using formal written methods of columnar addition and subtraction; estimate the answer and use inverse operations to check', unlockOrder: 4 },
  // Clock Island — time
  { id: 'ci-oclock-half', world: 'clock-island', year: 1, name: "O'clock and half past", curriculumRef: 'Y1 M: tell the time to the hour and half past the hour and draw the hands on a clock face to show these times', unlockOrder: 1 },
  { id: 'ci-quarter', world: 'clock-island', year: 2, name: 'Quarter past and quarter to', curriculumRef: 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', unlockOrder: 2 },
  { id: 'ci-five-minutes', world: 'clock-island', year: 2, name: 'Time to 5 minutes', curriculumRef: 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', unlockOrder: 3 },
  { id: 'ci-duration', world: 'clock-island', year: 3, name: 'How long it takes', curriculumRef: 'Y3 M: compare durations of events', unlockOrder: 4 },
  { id: 'ci-roman-24h', world: 'clock-island', year: 3, name: 'Roman numerals and 24-hour time', curriculumRef: 'Y3 M: tell and write the time from an analogue clock, including using Roman numerals from I to XII, and 12-hour and 24-hour clocks', unlockOrder: 5 },
  // Minus Glacier — subtraction
  { id: 'mg-take-10', world: 'minus-glacier', year: 1, name: 'Taking away within 10', curriculumRef: 'Y1 AS: read, write and interpret mathematical statements involving subtraction (−) and equals (=) signs', unlockOrder: 1 },
  { id: 'mg-count-back', world: 'minus-glacier', year: 1, name: 'Counting back within 20', curriculumRef: 'Y1 AS: subtract one-digit and two-digit numbers to 20, including zero', unlockOrder: 2 },
  { id: 'mg-difference', world: 'minus-glacier', year: 2, name: 'Finding the difference', curriculumRef: 'Y2 AS: solve problems with subtraction, including finding the difference', unlockOrder: 3 },
  { id: 'mg-sub-2digit', world: 'minus-glacier', year: 2, name: 'Taking ones from a 2-digit number', curriculumRef: 'Y2 AS: subtract numbers mentally, including a two-digit number and ones', unlockOrder: 4 },
  // Measure Jungle — length and height
  { id: 'mj-taller', world: 'measure-jungle', year: 1, name: 'Tallest and shortest', curriculumRef: 'Y1 M: compare, describe and solve practical problems for lengths and heights (long/short, tall/short)', unlockOrder: 1 },
  { id: 'mj-ruler', world: 'measure-jungle', year: 1, name: 'Measuring in centimetres', curriculumRef: 'Y1 M: measure and begin to record lengths and heights', unlockOrder: 2 },
  { id: 'mj-order', world: 'measure-jungle', year: 2, name: 'Ordering lengths', curriculumRef: 'Y2 M: compare and order lengths and record the results using >, < and =', unlockOrder: 3 },
  { id: 'mj-metres', world: 'measure-jungle', year: 3, name: 'Metres and centimetres', curriculumRef: 'Y3 M: measure, compare, add and subtract lengths (m/cm)', unlockOrder: 4 },
  { id: 'mj-perimeter', world: 'measure-jungle', year: 3, name: 'Perimeter', curriculumRef: 'Y3 M: measure the perimeter of simple 2-D shapes', unlockOrder: 5 },
  // Tally Dunes — statistics (Year 1 sorts and counts first)
  { id: 'td-sort-count', world: 'tally-dunes', year: 1, name: 'Sorting and counting', curriculumRef: 'Y1 NPV: identify and represent numbers using objects and pictorial representations; use the language of equal to, more than, less than (fewer), most, least', unlockOrder: 0 },
  { id: 'td-tally', world: 'tally-dunes', year: 2, name: 'Reading tally marks', curriculumRef: 'Y2 S: interpret and construct simple tally charts', unlockOrder: 1 },
  { id: 'td-pictogram', world: 'tally-dunes', year: 2, name: 'Reading pictograms', curriculumRef: 'Y2 S: interpret and construct simple pictograms', unlockOrder: 2 },
  { id: 'td-block-graph', world: 'tally-dunes', year: 2, name: 'Block graphs: how many more?', curriculumRef: 'Y2 S: ask and answer questions about totalling and comparing categorical data', unlockOrder: 3 },
  { id: 'td-key', world: 'tally-dunes', year: 3, name: 'Pictograms where a picture is 2', curriculumRef: 'Y3 S: interpret and present data using pictograms with scales', unlockOrder: 4 },
  // Pattern Reef — patterns, counting in steps, odd and even
  { id: 'pr-shape-pattern', world: 'pattern-reef', year: 1, name: 'What comes next?', curriculumRef: 'Y1 G: recognise and create repeating patterns with objects and shapes (non-statutory)', unlockOrder: 1 },
  { id: 'pr-count-2-5-10', world: 'pattern-reef', year: 1, name: 'Counting in 2s, 5s and 10s', curriculumRef: 'Y1 NPV: count in multiples of twos, fives and tens', unlockOrder: 2 },
  { id: 'pr-odd-even', world: 'pattern-reef', year: 2, name: 'Odd and even', curriculumRef: 'Y2 MD: recognise odd and even numbers', unlockOrder: 3 },
  { id: 'pr-count-big-steps', world: 'pattern-reef', year: 3, name: 'Counting in 4s, 8s, 50s and 100s', curriculumRef: 'Y3 NPV: count from 0 in multiples of 4, 8, 50 and 100', unlockOrder: 4 },
  // Share Volcano — division (Year 1 shares real things first)
  { id: 'sv-share-out', world: 'share-volcano', year: 1, name: 'Sharing out', curriculumRef: 'Y1 MD: solve one-step problems involving division, by calculating the answer using concrete objects and pictorial representations', unlockOrder: 0 },
  { id: 'sv-share', world: 'share-volcano', year: 2, name: 'Sharing fairly', curriculumRef: 'Y2 MD: solve problems involving division, using materials and arrays', unlockOrder: 1 },
  { id: 'sv-groups', world: 'share-volcano', year: 2, name: 'Making equal groups', curriculumRef: 'Y2 MD: calculate mathematical statements for division within the multiplication tables', unlockOrder: 2 },
  { id: 'sv-divide-2-5-10', world: 'share-volcano', year: 2, name: 'Dividing by 2, 5 and 10', curriculumRef: 'Y2 MD: recall and use division facts for the 2, 5 and 10 multiplication tables', unlockOrder: 3 },
  { id: 'sv-divide-3-4-8', world: 'share-volcano', year: 3, name: 'Dividing by 3, 4 and 8', curriculumRef: 'Y3 MD: recall and use division facts for the 3, 4 and 8 multiplication tables', unlockOrder: 4 },
  { id: 'sv-split-multiply', world: 'share-volcano', year: 3, name: 'Two-digit times and divide', curriculumRef: 'Y3 MD: write and calculate mathematical statements for multiplication and division using the tables they know, including for two-digit numbers times one-digit numbers, using mental and progressing to formal written methods', unlockOrder: 5 },
  // Candy Doubles — doubling and halving
  { id: 'cd-doubles-10', world: 'candy-doubles', year: 1, name: 'Doubles to 10', curriculumRef: 'Y1 MD: solve one-step problems involving multiplication, using concrete objects (doubles)', unlockOrder: 1 },
  { id: 'cd-doubles-20', world: 'candy-doubles', year: 1, name: 'Doubles to 20', curriculumRef: 'Y1 AS: represent and use number bonds within 20 (doubles)', unlockOrder: 2 },
  { id: 'cd-halves', world: 'candy-doubles', year: 1, name: 'Halving even numbers', curriculumRef: 'Y1 F: find a half of a quantity', unlockOrder: 3 },
  { id: 'cd-near-doubles', world: 'candy-doubles', year: 2, name: 'Near doubles', curriculumRef: 'Y2 AS: recall and use addition facts to 20 fluently, and derive related facts', unlockOrder: 4 },
  // Compass Clouds — position and direction
  { id: 'cp-left-right', world: 'compass-clouds', year: 1, name: 'Left and right', curriculumRef: 'Y1 G: describe position, direction and movement', unlockOrder: 1 },
  { id: 'cp-turns', world: 'compass-clouds', year: 1, name: 'Quarter and half turns', curriculumRef: 'Y1 G: describe movement, including whole, half, quarter and three-quarter turns', unlockOrder: 2 },
  { id: 'cp-compass', world: 'compass-clouds', year: 2, name: 'North, east, south and west', curriculumRef: 'Y2 G: use mathematical vocabulary to describe position, direction and movement, including rotation clockwise and anticlockwise', unlockOrder: 3 },
  // Shape Space — 2D and 3D shapes
  { id: 'ss-2d-names', world: 'shape-space', year: 1, name: 'Naming 2D shapes', curriculumRef: 'Y1 G: recognise and name common 2-D shapes', unlockOrder: 1 },
  { id: 'ss-3d-names', world: 'shape-space', year: 1, name: 'Naming 3D shapes', curriculumRef: 'Y1 G: recognise and name common 3-D shapes', unlockOrder: 2 },
  { id: 'ss-sides', world: 'shape-space', year: 2, name: 'Sides and corners', curriculumRef: 'Y2 G: identify and describe the properties of 2-D shapes, including the number of sides', unlockOrder: 3 },
  { id: 'ss-faces', world: 'shape-space', year: 2, name: 'Faces of 3D shapes', curriculumRef: 'Y2 G: identify and describe the properties of 3-D shapes, including the number of edges, vertices and faces', unlockOrder: 4 },
  { id: 'ss-right-angles', world: 'shape-space', year: 3, name: 'Right angles in shapes', curriculumRef: 'Y3 G: recognise angles as a property of shape; identify right angles', unlockOrder: 5 },
];

export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;
export const skillById = (id: string) => SKILLS.find((s) => s.id === id);
export const skillsInWorld = (id: WorldId) =>
  SKILLS.filter((s) => s.world === id).sort((a, b) => a.unlockOrder - b.unlockOrder);
