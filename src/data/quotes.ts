export interface Quote {
  text: string;
  author?: string;
}

export const QUOTES: Quote[] = [
  { text: 'Thoda thoda roz — a little, every day, adds up to a lot.' },
  { text: 'Strong is not a size. It is a feeling you build one rep at a time.' },
  { text: 'You don\u2019t have to be extreme, just consistent.' },
  { text: 'Take care of your body. It\u2019s the only place you have to live.', author: 'Jim Rohn' },
  { text: 'The best project you\u2019ll ever work on is you.' },
  { text: 'Progress, not perfection. One more rep, one more glass of water, one more good choice.' },
  { text: 'Jaan hai to jahaan hai — your health is your whole world.' },
  { text: 'Motivation gets you started. Habit keeps you going.', author: 'Jim Ryun' },
  { text: 'Your future self is watching you right now through memories.' },
  { text: 'Small daily improvements are the key to staggering long-term results.' },
  { text: 'Muscles are built in the kitchen as much as in the gym. Protein first!' },
  { text: 'Rest is part of the program, not a break from it.' },
  { text: 'A scale measures weight, not worth. Trust the trend, not the day.' },
  { text: 'You are one workout away from a better mood.' },
  { text: 'It always seems impossible until it\u2019s done.', author: 'Nelson Mandela' },
  { text: 'Dal, roti, and discipline — the original superfoods.' },
  { text: 'Lift heavy things, eat real food, sleep like it\u2019s your job.' },
  { text: 'The body achieves what the mind believes.' },
  { text: 'Don\u2019t count the days, make the days count.', author: 'Muhammad Ali' },
  { text: 'Consistency beats intensity. Show up, even on the soft days.' },
  { text: 'Be stronger than your strongest excuse.' },
  { text: 'Every step counts — literally. Walk after meals and watch the magic.' },
  { text: 'Fall in love with taking care of yourself.' },
  { text: 'Slow progress is still progress. Ghaas bhi dheere dheere ugti hai.' },
  { text: 'You\u2019re not starting over, you\u2019re starting with experience.' },
  { text: 'The pain you feel today is the strength you feel tomorrow.' },
  { text: 'Nourish to flourish.' },
  { text: 'Believe you can and you\u2019re halfway there.', author: 'Theodore Roosevelt' },
  { text: 'A healthy outside starts from the inside.', author: 'Robert Urich' },
  { text: 'Celebrate every small win — they are the big wins in disguise.' },
];

export function quoteForDate(date: Date): Quote {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return QUOTES[dayOfYear % QUOTES.length];
}
