/**
 * Every line Monty can say outside a question. Written in advance and checked
 * by a person: nothing a child hears is generated live.
 *
 * Keep phrases short, at a Year 1 reading level, and never make a child feel wrong.
 */
export const LINES = {
  hello: ["Hi {name}! I'm Monty. I love counting things!"],
  greet: ['Hi {name}! Ready to play?', 'Hello {name}! I missed you!', "Hi {name}! Let's do some maths magic."],
  firstWorld: ["Tap Counting Cove! We'll play a quick game so I know where to start."],
  warmupStart: ["Let's play a quick game. Just do your best, there's no rush!"],
  warmupDone: ['Brilliant! Now I know just the right games for you.'],
  warmupWrong: ['Good try!', 'Ooh, nice try!'],
  mapSuggest: ['Tap {world} to light today\'s lamp!'],
  mapDone: ["Today's lamp is lit! Tap an island to play more, or come back tomorrow."],
  locked: ['Keep playing to open this island!'],
  lockedAfter: ['Play more on {world} to open this island!'],
  seaLocked: ['Play more on {world} to open the Far Away Worlds!'],
  unlocked: ['Hooray! A new island is open: {world}! Tap it to go.', 'Look! {world} is open now. Tap it to explore!'],
  whoIsPlaying: ["Who's playing today? Tap your Monty."],
  correct: ['Yes!', 'Brilliant!', 'You got it!', 'Super thinking!', 'Woohoo!'],
  // Monty dances and sings when a child gets 3 right in a row, first time.
  dance: ['Three in a row, watch me go!', "La la la, you're a maths star!", 'Hip hip hooray, what a brilliant day!', 'One, two, three, dance with me!'],
  // Every other time a child gets 3 right in a row, Monty tells a joke instead of dancing.
  jokeTime: ["Three in a row! Here's a joke for you.", "You're on a roll! Here's a joke for you."],
  wrong: ["Nearly! Let's look together.", 'Good try! Let me show you.', "Ooh, close! Let's look again."],
  tryAgain: ['Have another go.', 'Try again. You can do it.'],
  walkthroughIntro: ["Let's do it together."],
  similar: ["Now let's try one just like it."],
  sessionEnd: ['You earned {stars} stars today! Amazing work, {name}.'],
  sticker: ['You got a new sticker!'],
  outfit: ['And look, a new outfit for me!'],
  shopHello: ['Welcome to my shop! Tap something to try it on.'],
  shopBought: ['Thank you! I love it!', 'Ooh, it fits perfectly!'],
  shopFriend: ['Yay, a new friend! Hello!', 'Hooray! Now we can play together!'],
  shopSave: ['Keep playing to earn more stars for this one.'],
  breakTime: ["My brain's full of numbers! Let's stop for today."],
  // The grown-up's screen timer: play time is used up, so Monty rests and shows a countdown.
  timeUp: ["That's all our play time for now. Time for a rest!"],
  resting: ["I'm having a little rest. When the clock gets to zero, we can play again!"],
  restOver: ["I'm awake! Let's play."],
  // Tasks a grown-up sets. Monty never says who set it by name: only "your teacher" or "a grown-up".
  taskWaitingTeacher: ['Your teacher left you a game. Tap the scroll!'],
  taskWaitingGrownUp: ['A grown-up left you a game. Tap the scroll!'],
  taskTeacher: ['Your teacher set you a game on {task}. Ready?'],
  taskGrownUp: ['A grown-up set you a game on {task}. Ready?'],
  taskDone: ['You did it! That game is all done.'],
  taskAgain: ['Great playing! You can play this game again another day.'],
} as const;

export type LineKey = keyof typeof LINES;

export function line(key: LineKey, vars: Record<string, string | number> = {}, pick: () => number = Math.random) {
  const options = LINES[key];
  const text = options[Math.floor(pick() * options.length)];
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

/** Every line Monty may say outside a question, filled in with each value it can take (names excepted). */
export function allLines(worlds: string[]): string[] {
  const out: string[] = [];
  for (const options of Object.values(LINES))
    for (const text of options as readonly string[]) {
      // Names, star counts and task titles are filled in when needed (task lines are got ready on the task card).
      if (text.includes('{name}') || text.includes('{stars}') || text.includes('{task}')) continue;
      if (text.includes('{world}')) out.push(...worlds.map((w) => text.replace('{world}', w)));
      else out.push(text);
    }
  return out;
}
