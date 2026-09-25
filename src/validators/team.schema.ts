// src/validators/team.schema.ts
import { z } from 'zod'

export const teamSchema = z.object({
  name: z
    .string()
    .min(2, 'Nama tim minimal 2 karakter')
    .max(255, 'Nama tim maksimal 255 karakter'),
  clubId: z.string().uuid('Pilih klub induk yang valid').optional().nullable().or(z.literal('')),
  groupName: z.string().max(100, 'Nama grup pemisah maksimal 100 karakter').optional().nullable(),
  region: z
    .string()
    .min(2, 'Asal wilayah wajib diisi (minimal 2 karakter)')
    .max(255, 'Asal wilayah maksimal 255 karakter'),
  captainName: z.string().max(255).optional().nullable(),
  picName: z.string().max(255).optional().nullable(),
  picWhatsapp: z.string().max(50).optional().nullable(),
  logoUrl: z.string().optional().nullable(),
})

export type TeamFormValues = z.infer<typeof teamSchema>
