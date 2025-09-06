// src/ai/flows/generate-mandarin-question.ts
'use server';

/**
 * @fileOverview Generates Mandarin questions based on a topic and difficulty level.
 *
 * - generateMandarinQuestion - A function that generates a Mandarin question.
 * - GenerateMandarinQuestionInput - The input type for the generateMandarinQuestion function.
 * - GenerateMandarinQuestionOutput - The return type for the generateMandarinQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMandarinQuestionInputSchema = z.object({
  topic: z.string().describe('The topic of the Mandarin question.'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).describe('The difficulty level of the Mandarin question.'),
  history: z.array(z.string()).describe('A list of previously generated questions to avoid repetition.'),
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
});
export type GenerateMandarinQuestionOutput = z.infer<typeof GenerateMandarinQuestionOutputSchema>;

export async function generateMandarinQuestion(input: GenerateMandarinQuestionInput): Promise<GenerateMandarinQuestionOutput> {
  return generateMandarinQuestionFlow(input);
}

const generateMandarinQuestionPrompt = ai.definePrompt({
  name: 'generateMandarinQuestionPrompt',
  input: {schema: GenerateMandarinQuestionInputSchema},
  output: {schema: GenerateMandarinQuestionOutputSchema},
  prompt: `You are a Mandarin teacher. Generate a unique Mandarin question based on the given topic and difficulty level. It should be different from the questions in the history.
Provide four possible answers in English, one of which is correct. Make sure the incorrect answers are plausible but clearly wrong.

Topic: {{{topic}}}
Difficulty: {{{difficulty}}}
History of previous questions:
{{#each history}}
- {{{this}}}
{{/each}}

Generate the question, its pinyin, the English translation, four possible answers, and the correct answer.`,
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
