// src/ai/flows/generate-mandarin-question.ts
'use server';

/**
 * @fileOverview Generates Mandarin questions based on a topic and user performance.
 *
 * - generateMandarinQuestion - A function that generates a Mandarin question.
 * - GenerateMandarinQuestionInput - The input type for the generateMandarinQuestion function.
 * - GenerateMandarinQuestionOutput - The return type for the generateMandarinQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerHistorySchema = z.object({
  question: z.string(),
  correct: z.boolean(),
});

const GenerateMandarinQuestionInputSchema = z.object({
  topic: z.string().describe('The topic of the Mandarin question.'),
  history: z.array(z.string()).describe('A list of previously generated questions to avoid repetition.'),
  answerHistory: z.array(AnswerHistorySchema).describe('A history of the user\'s answers to adjust difficulty.'),
});
export type GenerateMandarinQuestionInput = z.infer<typeof GenerateMandarinQuestionInputSchema>;

const GenerateMandarinQuestionOutputSchema = z.object({
  question: z.string().describe('The generated Mandarin question.'),
  pinyin: z.string().describe('The Pinyin transcription of the question.'),
  translation: z.string().describe('The English translation of the question.'),
  possibleAnswers: z
    .array(z.string())
    .length(4)
    .describe('An array of 4 possible answers in English.'),
  correctAnswer: z
    .string()
    .describe('The correct English answer from the possible answers.'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).describe('The difficulty level of the generated question.'),
});
export type GenerateMandarinQuestionOutput = z.infer<typeof GenerateMandarinQuestionOutputSchema>;

export async function generateMandarinQuestion(input: GenerateMandarinQuestionInput): Promise<GenerateMandarinQuestionOutput> {
  return generateMandarinQuestionFlow(input);
}

const generateMandarinQuestionPrompt = ai.definePrompt({
  name: 'generateMandarinQuestionPrompt',
  input: {schema: GenerateMandarinQuestionInputSchema},
  output: {schema: GenerateMandarinQuestionOutputSchema},
  prompt: `You are a Mandarin teacher. Generate a unique Mandarin question based on the given topic. The question should be different from the questions in the history.
Your difficulty should adapt to the user's performance. Start with a 'beginner' question. If the user answers correctly, slightly increase the difficulty. If they answer incorrectly, slightly decrease it.
Analyze the user's answer history to determine the appropriate difficulty level for the next question.

Topic: {{{topic}}}
History of previous questions:
{{#each history}}
- {{{this}}}
{{/each}}

Answer History (last 5 questions):
{{#each answerHistory}}
- Question: "{{this.question}}" - Correct: {{this.correct}}
{{/each}}

Based on the history, determine the difficulty for the next question (beginner, intermediate, advanced) and generate the question, its pinyin, the English translation, four possible answers, the correct answer, and the chosen difficulty.`,
});

const generateMandarinQuestionFlow = ai.defineFlow(
  {
    name: 'generateMandarinQuestionFlow',
    inputSchema: GenerateMandarinQuestionInputSchema,
    outputSchema: GenerateMandarinQuestionOutputSchema,
  },
  async input => {
    const {output} = await generateMandarinQuestionPrompt(input);
    return output!;
  }
);
