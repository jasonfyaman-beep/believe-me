# Believe Me

**For when someone is having an allergic reaction and nobody believes you.**

You tap what you see. If it could be a severe food allergy reaction, the screen turns red, tells you to call 911, and says it out loud. Then it makes a card with the facts that you can hold up to the people who think you're overreacting.

While you wait for help, it tells you what to say to 911, how to lay them down, and how to use an EpiPen. Tap when you use one and a timer starts, because a second dose may be needed about 5 minutes later. It can also fill in a text for someone who isn't there. Nothing is sent until you press send.

Try it safely: add `?practice` to the address. Calls are turned off in practice mode.

## The rules

No AI runs in the app. The rules are fixed, in [`rules.js`](rules.js), and follow the FARE Food Allergy & Anaphylaxis Emergency Care Plan (8/2025).

| Tapped | Result |
|---|---|
| Any one severe sign | Emergency |
| Mild signs in two or more body areas | Emergency |
| Mild signs in one body area | Keep watching, tell an adult |

It never says someone is safe. One wording choice is ours: the plan says "itchy mouth," and we also count burning lips there.

## Limits

- It does not diagnose, and it does not replace 911, epinephrine, or a doctor's plan.
- It has not been reviewed by a doctor.
- Testing with real people has not happened yet. Results will go here, good or bad.

## Run it

It's plain HTML, CSS, and JavaScript. No libraries. The motion is written from scratch, and the emergency tool still works if it fails.

- `rules.js`: the safety rules
- `app.js`: the tool itself
- `shapes.js`: the symptom characters, drawn in code
- `motion.js`: smooth movement with motion blur
- `story.html`, `story.js`, `ribs.js`: the story page and its ribbed glass background

```
python3 -m http.server 8000
npm test
```

`npm test` checks every possible combination of signs (2,048 of them).

## Sources

- [FARE: symptoms](https://www.foodallergy.org/symptoms)
- [FARE: Emergency Care Plan (PDF)](https://www.vdh.virginia.gov/content/uploads/sites/58/ECP-FAAP-FARE-Food-Allergy-and-Anaphylaxis-Emergency-Care-Plan.pdf)
- [American Red Cross: anaphylaxis](https://www.redcross.org/take-a-class/resources/articles/anaphylaxis-awareness-and-response)

## How AI was used

Vivan came up with the idea from something that happened at home, and made the product decisions. Claude (Anthropic) wrote the code and helped with research. Built from scratch for HackTheCure 2026, starting December 28, 2026.

Fonts: Apple devices use their own system font. Everything else uses [Inter](https://github.com/rsms/inter) by The Inter Project Authors, under the SIL Open Font License.

Look: the clean type and motion were inspired by a concept video by @washukumar531 on X, and the ribbed glass by a gradient study by @SujinBuilds on X. The characters, code, and graphics here are our own.
