import { useCallback, useRef, useState } from 'react';
import { say } from './voice';

/**
 * Monty's jokes: short, kind and checked in advance, like every other line he says.
 * A question, a pause so the child can guess, then the punchline. No jokes about
 * people, bodies or anyone being silly for getting things wrong.
 */
export const JOKES: { q: string; a: string }[] = [
  { q: 'Why was six scared of seven?', a: 'Because seven, eight, nine!' },
  { q: 'Why did the maths book look sad?', a: 'It had too many problems!' },
  { q: 'What did zero say to eight?', a: 'Nice belt!' },
  { q: 'How do you make seven even?', a: 'Take away the s!' },
  { q: 'Why did the two fours skip lunch?', a: 'They already eight!' },
  { q: 'What has hands but can never clap?', a: 'A clock!' },
  { q: 'Why did the clock get sent to its room?', a: 'It tocked back!' },
  { q: 'Why are fish so clever?', a: 'Because they live in schools!' },
  { q: 'What did the triangle say to the circle?', a: "You're pointless!" },
  { q: 'What do you call a dinosaur who is brilliant at maths?', a: 'A dino-sum!' },
  { q: "What is a monster's favourite game?", a: 'Hide and shriek!' },
  { q: 'Why did the cookie go to the doctor?', a: 'Because it felt crummy!' },
  { q: 'What kind of tree does a maths teacher climb?', a: 'Geome-tree!' },
  { q: 'Why did the student do times tables on the floor?', a: 'The teacher said not to use tables!' },
  { q: 'What do you get if you add two bananas to two bananas?', a: 'Four bananas. And a very happy monkey!' },
  { q: 'Why did the number ten feel so brave?', a: 'Because it had a one and a zero, so it was a hero!' },
  { q: 'What did the pencil say to the rubber?', a: 'Take me to your ruler!' },
  { q: 'Why did the coin go to bed early?', a: 'It was feeling a bit spent!' },
  { q: 'What do clouds wear under their clothes?', a: 'Thunderwear!' },
  { q: 'Why do monsters love maths?', a: 'Because they can always count on their friends!' },
  { q: 'What did one plus sign say to the other?', a: "Let's add some fun!" },
  { q: 'Why was the calendar so popular?', a: 'It had lots of dates!' },
  { q: 'What do you call a bear with no ears?', a: 'B!' },
  { q: 'Why did the half go to the party with another half?', a: 'Together they made a whole lot of fun!' },
];

export const LAUGHS = ['Ha ha ha!', 'Hee hee!', 'Ho ho ho!', 'Hee hee hee!'];

// Shuffle once per visit and go round, so the same joke doesn't come up twice in a row.
let deck: number[] = [];
function nextJoke() {
  if (!deck.length) deck = JOKES.map((_, i) => i).sort(() => Math.random() - 0.5);
  return JOKES[deck.pop()!];
}

/**
 * Monty tells a joke: says the question, waits so the child can think, then the
 * punchline and a laugh. `text` is what to show: the question, then the answer too.
 */
export function useJoke() {
  const [text, setText] = useState<{ q: string; a?: string } | null>(null);
  const [laughing, setLaughing] = useState(false);
  const turn = useRef(0);
  const tell = useCallback(async () => {
    const me = ++turn.current;
    const joke = nextJoke();
    setLaughing(false);
    setText({ q: joke.q });
    await say(joke.q);
    await new Promise((r) => setTimeout(r, 1400));
    if (me !== turn.current) return;
    const laugh = LAUGHS[Math.floor(Math.random() * LAUGHS.length)];
    setText(joke);
    setLaughing(true);
    await say(`${joke.a} ${laugh}`);
    if (me === turn.current) setLaughing(false);
  }, []);
  const clear = useCallback(() => {
    turn.current += 1;
    setText(null);
    setLaughing(false);
  }, []);
  return { text, laughing, tell, clear };
}
