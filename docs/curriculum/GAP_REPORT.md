# Curriculum gap report

**Status:** snapshot of 23 Dec 2026 (issue #126, CUR-5). Measured against the DRAFT targets in `LEVEL_TARGETS.md`; if the owner changes the targets, the numbers change.

BJJ_Lang teaches English to Brazilian Portuguese speakers. This report says, for each can-do, what is already in the app and what is still needed. The live version is the Coverage section on `/curriculum`; the CI gate (`__tests__/content/coverageGate.test.ts`) lists today's pre-A1 and A1 gaps in `content/curriculum/coverage-baseline.json`.

How it is counted: registry exercises tagged with the can-do id (CUR-2). Games, stories and adventures are not tagged yet, so they add nothing here. Older lesson exercises list no words, so they count as exercises but not as words.

## Summary

| Level | Words now | Words planned | Covered | Thin | Missing |
|---|---|---|---|---|---|
| pre-A1 | 19 | 60 | 2 | 7 | 3 |
| A1 | 38 | 200 | 1 | 5 | 12 |
| A2 | 11 | 250 | 0 | 0 | 13 |

Reading the table: A1 has 38 of about 200 planned words and only 1 of 18 can-dos meets its minimums. Most of the work is new content, not fixing what exists.

## Gaps by level

The last column is the issue that should close the gap. "Top-up" means the topic has content but needs more exercises or a second type; no issue owns that yet (see Decisions).

### pre-A1

| Can-do | Status | Now (words / exercises / types) | Needed to reach the minimum | Owner |
|---|---|---|---|---|
| `pre-a1.sound.01` Hear and say the vowel sounds that differ from Portuguese (ship / sheep). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-6 #127 |
| `pre-a1.sound.02` Hear and say th, and the English r and h. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-6 #127 |
| `pre-a1.greet.01` Say hello and goodbye to the professor and teammates. | ~ Thin | 6 / 3 / 1 | a recall exercise | Top-up (no issue) |
| `pre-a1.greet.02` Say OSS and know when to use it. | ~ Thin | 2 / 2 / 1 | 1 more word, a recall exercise | Top-up (no issue) |
| `pre-a1.name.01` Say my name and ask someone's name. | ~ Thin | 1 / 1 / 1 | 2 more words, 1 more exercise, a recall exercise | Top-up (no issue) |
| `pre-a1.polite.01` Say please, thank you, sorry and excuse me. | ~ Thin | 0 / 1 / 1 | 3 more words, 1 more exercise, a recall exercise | Top-up (no issue) |
| `pre-a1.body.01` Name eight body parts used in drills. | ~ Thin | 6 / 3 / 1 | a recall exercise | Top-up (no issue) |
| `pre-a1.help.01` Say I don't understand and ask for help. | ~ Thin | 5 / 3 / 1 | a recall exercise | Top-up (no issue) |
| `pre-a1.yesno.01` Answer yes or no to a simple question. | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | Top-up (no issue) |
| `pre-a1.gym.01` Name six things in the academy (mat, gi, belt, door, bag, water). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-10 #131 |

Covered: `pre-a1.number.01`, `pre-a1.command.01`.

### A1

| Can-do | Status | Now (words / exercises / types) | Needed to reach the minimum | Owner |
|---|---|---|---|---|
| `a1.intro.01` Introduce myself: name, where I am from, I am a student. | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | Top-up (no issue) |
| `a1.intro.02` Say how long I have trained. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-11 #132 |
| `a1.ask.01` Ask basic questions with what, who, where, when and how. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-8 #129 |
| `a1.ask.02` Ask someone to repeat or to speak slowly. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-8 #129 |
| `a1.ask.03` Ask what a word means. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-8 #129 |
| `a1.number.01` Use numbers up to one hundred. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-9 #130 |
| `a1.time.01` Say and understand days, months and class times. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-9 #130 |
| `a1.time.02` Read a class timetable. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-9 #130 |
| `a1.gym.01` Find things and places in the academy. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-10 #131 |
| `a1.gym.02` Ask about membership and prices. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-10 #131 |
| `a1.drill.02` Name the main positions and basic techniques. | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | CUR-11 #132 |
| `a1.body.02` Say where it hurts. | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | CUR-11 #132 |
| `a1.grammar.01` Use be and have in short present sentences. | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | CUR-7 #128 |
| `a1.grammar.02` Use present simple (go, do, want) and can for requests. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-11 #132 |
| `a1.grammar.03` Use a, an, the, plural nouns and negatives. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-7 #128 |
| `a1.feel.01` Say how I feel (tired, fine, hurt). | ~ Thin | 3 / 1 / 1 | 1 more exercise, a recall exercise | CUR-7 #128 |
| `a1.polite.02` Make polite requests (can you, please). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-11 #132 |

Covered: `a1.drill.01`.

### A2

| Can-do | Status | Now (words / exercises / types) | Needed to reach the minimum | Owner |
|---|---|---|---|---|
| `a2.past.01` Say what I trained yesterday or last week. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-15 #136 |
| `a2.past.02` Tell a short event in order (first, then, after that). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-15 #136 |
| `a2.future.01` Say my plans with going to. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-15 #136 |
| `a2.explain.01` Describe a movement in three steps. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-16 #137 |
| `a2.feedback.01` Understand and answer a correction from the professor. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-16 #137 |
| `a2.compare.01` Compare positions or people (stronger, faster, better than). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-15 #136 |
| `a2.reason.01` Give a simple reason with because, but and so. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-15 #136 |
| `a2.health.01` Describe an injury and when it started. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-17 #138 |
| `a2.health.02` Talk to a physio or doctor at a basic level. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-17 #138 |
| `a2.comp.01` Understand competition basics: weight class, rules, result. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-17 #138 |
| `a2.social.01` Chat at open mat about preferences and routines. | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-16 #137 |
| `a2.sparring.01` Negotiate a roll (want to roll? slow down, one more round). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-16 #137 |
| `a2.advice.01` Understand and give simple advice (you should, you need to). | ✕ Missing | 0 / 0 / 0 | 3 more words, 2 more exercises, 2 more exercise types | CUR-16 #137 |

## Pattern behind the thin can-dos

Every pre-A1 can-do that exists is "thin" for the same reason: the White Belt packs only have multiple-choice exercises, so each topic has one exercise type. Adding one translation-recall exercise per topic would move most of them to covered at no cost in new words. That is the cheapest win in the whole plan.

## Decisions for the owner

1. **Top-up work.** Seven pre-A1 can-dos (greet.01, greet.02, name.01, polite.01, body.01, help.01, yesno.01) are thin and no CUR issue owns them. Suggested: one new issue "CUR-19: recall exercises for existing White packs", or fold it into CUR-12 (#133).
2. **Mappings to review.** A few CUR-2 tags are weak (communication-v2 "we", greetings-v2 "Well done"). Fixing them may move can-dos between thin and missing.
3. **Targets still draft.** #122 stays open until `targets.json` is approved. Gap counts above are only as good as those targets.
4. **A2.** All 13 are missing and parked until the White Belt is built out (CUR-14 to CUR-18).
