// src/validators/tournament.schema.ts
import { z } from 'zod'

export const tournamentSchema = z.object({
  name: z
    .string()
    .min(3, 'Nama turnamen minimal 3 karakter')
    .max(255, 'Nama turnamen maksimal 255 karakter'),
  slug: z
    .string()
    .min(3, 'Slug minimal 3 karakter')
    .max(255, 'Slug maksimal 255 karakter')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug hanya boleh huruf kecil, angka, dan tanda strip (-)'),
  category: z.enum(['PUTRA', 'PUTRI', 'CAMPURAN'], {
    message: 'Pilih kategori turnamen',
  }),
  sportType: z.enum(['VOLLEYBALL', 'BADMINTON', 'FUTSAL', 'BASKETBALL', 'TABLE_TENNIS', 'CUSTOM'], {
    message: 'Pilih jenis cabang olahraga',
  }),
  logoUrl: z.string().url('URL logo tidak valid').optional().nullable().or(z.literal('')),
  location: z.string().max(255).optional().nullable(),
  venueName: z.string().max(255).optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  organizerName: z.string().max(255).optional().nullable(),
  organizerContact: z.string().max(50).optional().nullable(),
  courtCount: z
    .number()
    .int()
    .min(1, 'Jumlah lapangan minimal 1')
    .max(20, 'Jumlah lapangan maksimal 20'),
  registrationFee: z
    .number()
    .min(0, 'Biaya pendaftaran tidak boleh negatif'),
  requirePaymentForDraw: z.boolean(),
  bestOf: z
    .number()
    .int()
    .refine((v) => [1, 3, 5].includes(v), 'Best of harus 1, 3, atau 5 set'),
  pointsPerSet: z
    .number()
    .int()
    .min(10, 'Target poin per set minimal 10')
    .max(50, 'Target poin per set maksimal 50'),
  pointsFinalSet: z
    .number()
    .int()
    .min(5, 'Target poin set penentu minimal 5')
    .max(50, 'Target poin set penentu maksimal 50'),
  deuceEnabled: z.boolean(),
  enableThirdPlace: z.boolean(),
  status: z.enum(['DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED']),
  isRegistrationOpen: z.boolean(),
  isPublished: z.boolean(),
  description: z.string().max(2000).optional().nullable(),
})

export type TournamentFormValues = z.infer<typeof tournamentSchema>
