// src/validators/match.schema.ts
import { z } from 'zod'

export const updateScheduleSchema = z.object({
  courtNumber: z
    .union([z.number().int().min(1).max(99), z.null(), z.undefined()])
    .optional(),
  scheduledDate: z
    .union([z.string().nullable(), z.date().nullable(), z.undefined()])
    .optional(),
  scheduledTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format jam harus HH:MM (contoh: 14:00)')
    .nullable()
    .optional()
    .or(z.literal('')),
  estimatedDurationMinutes: z
    .union([z.number().int().min(15).max(360), z.null(), z.undefined()])
    .optional(),
})

export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>

export const singleSetScoreSchema = z.object({
  setNumber: z.number().int().min(1).max(7),
  homeScore: z.number().int().min(0).max(100),
  awayScore: z.number().int().min(0).max(100),
  isCompleted: z.boolean().optional(),
})

export type SingleSetScoreInput = z.infer<typeof singleSetScoreSchema>

export const submitScoreSchema = z.object({
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'POSTPONED', 'CANCELLED']),
  scores: z.array(singleSetScoreSchema).min(1, 'Minimal isi skor untuk 1 set.'),
})

export type SubmitScoreInput = z.infer<typeof submitScoreSchema>
