# Level targets for pre-A1, A1 and A2

**Status:** DRAFT for owner review (issue #122, CUR-1). Not approved.

BJJ_Lang teaches English to Brazilian Portuguese speakers (see `docs/content/CURRICULUM.md`). Portuguese is the support language. This page says what a learner must be able to do in English at each level. Every later curriculum issue (CUR-2 to CUR-18) measures against it.

The data lives in `content/curriculum/targets.json` (validated by `src/content/targets.ts`). Edit the JSON; this page lists it.

## How to read it
- **Can-do:** one thing a learner can do, with a stable id. Content is tagged with these ids in CUR-2.
- **Minimums:** every can-do needs at least 3 lexical items, 2 exercises and 2 different exercise types unless it sets its own. CUR-3 reports gaps and CUR-4 enforces them.
- **Planned items:** the owner's planning size for each level. These are planning numbers, not an official standard.
- **Wording:** can-dos follow the CEFR Companion Volume descriptors for the level; the owner approves the final list.

## Owner decisions needed
1. Approve, remove or reword each can-do below.
2. Confirm the planned item counts (pre-A1 60, A1 200, A2 250). Today the registry has 19 white pre-A1 and 38 white A1 words.
3. Confirm A2 stays on Blue Belt and is written only after White Belt is built out.
4. Review the Portuguese text of every can-do with a bilingual reviewer.

Approved by: _not yet_  ·  Date: _not yet_

Current registry (December 2026): white pre-A1 19 words, white A1 38, blue A2 11, purple B1 20 (older seed content).

## pre-A1 (White Belt)

- Sentence limit: 6 words
- Planned items: 60
- Grammar ceiling: Imperatives, I am / my name is, yes/no answers.
- Can-dos: 12

| Id | Topic | Learner can… | Português |
| --- | --- | --- | --- |
| `pre-a1.sound.01` | sound | Hear and say the vowel sounds that differ from Portuguese (ship / sheep). | Ouvir e dizer as vogais que diferem do português (ship / sheep). |
| `pre-a1.sound.02` | sound | Hear and say th, and the English r and h. | Ouvir e dizer th e os sons de r e h do inglês. |
| `pre-a1.greet.01` | greetings | Say hello and goodbye to the professor and teammates. | Dizer olá e tchau ao professor e aos colegas. |
| `pre-a1.greet.02` | greetings | Say OSS and know when to use it. | Dizer OSS e saber quando usar. |
| `pre-a1.name.01` | people | Say my name and ask someone's name. | Dizer meu nome e perguntar o nome de alguém. |
| `pre-a1.polite.01` | politeness | Say please, thank you, sorry and excuse me. | Dizer please, thank you, sorry e excuse me. |
| `pre-a1.number.01` | numbers | Count from one to twenty. | Contar de um a vinte. |
| `pre-a1.body.01` | body | Name eight body parts used in drills. | Nomear oito partes do corpo usadas nos treinos. |
| `pre-a1.command.01` | commands | Understand stop, tap, again, slow and go. | Entender stop, tap, again, slow e go. |
| `pre-a1.help.01` | help | Say I don't understand and ask for help. | Dizer I don't understand e pedir ajuda. |
| `pre-a1.yesno.01` | answers | Answer yes or no to a simple question. | Responder yes ou no a uma pergunta simples. |
| `pre-a1.gym.01` | gym | Name six things in the academy (mat, gi, belt, door, bag, water). | Nomear seis coisas na academia (mat, gi, belt, door, bag, water). |

## A1 (White Belt)

- Sentence limit: 6 words
- Planned items: 200
- Grammar ceiling: Present simple, imperatives, be and have, can for requests, a/an/the, plurals, simple negatives, question words.
- Can-dos: 18

| Id | Topic | Learner can… | Português |
| --- | --- | --- | --- |
| `a1.intro.01` | people | Introduce myself: name, where I am from, I am a student. | Apresentar-me: nome, de onde sou, sou aluno. |
| `a1.intro.02` | people | Say how long I have trained. | Dizer há quanto tempo treino. |
| `a1.ask.01` | questions | Ask basic questions with what, who, where, when and how. | Fazer perguntas básicas com what, who, where, when e how. |
| `a1.ask.02` | questions | Ask someone to repeat or to speak slowly. | Pedir para repetir ou falar devagar. |
| `a1.ask.03` | questions | Ask what a word means. | Perguntar o que uma palavra significa. |
| `a1.number.01` | numbers | Use numbers up to one hundred. | Usar números até cem. |
| `a1.time.01` | time | Say and understand days, months and class times. | Dizer e entender dias, meses e horários de aula. |
| `a1.time.02` | time | Read a class timetable. | Ler a grade de horários das aulas. |
| `a1.gym.01` | gym | Find things and places in the academy. | Encontrar coisas e lugares na academia. |
| `a1.gym.02` | gym | Ask about membership and prices. | Perguntar sobre matrícula e preços. |
| `a1.drill.01` | drills | Follow short drill instructions (switch partner, one more). | Seguir instruções curtas de treino (switch partner, one more). |
| `a1.drill.02` | drills | Name the main positions and basic techniques. | Nomear as principais posições e técnicas básicas. |
| `a1.body.02` | body | Say where it hurts. | Dizer onde dói. |
| `a1.grammar.01` | grammar | Use be and have in short present sentences. | Usar be e have em frases curtas no presente. |
| `a1.grammar.02` | grammar | Use present simple (go, do, want) and can for requests. | Usar o presente simples (go, do, want) e can para pedidos. |
| `a1.grammar.03` | grammar | Use a, an, the, plural nouns and negatives. | Usar a, an, the, plurais e negativas. |
| `a1.feel.01` | feelings | Say how I feel (tired, fine, hurt). | Dizer como me sinto (tired, fine, hurt). |
| `a1.polite.02` | politeness | Make polite requests (can you, please). | Fazer pedidos educados (can you, please). |

## A2 (Blue Belt)

- Sentence limit: 12 words
- Planned items: 250
- Grammar ceiling: Adds past simple, going to, can / can't, comparatives, because / but / so, simple advice (you should).
- Can-dos: 13

| Id | Topic | Learner can… | Português |
| --- | --- | --- | --- |
| `a2.past.01` | past | Say what I trained yesterday or last week. | Dizer o que treinei ontem ou na semana passada. |
| `a2.past.02` | past | Tell a short event in order (first, then, after that). | Contar um evento curto em ordem (first, then, after that). |
| `a2.future.01` | future | Say my plans with going to. | Dizer meus planos com going to. |
| `a2.explain.01` | technique | Describe a movement in three steps. | Descrever um movimento em três passos. |
| `a2.feedback.01` | technique | Understand and answer a correction from the professor. | Entender e responder a uma correção do professor. |
| `a2.compare.01` | grammar | Compare positions or people (stronger, faster, better than). | Comparar posições ou pessoas (stronger, faster, better than). |
| `a2.reason.01` | grammar | Give a simple reason with because, but and so. | Dar um motivo simples com because, but e so. |
| `a2.health.01` | health | Describe an injury and when it started. | Descrever uma lesão e quando começou. |
| `a2.health.02` | health | Talk to a physio or doctor at a basic level. | Conversar com fisioterapeuta ou médico em nível básico. |
| `a2.comp.01` | competition | Understand competition basics: weight class, rules, result. | Entender o básico de competição: categoria de peso, regras, resultado. |
| `a2.social.01` | social | Chat at open mat about preferences and routines. | Conversar no open mat sobre preferências e rotinas. |
| `a2.sparring.01` | social | Negotiate a roll (want to roll? slow down, one more round). | Negociar um treino (want to roll? slow down, one more round). |
| `a2.advice.01` | grammar | Understand and give simple advice (you should, you need to). | Entender e dar conselhos simples (you should, you need to). |
