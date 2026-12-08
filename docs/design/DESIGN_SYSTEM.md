# Design System

**Status:** Direction draft

## Product feel
Friendly, energetic, contemporary BJJ academy; playful enough for younger learners and credible for adult practitioners. Do not clone another language-learning brand's distinctive artwork or UI.

## Principles
- Mobile-first, one-handed primary interactions.
- Clear hierarchy and readable type.
- Accessible contrast and touch targets.
- Encouraging feedback without shame/punitive streaks.
- Belt colors indicate app learning milestones, not real BJJ rank.
- Support reduced motion and screen readers.
- Avoid public social ranking of minors.

## Initial belt tokens (provisional)
- White: `#F8FAFC`
- Blue: `#2563EB`
- Purple: `#7C3AED`
- Brown: `#92400E`
- Black: `#18181B`

Validate contrast, especially for white belt surfaces. Define semantic colors separately from belt identity.

## Core components
Button, Card, ProgressBar, BeltBadge, LessonNode, Flashcard, AudioControl, AnswerRating, EmptyState, ErrorState, LoadingState, Modal/Sheet.

### Pivot components (P1–P3)
- **ModeTile:** one of the four modes on the belt hub (Ler, Praticar, Aventura, Revisar), with completion and due count.
- **StoryPage** and **TappableToken** (`src/features/reader/components/`, #42): story text where each word with an item ID is a button (`accessibilityRole="button"`, label "{word}, toque para ver o significado", minimum 48×48 touch target, which covers 44pt iOS and 48dp Android). Punctuation attaches to the word before it.
- **GlossSheet** (#42): the tap-to-understand sheet: English word, Portuguese translation, Portuguese explanation from `getPortugueseHelp` (never the English context), example sentence. A word with no Portuguese explanation shows none.
- **SentenceTiles** (#43): tap tiles from the bank to place them in the tray; tap a placed tile to return it to the bank. Tiles can be removed and re-placed until "Verificar" is pressed. After submission, the correct sentence is shown when the learner was wrong; "Próxima" advances to the next exercise. Correct answers record encounters (`source: 'game'`).
- **ChoiceCard** (#44): shows the available choices for the current scenario node. After the learner taps a choice, all buttons are hidden and Portuguese feedback appears with a "Continuar" button. Tapping "Continuar" advances to the next node. On a terminal node (`ending: 'good' | 'retry'`), the screen shows an ending view; a retry ending offers "Recomeçar".
- **DeckToggle:** switch between the "Português → English" and "English → Português" flashcard decks.

## Language
The White Belt interface is Portuguese (ADR-009). Explanations for beginners are never in English above the learner's level.

All learner interface text (labels, buttons, messages, accessibility labels) lives in `src/i18n/pt.ts`, a plain typed object: screens and components import `pt` and never hard-code UI text. Counted or interpolated text is a function in that file (for example `pt.review.progress(1, 3)` gives "Cartão 1 de 3"), so plurals are handled in one place. Learning content (the English being practised) stays in the curriculum JSON, not in `pt.ts`. The `/curriculum` editor page is not a learner screen and stays English. `__tests__/i18n/learnerScreensPortuguese.test.ts` fails if a known English label returns to a learner screen; add new learner screens to its file list.

Explanations of a word are Portuguese on every learner screen, in both decks: `ContextualVocabularyView` defaults to `getPortugueseHelp` (the item's `support.pt`, else its Portuguese context) and never shows the English context. A word with no Portuguese explanation shows none (P2-10).

Wording conventions: Brazilian Portuguese, informal "você"; buttons are short verbs ("Continuar", "Mostrar resposta"); self-ratings are first person ("Lembrei", "Preciso praticar", "Acertei"); a flashcard is a "cartão" and a deck a "baralho".

## Core screens
POC: belt hub (home), story reader, game set, adventure, flashcards with deck toggle, review history, lesson session and completion.
Later: onboarding, progress, profile/settings, purchase/restore, privacy/account deletion.

## Interaction
Review ratings: Again, Hard, Good, Easy. Provide immediate clear feedback and audio controls. Motion is purposeful and nonessential.
