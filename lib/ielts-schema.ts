import { z } from "zod";

export const essayCheckRequestSchema = z.object({
  essay: z
    .string()
    .trim()
    .min(1, "Please paste your essay before checking.")
    .max(3000, "Essay must be 3000 characters or fewer."),
});

export const essayCheckResponseSchema = z.object({
  bandScore: z.number().min(0).max(9),
  feedback: z.object({
    taskResponse: z.string().min(1),
    coherenceAndCohesion: z.string().min(1),
    lexicalResource: z.string().min(1),
    grammaticalRangeAndAccuracy: z.string().min(1),
    nextStep: z.string().min(1),
  }),
  improvedVersion: z.string().min(1),
});

export type EssayCheckResponse = z.infer<typeof essayCheckResponseSchema>;
