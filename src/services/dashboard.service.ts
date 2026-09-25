// src/services/dashboard.service.ts
import { prisma } from '@/lib/prisma'
import {
  TournamentStatus,
  BracketStatus,
  MatchStatus,
  PaymentStatus,
  AuditAction,
  SportType,
  TournamentCategory,
} from '@prisma/client'

export interface DashboardOverview {
  user: {
    fullName: string
    email: string
    role: string
  }
  stats: {
    tournaments: {
      total: number
      active: number
      draft: number
      completed: number
    }
    clubs: {
      total: number
    }
    teams: {
      total: number
      registeredCount: number
    }
    finances: {
      totalPaidAmount: number
      pendingCount: number
      paidCount: number
      unpaidCount: number
    }
    matches: {
      total: number
      live: number
      completed: number
      scheduled: number
    }
  }
  alerts: {
    pendingPaymentsCount: number
    readyForDrawTournaments: Array<{
      id: string
      name: string
      slug: string
      teamCount: number
    }>
    liveMatches: Array<{
      id: string
      matchNumber: number
      tournamentId: string
      tournamentName: string
      homeTeamName: string
      awayTeamName: string
      courtNumber: number | null
    }>
  }
  recentTournaments: Array<{
    id: string
    name: string
    slug: string
    logoUrl: string | null
    sportType: SportType
    category: TournamentCategory
    status: TournamentStatus
    isRegistrationOpen: boolean
    venueName: string | null
    startDate: Date | null
    endDate: Date | null
    createdAt: Date
    teamCount: number
    bracket: {
      id: string
      status: BracketStatus
      bracketSize: number
      totalTeams: number
    } | null
  }>
  recentMatches: Array<{
    id: string
    matchNumber: number
    round: number
    courtNumber: number | null
    scheduledDate: Date | null
    scheduledTime: string | null
    status: MatchStatus
    homeSetsWon: number
    awaySetsWon: number
    homeTeamName: string
    homeTeamLogo: string | null
    awayTeamName: string
    awayTeamLogo: string | null
    winnerTeamName: string | null
    tournamentId: string
    tournamentName: string
    tournamentSlug: string
    scores: Array<{
      setNumber: number
      homeScore: number
      awayScore: number
    }>
  }>
  recentActivities: Array<{
    id: string
    action: AuditAction
    notes: string | null
    createdAt: Date
    userName: string
    entityType: string
  }>
}

/**
 * Mengambil ringkasan data menyeluruh untuk halaman Admin Dashboard.
 * Dioptimalkan dengan batching dan group-by untuk mencegah saturasi connection pool Supabase.
 */
