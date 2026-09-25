// src/validators/registration.schema.ts
import { z } from 'zod'

export const tournamentTeamRegistrationSchema = z.object({
  tournamentId: z.string().uuid('ID Turnamen tidak valid'),
  teamId: z.string().uuid('Pilih tim yang akan didaftarkan'),
  picName: z.string().min(2, 'Nama PIC minimal 2 karakter').max(255),
  picWhatsapp: z
    .string()
    .min(9, 'Nomor WhatsApp minimal 9 digit')
    .max(20, 'Nomor WhatsApp maksimal 20 digit')
    .regex(/^[0-9+-\s]+$/, 'Format nomor WhatsApp tidak valid'),
  picWhatsappAlt: z.string().max(20).optional().nullable(),
  seedNumber: z.number().int().min(1).max(64).optional().nullable(),
  adminNotes: z.string().max(1000).optional().nullable(),
})

export type TournamentTeamRegistrationValues = z.infer<typeof tournamentTeamRegistrationSchema>
