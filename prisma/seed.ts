// prisma/seed.ts
import { PrismaClient, TournamentCategory, TournamentStatus, VerificationStatus, PaymentStatus, PaymentMethod, ConstraintType, ConstraintPriority, ConstraintScope, AuditAction } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clean existing data in reverse order of foreign keys
  await prisma.auditLog.deleteMany()
  await prisma.matchScore.deleteMany()
  await prisma.bracketMatch.deleteMany()
  await prisma.bracket.deleteMany()
  await prisma.drawConstraint.deleteMany()
  await prisma.drawConfig.deleteMany()
  await prisma.registrationPayment.deleteMany()
  await prisma.groupStanding.deleteMany()
  await prisma.group.deleteMany()
  await prisma.tournamentTeam.deleteMany()
  await prisma.team.deleteMany()
  await prisma.club.deleteMany()
  await prisma.tournament.deleteMany()
  await prisma.user.deleteMany()

  // 1. Users
  console.log('Creating users...')
  const admin = await prisma.user.create({
    data: {
      id: 'a0000001-0000-0000-0000-000000000001',
      supabaseAuthId: 'auth-admin-001',
      email: 'admin@turnamen.id',
      fullName: 'Budi Santoso',
      role: 'ADMIN',
    },
  })

  await prisma.user.create({
    data: {
      id: 'a0000001-0000-0000-0000-000000000002',
      supabaseAuthId: 'auth-operator-001',
      email: 'operator@turnamen.id',
      fullName: 'Siti Rahayu',
      role: 'OPERATOR',
    },
  })

  // 2. Tournaments
  console.log('Creating tournaments...')
  const tournament1 = await prisma.tournament.create({
    data: {
      id: 'b0000001-0000-0000-0000-000000000001',
      name: 'Turnamen Voli Antar Desa Cup 2026',
      slug: 'voli-antar-desa-2026',
      category: TournamentCategory.PUTRA,
      location: 'Kecamatan Sundara, Kabupaten Bandung',
      venueName: 'GOR Sundara',
      startDate: new Date('2026-10-10'),
      endDate: new Date('2026-10-17'),
      organizerName: 'Panitia Olahraga Desa Sundara',
      organizerContact: '6281234567890',
      courtCount: 2,
      status: TournamentStatus.ACTIVE,
      registrationFee: 500000,
      bestOf: 3,
      pointsPerSet: 25,
      pointsFinalSet: 15,
      deuceEnabled: true,
      enableThirdPlace: true,
      isPublished: true,
      description: 'Turnamen bola voli antar desa se-Kecamatan Sundara tahun 2026. Terbuka untuk semua tim putra dari desa-desa di wilayah kecamatan.',
      createdById: admin.id,
    },
  })

  await prisma.tournament.create({
    data: {
      id: 'b0000001-0000-0000-0000-000000000002',
      name: 'Kejuaraan Voli Putri Ramadhan 2026',
      slug: 'voli-putri-ramadhan-2026',
      category: TournamentCategory.PUTRI,
      location: 'Kota Bandung',
      venueName: 'GOR Pajajaran',
      startDate: new Date('2026-03-15'),
      endDate: new Date('2026-03-22'),
      organizerName: 'Karang Taruna Kota Bandung',
      organizerContact: '6289876543210',
      courtCount: 1,
      status: TournamentStatus.DRAFT,
      registrationFee: 300000,
      bestOf: 3,
      pointsPerSet: 25,
      pointsFinalSet: 15,
      deuceEnabled: true,
      enableThirdPlace: false,
      isPublished: false,
      description: 'Kejuaraan bola voli putri dalam rangka menyambut bulan Ramadhan.',
      createdById: admin.id,
    },
  })

  // 3. Clubs
  console.log('Creating clubs...')
  const clubsData = [
    { id: 'c0000001-0000-0000-0000-000000000001', name: 'Garuda Volleyball Club', shortName: 'Garuda VC', region: 'Desa Mekarjaya' },
    { id: 'c0000001-0000-0000-0000-000000000002', name: 'Elang Perkasa', shortName: 'Elang', region: 'Desa Sukamanah' },
    { id: 'c0000001-0000-0000-0000-000000000003', name: 'Rajawali Sport Club', shortName: 'Rajawali SC', region: 'Desa Cikutra' },
    { id: 'c0000001-0000-0000-0000-000000000004', name: 'Merpati Putih VC', shortName: 'Merpati VC', region: 'Desa Ciwidey' },
    { id: 'c0000001-0000-0000-0000-000000000005', name: 'Cendrawasih United', shortName: 'Cendrawasih', region: 'Desa Pangalengan' },
    { id: 'c0000001-0000-0000-0000-000000000006', name: 'Maleo Sport', shortName: 'Maleo', region: 'Desa Banjaran' },
    { id: 'c0000001-0000-0000-0000-000000000007', name: 'Kakatua Volleyball', shortName: 'Kakatua', region: 'Desa Arjasari' },
    { id: 'c0000001-0000-0000-0000-000000000008', name: 'Jalak Harupat', shortName: 'Jalak', region: 'Desa Soreang' },
  ]

  for (const c of clubsData) {
    await prisma.club.create({ data: c })
  }

  // 4. Teams
  console.log('Creating teams...')
  const teamsData = [
    { id: 'd0000001-0000-0000-0000-000000000001', name: 'Garuda A', clubId: 'c0000001-0000-0000-0000-000000000001', region: 'Desa Mekarjaya', captainName: 'Andi Pratama' },
    { id: 'd0000001-0000-0000-0000-000000000002', name: 'Garuda B', clubId: 'c0000001-0000-0000-0000-000000000001', region: 'Desa Mekarjaya', captainName: 'Rizki Hidayat' },
    { id: 'd0000001-0000-0000-0000-000000000003', name: 'Elang Satu', clubId: 'c0000001-0000-0000-0000-000000000002', region: 'Desa Sukamanah', captainName: 'Dedi Kurniawan' },
    { id: 'd0000001-0000-0000-0000-000000000004', name: 'Elang Dua', clubId: 'c0000001-0000-0000-0000-000000000002', region: 'Desa Sukamanah', captainName: 'Hendra Wijaya' },
    { id: 'd0000001-0000-0000-0000-000000000005', name: 'Rajawali', clubId: 'c0000001-0000-0000-0000-000000000003', region: 'Desa Cikutra', captainName: 'Fajar Nugroho' },
    { id: 'd0000001-0000-0000-0000-000000000006', name: 'Merpati Putih', clubId: 'c0000001-0000-0000-0000-000000000004', region: 'Desa Ciwidey', captainName: 'Gilang Ramadhan' },
    { id: 'd0000001-0000-0000-0000-000000000007', name: 'Cendrawasih', clubId: 'c0000001-0000-0000-0000-000000000005', region: 'Desa Pangalengan', captainName: 'Irfan Maulana' },
    { id: 'd0000001-0000-0000-0000-000000000008', name: 'Maleo FC', clubId: 'c0000001-0000-0000-0000-000000000006', region: 'Desa Banjaran', captainName: 'Joko Susilo' },
    { id: 'd0000001-0000-0000-0000-000000000009', name: 'Kakatua', clubId: 'c0000001-0000-0000-0000-000000000007', region: 'Desa Arjasari', captainName: 'Kurniawan Adi' },
    { id: 'd0000001-0000-0000-0000-000000000010', name: 'Jalak Harupat', clubId: 'c0000001-0000-0000-0000-000000000008', region: 'Desa Soreang', captainName: 'Lukman Hakim' },
  ]

  for (const t of teamsData) {
    await prisma.team.create({ data: t })
  }

  // 5. Tournament Teams
  console.log('Registering teams to tournament...')
  const tournamentTeamsData = [
    { id: 'e0000001-0000-0000-0000-000000000001', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000001', picName: 'Andi Pratama', picWhatsapp: '6281234500001', seedNumber: 1, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: 'Tim unggulan 1' },
    { id: 'e0000001-0000-0000-0000-000000000002', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000002', picName: 'Rizki Hidayat', picWhatsapp: '6281234500002', seedNumber: null, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: null },
    { id: 'e0000001-0000-0000-0000-000000000003', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000003', picName: 'Dedi Kurniawan', picWhatsapp: '6281234500003', seedNumber: 2, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: 'Tim unggulan 2' },
    { id: 'e0000001-0000-0000-0000-000000000004', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000004', picName: 'Hendra Wijaya', picWhatsapp: '6281234500004', seedNumber: null, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PENDING_VERIFICATION, adminNotes: 'Bukti pembayaran sudah diupload' },
    { id: 'e0000001-0000-0000-0000-000000000005', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000005', picName: 'Fajar Nugroho', picWhatsapp: '6281234500005', seedNumber: null, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: null },
    { id: 'e0000001-0000-0000-0000-000000000006', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000006', picName: 'Gilang Ramadhan', picWhatsapp: '6281234500006', seedNumber: 3, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: 'Tim unggulan 3' },
    { id: 'e0000001-0000-0000-0000-000000000007', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000007', picName: 'Irfan Maulana', picWhatsapp: '6281234500007', seedNumber: null, verificationStatus: VerificationStatus.UNVERIFIED, paymentStatus: PaymentStatus.UNPAID, adminNotes: 'Belum konfirmasi pembayaran' },
    { id: 'e0000001-0000-0000-0000-000000000008', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000008', picName: 'Joko Susilo', picWhatsapp: '6281234500008', seedNumber: null, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.WAIVED, adminNotes: 'Dibebaskan biaya sebagai tuan rumah' },
    { id: 'e0000001-0000-0000-0000-000000000009', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000009', picName: 'Kurniawan Adi', picWhatsapp: '6281234500009', seedNumber: 4, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.PAID, adminNotes: 'Tim unggulan 4' },
    { id: 'e0000001-0000-0000-0000-000000000010', tournamentId: tournament1.id, teamId: 'd0000001-0000-0000-0000-000000000010', picName: 'Lukman Hakim', picWhatsapp: '6281234500010', seedNumber: null, verificationStatus: VerificationStatus.VERIFIED, paymentStatus: PaymentStatus.REJECTED, adminNotes: 'Bukti pembayaran tidak valid, minta kirim ulang' },
  ]

  for (const tt of tournamentTeamsData) {
    await prisma.tournamentTeam.create({ data: tt })
  }

  // 6. Payments
  console.log('Recording payments...')
  const paymentsData = [
    { id: 'f0000001-0000-0000-0000-000000000001', tournamentTeamId: 'e0000001-0000-0000-0000-000000000001', amount: 500000, paymentMethod: PaymentMethod.TRANSFER, paidAt: new Date('2026-09-01T03:00:00Z'), referenceNumber: 'TRF-001', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-01T07:00:00Z'), notes: 'Transfer BCA' },
    { id: 'f0000001-0000-0000-0000-000000000002', tournamentTeamId: 'e0000001-0000-0000-0000-000000000002', amount: 500000, paymentMethod: PaymentMethod.TRANSFER, paidAt: new Date('2026-09-02T02:30:00Z'), referenceNumber: 'TRF-002', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-02T08:00:00Z'), notes: 'Transfer Mandiri' },
    { id: 'f0000001-0000-0000-0000-000000000003', tournamentTeamId: 'e0000001-0000-0000-0000-000000000003', amount: 500000, paymentMethod: PaymentMethod.CASH, paidAt: new Date('2026-09-03T01:00:00Z'), referenceNumber: 'CASH-001', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-03T01:00:00Z'), notes: 'Bayar tunai di sekretariat' },
    { id: 'f0000001-0000-0000-0000-000000000004', tournamentTeamId: 'e0000001-0000-0000-0000-000000000004', amount: 500000, paymentMethod: PaymentMethod.TRANSFER, paidAt: new Date('2026-09-05T04:00:00Z'), referenceNumber: 'TRF-003', status: PaymentStatus.PENDING_VERIFICATION, verifiedById: null, verifiedAt: null, notes: 'Bukti transfer sudah diupload, menunggu verifikasi admin' },
    { id: 'f0000001-0000-0000-0000-000000000005', tournamentTeamId: 'e0000001-0000-0000-0000-000000000005', amount: 500000, paymentMethod: PaymentMethod.EWALLET, paidAt: new Date('2026-09-04T09:00:00Z'), referenceNumber: 'EW-001', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-04T10:00:00Z'), notes: 'Pembayaran via GoPay' },
    { id: 'f0000001-0000-0000-0000-000000000006', tournamentTeamId: 'e0000001-0000-0000-0000-000000000006', amount: 500000, paymentMethod: PaymentMethod.TRANSFER, paidAt: new Date('2026-09-02T07:00:00Z'), referenceNumber: 'TRF-004', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-02T09:00:00Z'), notes: 'Transfer BRI' },
    { id: 'f0000001-0000-0000-0000-000000000008', tournamentTeamId: 'e0000001-0000-0000-0000-000000000008', amount: 0, paymentMethod: PaymentMethod.OTHER, paidAt: new Date('2026-09-01T01:00:00Z'), referenceNumber: null, status: PaymentStatus.WAIVED, verifiedById: admin.id, verifiedAt: new Date('2026-09-01T01:00:00Z'), notes: 'Tuan rumah, biaya dibebaskan' },
    { id: 'f0000001-0000-0000-0000-000000000009', tournamentTeamId: 'e0000001-0000-0000-0000-000000000009', amount: 500000, paymentMethod: PaymentMethod.CASH, paidAt: new Date('2026-09-06T03:00:00Z'), referenceNumber: 'CASH-002', status: PaymentStatus.PAID, verifiedById: admin.id, verifiedAt: new Date('2026-09-06T03:00:00Z'), notes: 'Bayar tunai' },
    { id: 'f0000001-0000-0000-0000-000000000010', tournamentTeamId: 'e0000001-0000-0000-0000-000000000010', amount: 500000, paymentMethod: PaymentMethod.TRANSFER, paidAt: new Date('2026-09-07T02:00:00Z'), referenceNumber: 'TRF-005', status: PaymentStatus.REJECTED, verifiedById: admin.id, verifiedAt: new Date('2026-09-07T07:00:00Z'), notes: 'Screenshot buram, minta kirim ulang' },
  ]

  for (const p of paymentsData) {
    await prisma.registrationPayment.create({ data: p })
  }

  // 7. Draw Config & Constraints
  console.log('Setting up draw config and constraints...')
  const drawConfig = await prisma.drawConfig.create({
    data: {
      id: 'g0000001-0000-0000-0000-000000000001',
      tournamentId: tournament1.id,
      mode: 'RANDOM_CONSTRAINED',
      maxAttempts: 1000,
      algorithmVersion: '1.0',
      notes: 'Pengundian dengan pemisahan klub induk ke sisi bagan berbeda',
    },
  })

  await prisma.drawConstraint.createMany({
    data: [
      {
        id: 'h0000001-0000-0000-0000-000000000001',
        drawConfigId: drawConfig.id,
        constraintType: ConstraintType.SEPARATE_BRACKET_HALF,
        priority: ConstraintPriority.HARD,
        scope: ConstraintScope.PARENT_CLUB,
        isEnabled: true,
        description: 'Tim dari klub induk yang sama harus berada di sisi bagan berbeda',
      },
      {
        id: 'h0000001-0000-0000-0000-000000000002',
        drawConfigId: drawConfig.id,
        constraintType: ConstraintType.SEPARATE_FIRST_ROUND,
        priority: ConstraintPriority.HARD,
        scope: ConstraintScope.PARENT_CLUB,
        isEnabled: true,
        description: 'Tim dari klub induk yang sama tidak boleh bertemu di babak pertama',
      },
      {
        id: 'h0000001-0000-0000-0000-000000000003',
        drawConfigId: drawConfig.id,
        constraintType: ConstraintType.SEEDING_POSITION,
        priority: ConstraintPriority.HARD,
        scope: ConstraintScope.CUSTOM,
        isEnabled: true,
        description: 'Tim unggulan ditempatkan di posisi standar seeding',
      },
    ],
  })

  // 8. Audit Logs
  console.log('Writing initial audit logs...')
  await prisma.auditLog.createMany({
    data: [
      {
        id: 'i0000001-0000-0000-0000-000000000001',
        userId: admin.id,
        action: AuditAction.CREATE,
        entityType: 'tournament',
        entityId: tournament1.id,
        newValues: { name: 'Turnamen Voli Antar Desa Cup 2026' },
        notes: 'Turnamen dibuat oleh admin',
      },
      {
        id: 'i0000001-0000-0000-0000-000000000002',
        userId: admin.id,
        action: AuditAction.PAYMENT_VERIFIED,
        entityType: 'registration_payment',
        entityId: 'f0000001-0000-0000-0000-000000000001',
        newValues: { status: 'PAID', team: 'Garuda A' },
        notes: 'Pembayaran Garuda A diverifikasi',
      },
      {
        id: 'i0000001-0000-0000-0000-000000000003',
        userId: admin.id,
        action: AuditAction.PAYMENT_REJECTED,
        entityType: 'registration_payment',
        entityId: 'f0000001-0000-0000-0000-000000000010',
        newValues: { status: 'REJECTED', team: 'Jalak Harupat', reason: 'Bukti tidak valid' },
        notes: 'Pembayaran Jalak Harupat ditolak',
      },
    ],
  })

  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
