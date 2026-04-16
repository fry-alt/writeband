import { z } from "zod";

export const essayCheckModeSchema = z.enum(["check", "rewrite-band-8"]);

export const essayCheckRequestSchema = z.object({
  essay: z
    .string()
    .trim()
    .min(1, "Please paste your essay before checking.")
    .max(3000, "Essay must be 3000 characters or fewer."),
  mode: essayCheckModeSchema.optional(),
});

export const essayCheckResponseSchema = z.object({
  band: z.number().min(0).max(9),
  task: z.string().min(1),
  coherence: z.string().min(1),
  vocab: z.string().min(1),
  grammar: z.string().min(1),
  mistakes: z.array(z.string().min(1)).min(1),
  improved: z.string().min(1),
});

export type EssayCheckMode = z.infer<typeof essayCheckModeSchema>;
export type EssayCheckResponse = z.infer<typeof essayCheckResponseSchema>;
