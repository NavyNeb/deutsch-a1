import { z } from 'zod';

export const GenderSchema = z.enum(['der', 'die', 'das']).nullable();
export type Gender = z.infer<typeof GenderSchema>;

export const VocabItemSchema = z.object({
  id: z.string(),
  german: z.string(),
  english: z.string(),
  french: z.string().optional(),           // French meaning, parallel to `english`
  hint: z.string().optional(),             // German form shown beside the meaning when teaching, e.g. "pl. Schränke"; never in a quiz
  gender: GenderSchema,
  syllables: z.array(z.string()).min(1),   // stressed syllable is UPPERCASE
  pronunciation: z.string().optional(),    // English-reader respelling, e.g. "GOO-ten tahk"
  example: z.object({ de: z.string(), en: z.string(), fr: z.string().optional() }),
  image: z.string().optional(),
});
export type VocabItem = z.infer<typeof VocabItemSchema>;

const GlossSchema = z.object({ de: z.string(), en: z.string(), fr: z.string().optional() });

/** Colour role of a part of a sentence in a breakdown ("anatomy"). */
export const AnatomyRoleSchema = z.enum(['subject', 'verb', 'accusative', 'dative', 'time', 'place', 'connector', 'other']);
export type AnatomyRole = z.infer<typeof AnatomyRoleSchema>;

const ContrastSideSchema = z.object({
  label: z.string(), labelFr: z.string().optional(),
  examples: z.array(GlossSchema).min(1),
  note: z.string().optional(), noteFr: z.string().optional(),
});

export const GrammarNoteSchema = z.object({
  id: z.string(),
  title: z.string(),
  titleFr: z.string().optional(),
  explanationMd: z.string(),
  explanationMdFr: z.string().optional(),
  examples: z.array(GlossSchema),
  diagram: z.enum(['verb-second', 'satzklammer', 'conjugation-table']).optional(),
  // Rich rule block (all optional, so older notes keep working):
  lead: z.string().optional(),             // one line: "use it when ..."
  leadFr: z.string().optional(),
  tables: z.array(z.object({
    title: z.string(), titleFr: z.string().optional(),
    headers: z.array(z.string()).min(1),
    headersFr: z.array(z.string()).optional(),
    rows: z.array(z.array(z.string())).min(1),
    rowsFr: z.array(z.array(z.string())).optional(),   // parallel French body; German-only tables repeat their rows
    highlightCol: z.number().int().min(0).optional(),
  })).optional(),
  anatomy: z.array(z.object({              // a sentence split into colour-coded roles
    parts: z.array(z.object({ text: z.string(), role: AnatomyRoleSchema })).min(1),
    en: z.string(), fr: z.string().optional(),
  })).optional(),
  contrast: z.object({ a: ContrastSideSchema, b: ContrastSideSchema }).optional(),
  mistakes: z.array(z.object({
    wrong: z.string(), right: z.string(),
    why: z.string(), whyFr: z.string().optional(),
  })).optional(),
});
export type GrammarNote = z.infer<typeof GrammarNoteSchema>;

const AudioSourceSchema = z.union([
  z.object({ official: z.object({ lesson: z.number(), activity: z.string() }) }),
  z.object({ ttsText: z.string() }),
]);

export const ExerciseSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('multipleChoice'), id: z.string(), prompt: z.string(), promptFr: z.string().optional(), options: z.array(z.string()), optionsFr: z.array(z.string()).optional(), answer: z.number(), explain: z.string().optional(), explainFr: z.string().optional(), hint: z.string().optional(), hintFr: z.string().optional() }),
  z.object({ type: z.literal('fillBlank'), id: z.string(), prompt: z.string(), promptFr: z.string().optional(), answer: z.string(), hint: z.string().optional(), hintFr: z.string().optional() }),
  z.object({ type: z.literal('articlePicker'), id: z.string(), word: z.string(), answer: z.enum(['der', 'die', 'das']), hint: z.string().optional(), hintFr: z.string().optional() }),
  z.object({ type: z.literal('match'), id: z.string(), pairs: z.array(z.object({ de: z.string(), en: z.string(), fr: z.string().optional() })).min(2), hint: z.string().optional(), hintFr: z.string().optional() }),
  z.object({ type: z.literal('wordOrder'), id: z.string(), tokens: z.array(z.string()), answer: z.array(z.string()), hint: z.string().optional(), hintFr: z.string().optional() }),
  z.object({ type: z.literal('listenChoose'), id: z.string(), prompt: z.string(), promptFr: z.string().optional(), audio: AudioSourceSchema, options: z.array(z.string()), optionsFr: z.array(z.string()).optional(), answer: z.number(), hint: z.string().optional(), hintFr: z.string().optional() }),
]);
export type Exercise = z.infer<typeof ExerciseSchema>;