export async function getDashboardOverview(
  userId?: string,
  userRole?: string,
  userProfile?: { fullName: string; email: string },
  createdById?: string | null
): Promise<DashboardOverview> {
  const isSuperAdmin = userRole === 'SUPER_ADMIN'
  const isOperator = userRole === 'OPERATOR'

  // Filter turnamen berdasarkan kepemilikan jika bukan super admin
  // Jika operator, ambil turnamen milik admin pembuat akun operator
  const tournamentWhere = {
    deletedAt: null,
    ...(!isSuperAdmin
      ? isOperator && createdById
        ? { createdById: createdById }
        : userId
        ? { createdById: userId }
        : {}
      : {}),
  }

  // Inisialisasi default values
  let tournamentStatusGroups: Array<{ status: TournamentStatus; _count: { _all: number } }> = []
  let teamPaymentGroups: Array<{ paymentStatus: PaymentStatus; _count: { _all: number } }> = []
  let matchStatusGroups: Array<{ status: MatchStatus; _count: { _all: number } }> = []
  let paidAmountAgg: { _sum: { amount: unknown } } = { _sum: { amount: 0 } }

  let totalClubs = 0
  let totalTeams = 0
  let recentTournamentsRaw: Array<{
    id: string
    name: string
    slug: string
    logoUrl: string | null
    sportType: SportType
    category: TournamentCategory
    status: TournamentStatus
    isRegistrationOpen: boolean
    venueName: string | null
    startDate: Date | null
    endDate: Date | null
    createdAt: Date
    _count: { tournamentTeams: number }
    brackets: Array<{
      id: string
      status: BracketStatus
      bracketSize: number
      totalTeams: number
    }>
  }> = []

  let rawMatches: Array<any> = [] // eslint-disable-line @typescript-eslint/no-explicit-any
  let rawAuditLogs: Array<any> = [] // eslint-disable-line @typescript-eslint/no-explicit-any

  try {
    // BATCH 1: Group-By dan Agregasi (hanya 4 kueri efisien)
    const batch1 = await Promise.all([
      prisma.tournament.groupBy({
        by: ['status'],
        where: tournamentWhere,
        _count: { _all: true },
      }),
      prisma.tournamentTeam.groupBy({
        by: ['paymentStatus'],
        where: { tournament: tournamentWhere },
        _count: { _all: true },
      }),
      prisma.bracketMatch.groupBy({
        by: ['status'],
        where: { isBye: false, bracket: { tournament: tournamentWhere } },
        _count: { _all: true },
      }),
      prisma.registrationPayment.aggregate({
        _sum: { amount: true },
        where: {
          status: PaymentStatus.PAID,
          tournamentTeam: { tournament: tournamentWhere },
        },
      }),
    ])

    tournamentStatusGroups = batch1[0]
    teamPaymentGroups = batch1[1]
    matchStatusGroups = batch1[2]
    paidAmountAgg = batch1[3]
  } catch (err) {
    console.error('Error fetching dashboard batch 1 aggregates:', err)
  }

  try {
    // BATCH 2: Entity Lists & Master Counts (dioptimalkan ringan untuk dashboard)
    const batch2 = await Promise.all([
      prisma.club.count({ where: { deletedAt: null } }),
      prisma.team.count({ where: { deletedAt: null } }),
      prisma.tournament.findMany({
        where: tournamentWhere,
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          _count: {
            select: { tournamentTeams: true },
          },
          brackets: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              status: true,
              bracketSize: true,
              totalTeams: true,
            },
          },
        },
      }),
      prisma.bracketMatch.findMany({
        where: {
          isBye: false,
          status: MatchStatus.IN_PROGRESS,
          bracket: { tournament: tournamentWhere },
        },
        take: 3,
        include: {
          homeTeam: { include: { team: true } },
          awayTeam: { include: { team: true } },
          bracket: {
            select: {
              tournament: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
        },
      }),
    ])

    totalClubs = batch2[0]
    totalTeams = batch2[1]
    recentTournamentsRaw = batch2[2]
    rawMatches = batch2[3] as unknown as typeof rawMatches
    rawAuditLogs = []
  } catch (err) {
    console.error('Error fetching dashboard batch 2 lists:', err)
  }

  // Hitung metrik turnamen dari group-by
  const activeTournaments =
    tournamentStatusGroups.find((g) => g.status === TournamentStatus.ACTIVE)?._count._all ?? 0
  const draftTournaments =
    tournamentStatusGroups.find((g) => g.status === TournamentStatus.DRAFT)?._count._all ?? 0
  const completedTournaments =
    tournamentStatusGroups.find((g) => g.status === TournamentStatus.COMPLETED)?._count._all ?? 0
  const totalTournaments =
    tournamentStatusGroups.reduce((acc, g) => acc + g._count._all, 0)

  // Hitung metrik tim & pendaftaran dari group-by
  const pendingPaymentsCount =
    teamPaymentGroups.find((g) => g.paymentStatus === PaymentStatus.PENDING_VERIFICATION)?._count._all ?? 0
  const paidPaymentsCount =
    teamPaymentGroups.find((g) => g.paymentStatus === PaymentStatus.PAID)?._count._all ?? 0
  const unpaidPaymentsCount =
    teamPaymentGroups.find((g) => g.paymentStatus === PaymentStatus.UNPAID)?._count._all ?? 0
  const totalRegistrations =
    teamPaymentGroups.reduce((acc, g) => acc + g._count._all, 0)

  // Hitung metrik pertandingan dari group-by
  const liveMatchesCount =
    matchStatusGroups.find((g) => g.status === MatchStatus.IN_PROGRESS)?._count._all ?? 0
  const completedMatchesCount =
    matchStatusGroups.find((g) => g.status === MatchStatus.COMPLETED)?._count._all ?? 0
  const scheduledMatchesCount =
    matchStatusGroups.find((g) => g.status === MatchStatus.SCHEDULED)?._count._all ?? 0
  const totalMatches =
    matchStatusGroups.reduce((acc, g) => acc + g._count._all, 0)

  // Identifikasi turnamen yang siap diundi (tim >= 2, status ACTIVE/DRAFT, bracket belum LOCKED/PUBLISHED)
  const readyForDrawTournaments = recentTournamentsRaw
    .filter((t) => {
      const teamCount = t._count.tournamentTeams
      const bracket = t.brackets[0]
      const bracketStatus = bracket?.status
      return (
        teamCount >= 2 &&
        (t.status === TournamentStatus.ACTIVE || t.status === TournamentStatus.DRAFT) &&
        (!bracket || bracketStatus === BracketStatus.DRAFT)
      )
    })
    .map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      teamCount: t._count.tournamentTeams,
    }))

  // Format matches yang sedang LIVE untuk alert box
  const liveMatches = rawMatches
    .filter((m) => m.status === MatchStatus.IN_PROGRESS)
    .map((m) => ({
      id: m.id,
      matchNumber: m.matchNumber,
      tournamentId: m.bracket?.tournament?.id || '',
      tournamentName: m.bracket?.tournament?.name || '',
      homeTeamName: m.homeTeam?.team?.name || 'TBD',
      awayTeamName: m.awayTeam?.team?.name || 'TBD',
      courtNumber: m.courtNumber,
    }))

  return {
    user: {
      fullName: userProfile?.fullName || 'Administrator',
      email: userProfile?.email || '',
      role: userRole || 'ADMIN',
    },
    stats: {
      tournaments: {
        total: totalTournaments,
        active: activeTournaments,
        draft: draftTournaments,
        completed: completedTournaments,
      },
      clubs: {
        total: totalClubs,
      },
      teams: {
        total: totalTeams,
        registeredCount: totalRegistrations,
      },
      finances: {
        totalPaidAmount: Number(paidAmountAgg._sum.amount ?? 0),
        pendingCount: pendingPaymentsCount,
        paidCount: paidPaymentsCount,
        unpaidCount: unpaidPaymentsCount,
      },
      matches: {
        total: totalMatches,
        live: liveMatchesCount,
        completed: completedMatchesCount,
        scheduled: scheduledMatchesCount,
      },
    },
    alerts: {
      pendingPaymentsCount,
      readyForDrawTournaments,
      liveMatches,
    },
    recentTournaments: recentTournamentsRaw.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      logoUrl: t.logoUrl,
      sportType: t.sportType,
      category: t.category,
      status: t.status,
      isRegistrationOpen: t.isRegistrationOpen,
      venueName: t.venueName,
      startDate: t.startDate,
      endDate: t.endDate,
      createdAt: t.createdAt,
      teamCount: t._count.tournamentTeams,
      bracket: t.brackets[0] ?? null,
    })),
    recentMatches: [],
    recentActivities: [],
  }
}
