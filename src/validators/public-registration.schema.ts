// src/validators/public-registration.schema.ts
import { z } from 'zod'

export const publicTournamentRegistrationSchema = z.object({
  tournamentSlug: z.string().min(1, 'Slug turnamen tidak valid'),
  name: z
    .string()
    .trim()
    .min(2, 'Nama tim minimal 2 karakter')
    .max(255, 'Nama tim maksimal 255 karakter'),
  groupName: z
    .string()
    .max(100, 'Nama grup pemisah maksimal 100 karakter')
    .optional()
    .nullable()
    .or(z.literal('')),
  region: z
    .string()
    .trim()
    .min(2, 'Asal wilayah wajib diisi (minimal 2 karakter)')
    .max(255, 'Asal wilayah maksimal 255 karakter'),
  captainName: z.string().max(255).optional().nullable().or(z.literal('')),
  picName: z
    .string()
    .trim()
    .min(2, 'Nama penanggung jawab / PIC wajib diisi (minimal 2 karakter)')
    .max(255, 'Nama penanggung jawab maksimal 255 karakter'),
  picWhatsapp: z
    .string()
    .trim()
    .trim()
    .min(9, 'Nomor WhatsApp minimal 9 digit')
    .max(20, 'Nomor WhatsApp maksimal 20 digit')
    .regex(/^[0-9+\s\-()]+$/, 'Format nomor WhatsApp tidak valid')
    .refine((phone) => {
      const digits = phone.replace(/\D/g, '')
      const normalized = digits.startsWith('0') ? '62' + digits.slice(1)
        : digits.startsWith('8') ? '62' + digits : digits
      return /^62[1-9]\d{8,12}$/.test(normalized)
    }, 'Masukkan nomor WhatsApp Indonesia yang valid.'),
  logoUrl: z
    .string()
    .url('URL foto/logo tidak valid')
    .optional()
    .nullable()
    .or(z.literal('')),
})

export type PublicTournamentRegistrationValues = z.infer<
  typeof publicTournamentRegistrationSchema
>
