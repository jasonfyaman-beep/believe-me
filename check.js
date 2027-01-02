// "Not sure what you're seeing?" Three quick looks for someone who is scared or confused.
// It never asks what caused it, because the signs and the steps are the same. A serious
// sign at any point goes straight to the red screen. It uses the same rules as the list.

export const STEPS = [
  {
    title: 'Look at them.',
    say: 'Look at them. Tap anything you see.',
    see: [
      ['breathing', 'Hard to breathe'],
      ['swelling', 'Lips or tongue look bigger'],
      ['hives-many', 'Hives or red skin all over'],
      ['faint', 'Pale, blue, or about to pass out'],
      ['vomiting', 'Keeps throwing up'],
      ['hives-few', 'Just a few spots'],
    ],
  },
  {
    title: 'Ask them to say their name. Listen.',
    say: 'Ask them to say their name, and listen.',
    see: [
      ['breathing', "Can't get the words out"],
      ['breathing', 'Wheezing or coughing a lot'],
      ['throat', 'Voice sounds hoarse or different'],
      ['doom', "Confused, or doesn't make sense"],
      ['nose', 'Just a runny nose or sneezing'],
    ],
  },
  {
    title: 'Ask what feels wrong.',
    say: 'Ask what feels wrong.',
    see: [
      ['throat', 'Throat feels tight'],
      ['faint', 'Dizzy or faint'],
      ['doom', 'Something feels very wrong'],
      ['mouth-itch', 'Mouth itches or burns'],
      ['nausea', 'Stomach feels off'],
    ],
  },
];
export const WAIT = 5 * 60; // seconds until we ask them to look again
