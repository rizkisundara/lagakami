// src/validators/club.schema.ts
import { z } from 'zod'

export const clubSchema = z.object({
  name: z
    .string()
    .min(2, 'Nama klub minimal 2 karakter')
    .max(255, 'Nama klub maksimal 255 karakter'),
  shortName: z.string().max(50, 'Singkatan nama klub maksimal 50 karakter').optional().nullable(),
  region: z
    .string()
    .min(2, 'Asal wilayah wajib diisi (minimal 2 karakter)')
    .max(255, 'Asal wilayah maksimal 255 karakter'),
  description: z.string().max(1000).optional().nullable(),
})

export type ClubFormValues = z.infer<typeof clubSchema>
