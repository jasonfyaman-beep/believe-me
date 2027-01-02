# Believe Me

**For when someone is having an allergic reaction and nobody believes you.**

You tap what you see, or type it. If it could be a severe food allergy reaction, the screen turns red, tells you to call 911, and says it out loud. Then it makes a card with the facts that you can hold up to the people who think you're overreacting.

While you wait for help, it walks you through what to do: the EpiPen (with a timer, because a second dose may be needed about 5 minutes later), what to tell 911, how to lay them down, and what to do if they stop breathing. Not sure what you're seeing? It walks you through three quick looks (look, listen, ask) without needing to know the cause. If nothing shows up, it tells you to stay and counts down to checking again. A CPR screen is one tap away from almost every screen. You pick baby, child, or teen/adult, and it shows you where to be and where your hands go. When you tap Start, it counts you in and plays a beat to push to (110 a minute). After 30 pushes it talks you through 2 breaths, gives you time to get your hands back, and starts again. The last 10 pushes count down to the breaths and tell you what to do next. The whole stop is just under 10 seconds, the most the guidelines allow. The EpiPen guide is three pictures, and it counts the 3 seconds with you. You can also fill in an allergy card ahead of time. It stays on your phone, and nothing is sent unless you text it yourself.

**[Open it](https://jasonfyaman-beep.github.io/believe-me/)** or **[try it safely in practice mode](https://jasonfyaman-beep.github.io/believe-me/?practice)**, where calls are turned off.

![The sign list, the red Call 911 screen, the card you hold up, and the allergy card you fill in ahead of time](docs/screens.jpg)

## Why it matters

This started with a real peanut reaction in my family. I said it was serious and nobody believed me. About 10 minutes later I sent a screenshot of the warning signs from ChatGPT, and that's what got through.

- In a survey of 6,019 US schools, [about 22% of severe reactions](https://www.rti.org/publication/epipen4schools-pilot-survey-occurrence-anaphylaxis-triggers-epinephrine-administration-u-school-sett) (187 of 852) happened to people with no known allergy. There's often no plan and no EpiPen yet.
- In a study of [408 patients, average age 7](https://pubmed.ncbi.nlm.nih.gov/28711194/), only 36% got epinephrine before they reached emergency care. At home it was 36 of 114. At school it was 30 of 49.

So the gap isn't only knowing the signs. It's getting the people in the room to act.

**Who it's for:** kids, siblings, friends and sitters who see a food reaction and aren't being taken seriously.

## What's different

First aid guides tell you what to do. This one is built to convince someone else:

- It says the warning **out loud**, so it isn't just you saying it.
- It turns what you tapped into a **card they can read**, and the card flips to face them.
- It shows **who says so**. The card names the American Academy of Pediatrics and FARE, links to both, and tells a doubting adult to call 911 and ask.
- The card switches to **Spanish or Hindi**, for an adult who reads those better than English.

## The rules

No AI runs in the app. The rules are fixed, in [`rules.js`](rules.js), and follow the FARE Food Allergy & Anaphylaxis Emergency Care Plan (8/2025). We checked them against the American Academy of Pediatrics emergency plan (April 2026), which has nearly the same signs and the same three rules.

| Tapped | Result |
|---|---|
| Any one severe sign | Emergency |
| Mild signs in two or more body areas | Emergency |
| Mild signs in one body area | Keep watching, tell an adult |

It never says someone is safe. One wording choice is ours: the plan says "itchy mouth," and we also count burning lips there.

## Limits

- It does not diagnose, and it does not replace 911, epinephrine, or a doctor's plan.
- Vivan's mom, a doctor, looked it over and said it's good. It has not had a formal medical review.
- Testing with real people has not happened yet. Results will go here, good or bad.

## What could go wrong, and what's next

| Problem | What we do now | What's next |
|---|---|---|
| Someone trusts it over a doctor | It never says "you're fine," and it always points to 911 or an adult | An allergy doctor we aren't related to checks every step |
| It calls 911 when it wasn't needed | The rules copy FARE's plan and don't add extra alarms, except the burning lips choice above | Test the wording with real families |
| No signal | The whole site saves itself on the first visit | Get it onto phones ahead of time through schools |
| Only the card is translated | Short, plain words | Translate the whole app, with native speakers checking it |

## Run it

It's plain HTML, CSS, and JavaScript. No libraries. The motion is written from scratch, and the emergency tool still works if it fails.

- `rules.js`: the safety rules
- `ask.js`: the "type it or ask a question" box. Not AI: it matches words to a fixed list of signs and written answers
- `app.js`: the tool itself
- `cpr.js`: the countdown, the CPR beat and the stop for 2 breaths
- `guides.js`: the CPR and EpiPen words and pictures for each body size
- `profile.js`: the allergy card saved on the phone
- `shapes.js`: the symptom characters, drawn in code
- `motion.js`, `glow.js`, `more.js`: movement, the grainy color, and the lower half of the page
- `sw.js`: saves the whole site on the first visit, so it opens with no signal

```
python3 -m http.server 8000
npm test
```

`npm test` checks every possible combination of signs (2,048 of them), the typed box and the CPR timing.

## Sources

- [EpiPen4Schools survey, 2015](https://www.rti.org/publication/epipen4schools-pilot-survey-occurrence-anaphylaxis-triggers-epinephrine-administration-u-school-sett)
- [Epinephrine before the emergency department, 2017](https://pubmed.ncbi.nlm.nih.gov/28711194/)
- [American Academy of Pediatrics: anaphylaxis](https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Anaphylaxis.aspx)
- [American Academy of Pediatrics: Allergy and Anaphylaxis Emergency Plan, April 2026](https://www.uua.org/files/2026-05/Allergy_and_Anaphylaxis_Emergency_Plan_AEP.pdf)
- [FARE: symptoms](https://www.foodallergy.org/symptoms)
- [FARE: Emergency Care Plan (PDF)](https://www.vdh.virginia.gov/content/uploads/sites/58/ECP-FAAP-FARE-Food-Allergy-and-Anaphylaxis-Emergency-Care-Plan.pdf)
- [American Red Cross: anaphylaxis](https://www.redcross.org/take-a-class/resources/articles/anaphylaxis-awareness-and-response)
- [Mayo Clinic: anaphylaxis first aid](https://www.mayoclinic.org/first-aid/first-aid-anaphylaxis/basics/ART-20056608)
- [American Heart Association: how to perform CPR](https://www.heart.org/-/media/Files/Nation-of-Lifesavers/How-to-Perform-CPR-Infographic.pdf?sc_lang=en)
- [American Heart Association: 2025 CPR guidelines, highlights](https://cpr.heart.org/-/media/CPR-Files/2025-documents-for-cpr-heart-edits-posting/Resuscitation-Science/252500_Hghlghts_2025ECCGuidelines.pdf?sc_lang=en)
- [American Red Cross: child and baby CPR](https://www.redcross.org/take-a-class/cpr/performing-cpr/child-baby-cpr)
- [MedlinePlus: baby CPR](https://medlineplus.gov/ency/article/000011.htm)
- [EpiPen: how to use it (PDF)](https://www.epipen.com/-/media/epipencom/assets/pdf/epi_2020_0273_us_howtousepdf.pdf?la=en)
- [Apple: Emergency SOS via satellite](https://support.apple.com/en-mk/101573)
- [National Allergy Council: positioning](https://nationalallergycouncil.org.au/resources/anaphylaxis-resources/positioning)
- [Harvard Health: epinephrine](https://www.health.harvard.edu/blog/epinephrine-is-the-only-effective-treatment-for-anaphylaxis-2020070920523)
- [AAAAI: epinephrine myths](https://www.aaaai.org/tools-for-the-public/conditions-library/allergies/epinephrine)
- [AAFP: anaphylaxis](https://www.aafp.org/pubs/afp/issues/2011/1115/p1111.html)
- [UNC Pediatrics: EpiPen use](https://www.med.unc.edu/pediatrics/cccp/wp-content/uploads/sites/1156/2025/06/EpiPen_Administration.pdf)

## How AI was used

Vivan came up with the idea from something that happened at home, and made the product decisions. Claude (Anthropic) wrote the code and helped with research. Built from scratch for HackTheCure 2026, starting December 28, 2026.

Fonts: Apple devices use their own system font. Everything else uses [Inter](https://github.com/rsms/inter) by The Inter Project Authors, under the SIL Open Font License.

Look: the clean type and motion were inspired by a concept video by @washukumar531 on X, and the grainy color by a gradient study by @SujinBuilds on X. The characters, code, and graphics here are our own.
