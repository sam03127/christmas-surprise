import type { SurpriseData } from '../types/surprise.js';

/** Realistic sample content used for the public demo and as the Creator Studio starting point. */
export const SAMPLE_SURPRISE: SurpriseData = {
  creatorName: 'Daniel',
  recipientName: 'Amelia',
  relationship: 'Partner',
  greeting: 'I made you something small and a little bit magical. Take your time with it.',
  theme: 'evergreen',
  newspaper: {
    masthead: 'The Christmas Times',
    headline: 'Breaking News: Someone Special Is Getting a Christmas Surprise!',
    subheadline: 'Sources close to the tree confirm the surprise is entirely for Amelia.',
    date: 'Christmas Morning',
    feature:
      'It began, as the best stories do, with an ordinary year and one extraordinary person in it. Witnesses report more laughter than usual, an alarming number of shared snacks, and at least one dance in the kitchen that was never meant to be seen. Our correspondents can confirm that none of it would have been quite the same without Amelia.\n\nEditors have been told to keep the details light and the gratitude heavy. Readers are advised to find a warm drink, a comfortable chair, and to read on.',
    articles: [
      {
        id: 'a1',
        headline: 'Exclusive: The Person Who Made This Year More Beautiful',
        body: 'In an exclusive interview with absolutely everyone who knows her, one answer kept coming back: the room gets warmer when Amelia walks in. Experts could not explain it. We choose not to question it.',
      },
      {
        id: 'a2',
        headline: 'Christmas Report: A Little Happiness Is Coming Your Way',
        body: 'Forecasters predict scattered gifts, a high chance of hugs and a long spell of cosy evenings. Residents are advised to leave the phone in another room.',
      },
      {
        id: 'a3',
        headline: 'Local Hero Still Undefeated at Hot Chocolate Making',
        body: 'Rivals say the secret is a pinch of sea salt. Amelia says it is "just chocolate". The marshmallow industry remains deeply grateful.',
      },
    ],
  },
  memories: [
    {
      id: 'm1',
      caption: 'The first snow of the year',
      description: 'We stood outside for far too long, pretending we were not cold, because neither of us wanted to be the one to go in first.',
      tone: 0,
    },
    {
      id: 'm2',
      caption: 'That terrible, wonderful picnic',
      description: 'It rained, the sandwiches were flat and we laughed until we could not breathe. Best afternoon of the summer.',
      tone: 1,
    },
    {
      id: 'm3',
      caption: 'Late-night pancakes',
      description: 'You said one pancake. There were eleven. I would do it again tomorrow.',
      tone: 2,
    },
    {
      id: 'm4',
      caption: 'The long drive home',
      description: 'Our playlist, your window down, the sky turning pink. I wished the road would never end.',
      tone: 3,
    },
    {
      id: 'm5',
      caption: 'Decorating the tree',
      description: 'You hung every ornament in exactly the wrong place and it was perfect.',
      tone: 4,
    },
  ],
  gifts: [
    {
      id: 'g1',
      title: 'A Little Surprise',
      message: 'Look under the sofa cushion. Yes, that one. There is something there with your name on it.',
    },
    {
      id: 'g2',
      title: 'A Memory to Keep',
      message: 'I kept the ticket from the night we met. I have kept every little thing since. Consider this the first page of a very long book.',
      memory: 'The cinema, row F, two seats that were definitely not ours.',
    },
    {
      id: 'g3',
      title: 'Something From the Heart',
      message: 'No wrapping paper could hold this one. Thank you for being exactly who you are. That is the whole gift.',
    },
  ],
  letter:
    'My dearest Amelia,\n\nI have started this letter about twelve times. Every version began with a joke, because that is how I hide when I mean something.\n\nSo here is the version without the joke: this year, you made ordinary days feel like they were worth keeping. The tiny things, the way you hum while you cook, the way you save me the last bite, the way you believe in me on the days I do not, those are the things I will remember long after the presents are gone.\n\nI hope this Christmas is gentle with you. I hope it is full of the people and the quiet you love. And I hope you know, always, how lucky I feel to be on your side of the table.',
  closing:
    'May your Christmas be warm, your heart be full, and your year ahead be just as bright as you are.',
  sections: { newspaper: true, memories: true, gifts: true, letter: true },
};

/** A blank starting point for creators who want to start from scratch. */
export const EMPTY_SURPRISE: SurpriseData = {
  creatorName: '',
  recipientName: '',
  relationship: '',
  greeting: '',
  theme: 'evergreen',
  newspaper: {
    masthead: 'The Christmas Times',
    headline: '',
    subheadline: '',
    date: 'Christmas Morning',
    feature: '',
    articles: [],
  },
  memories: [],
  gifts: [],
  letter: '',
  closing: '',
  sections: { newspaper: true, memories: true, gifts: true, letter: true },
};