export const LessonStepSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('intro'), title: z.string(), titleFr: z.string().optional(), scene: z.string().optional(), sceneFr: z.string().optional(), goals: z.array(z.string()), goalsFr: z.array(z.string()).optional() }),
  z.object({ kind: z.literal('vocab'), item: VocabItemSchema }),
  z.object({ kind: z.literal('grammar'), note: GrammarNoteSchema }),
  z.object({ kind: z.literal('exercise'), exercise: ExerciseSchema }),
  z.object({ kind: z.literal('pronunciation'), focus: z.string(), focusFr: z.string().optional(), items: z.array(VocabItemSchema) }),
  z.object({
    kind: z.literal('wrapup'), summary: z.string(), summaryFr: z.string().optional(),
    card: z.object({                       // the save-worthy summary page of the lesson
      title: z.string(), titleFr: z.string().optional(),
      sections: z.array(z.object({
        heading: z.string(), headingFr: z.string().optional(),
        rows: z.array(GlossSchema).min(1),
      })).min(1),
    }).optional(),
  }),
  z.object({
    kind: z.literal('situation'), title: z.string(), titleFr: z.string().optional(),
    setting: z.string(), settingFr: z.string().optional(),
    lines: z.array(z.object({ who: z.string(), de: z.string(), en: z.string(), fr: z.string().optional() })).min(2),
    words: z.array(VocabItemSchema).default([]),
  }),
  z.object({
    kind: z.literal('wordgroup'), title: z.string(), titleFr: z.string().optional(),
    note: z.string().optional(), noteFr: z.string().optional(),
    items: z.array(VocabItemSchema).min(2),
  }),
  z.object({ kind: z.literal('chapter'), title: z.string(), titleFr: z.string().optional(), blurb: z.string().optional(), blurbFr: z.string().optional() }),
  z.object({ kind: z.literal('quiz'), title: z.string(), titleFr: z.string().optional(), passMark: z.number().min(0).max(1).default(0.8) }),
]);
export type LessonStep = z.infer<typeof LessonStepSchema>;

export const LevelSchema = z.enum(['A1', 'A2', 'B1', 'B2']);
export type Level = z.infer<typeof LevelSchema>;

export const LessonSchema = z.object({
  id: z.string(),
  level: LevelSchema.default('A1'),   // CEFR level this lesson belongs to
  number: z.number(),                 // lesson number within its level
  module: z.number().optional(),      // module (group of 3) within the level
  title: z.object({ de: z.string(), en: z.string(), fr: z.string().optional() }),
  theme: z.string(),
  themeFr: z.string().optional(),
  goals: z.array(z.string()),
  goalsFr: z.array(z.string()).optional(),
  canDo: z.object({ de: z.string(), en: z.string(), fr: z.string().optional() }).optional(), // "Ich kann …" line for the path screen
  steps: z.array(LessonStepSchema).min(1),
});
export type Lesson = z.infer<typeof LessonSchema>;

export function parseLesson(data: unknown): Lesson { return LessonSchema.parse(data); }

export const SpecialGroupSchema = z.enum(['verbs', 'cases', 'sentences', 'words', 'life']);
export type SpecialGroup = z.infer<typeof SpecialGroupSchema>;

const BookRefSchema = z.object({ book: z.string(), lektion: z.number().optional(), start: z.number(), end: z.number() });

export const SpecialSchema = LessonSchema.extend({
  id: z.string().regex(/^sp-[a-z0-9-]+$/),
  special: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    group: SpecialGroupSchema,
    levels: z.tuple([LevelSchema, LevelSchema]),
    related: z.array(z.string()),
    bookRefs: z.array(BookRefSchema).default([]),
  }),
});
export type Special = z.infer<typeof SpecialSchema>;

export function parseSpecial(data: unknown): Special { return SpecialSchema.parse(data); }
