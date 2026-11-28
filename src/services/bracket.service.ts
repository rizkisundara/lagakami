// src/services/bracket.service.ts

import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { GeneratedBracket, DrawParticipant } from '@/core/bracket/types'

import { unstable_cache } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'

export type BracketWithDetails = NonNullable<Awaited<ReturnType<typeof getBracketByTournamentId>>>

/** Public projection exposes only published match data and never includes draw operator records. */
export async function getPublishedBracketByTournamentId(tournamentId: string) {
  return unstable_cache(
    async (tId: string) => prisma.bracket.findFirst({
      where: { tournamentId: tId, status: 'PUBLISHED' },
      select: {
        id: true, status: true, updatedAt: true, totalTeams: true, totalByes: true,
        matches: {
          orderBy: [{ round: 'asc' }, { position: 'asc' }],
          select: {
              id: true, updatedAt: true, matchNumber: true, round: true, position: true, isBye: true,
            isThirdPlaceMatch: true, homeTeamId: true, awayTeamId: true, winnerTeamId: true,
            homeSetsWon: true, awaySetsWon: true, status: true, courtNumber: true,
            scheduledDate: true, scheduledTime: true, nextMatchId: true, loserNextMatchId: true,
            homeTeam: { select: { team: { select: { name: true, region: true } } } },
            awayTeam: { select: { team: { select: { name: true, region: true } } } },
            winnerTeam: { select: { team: { select: { name: true } } } },
            scores: { orderBy: { setNumber: 'asc' }, select: { setNumber: true, homeScore: true, awayScore: true, isCompleted: true, updatedAt: true } },
          },
        },
      },
    }),
    ['getPublishedBracketByTournamentId', tournamentId],
    { tags: [CACHE_TAGS.BRACKET(tournamentId)], revalidate: 60 },
  )(tournamentId)
}

/**
 * Mengambil data bagan turnamen lengkap beserta seluruh match, tim, dan skornya.
 */
export async function getBracketByTournamentId(tournamentId: string) {
  return unstable_cache(
    async (tId: string) => {
      const bracket = await prisma.bracket.findFirst({
        where: { tournamentId: tId },
        relationLoadStrategy: 'join',
        include: {
          drawConfig: {
            include: {
              executedBy: {
                select: { id: true, fullName: true, email: true },
              },
              lockedBy: {
                select: { id: true, fullName: true, email: true },
              },
            },
          },
          matches: {
            orderBy: [{ round: 'asc' }, { position: 'asc' }],
            include: {
              homeTeam: {
                include: {
                  team: true,
                },
              },
              awayTeam: {
                include: {
                  team: true,
                },
              },
              winnerTeam: {
                include: {
                  team: true,
                },
              },
              scores: {
                orderBy: { setNumber: 'asc' },
              },
            },
          },
        },
      })

      return bracket
    },
    ['getBracketByTournamentId', tournamentId],
    {
      tags: [CACHE_TAGS.BRACKET(tournamentId)],
      revalidate: 60,
    }
  )(tournamentId)
}

/**
 * Menyimpan hasil pengundian dan mengunci bagan secara transaksional di database.
 */
export async function saveAndLockBracket(
  tournamentId: string,
  bracketData: GeneratedBracket,
  adminUserId: string
) {
  return await prisma.$transaction(
    async (tx) => {
      // 1. Cek apakah turnamen ada
      const tournament = await tx.tournament.findUnique({
        where: { id: tournamentId },
        include: {
          brackets: {
            include: {
              matches: {
                include: { scores: true },
              },
            },
          },
        },
      })

      if (!tournament) {
        throw new Error('Turnamen tidak ditemukan.')
      }

      // 2. Cegah override jika sudah ada pertandingan yang selesai diinput skor
      const existingBrackets = tournament.brackets
      for (const b of existingBrackets) {
        const hasScores = b.matches.some(
          (m) => m.scores.length > 0 || (m.status === 'COMPLETED' && !m.isBye)
        )
        if (hasScores) {
          throw new Error(
            'Bagan tidak dapat dikocok ulang karena pertandingan sudah memiliki skor berjalan.'
          )
        }
      }

      // Hapus bagan lama beserta matches-nya jika masih kosong
      if (existingBrackets.length > 0) {
        const bracketIds = existingBrackets.map((b) => b.id)
        await tx.bracketMatch.deleteMany({
          where: { bracketId: { in: bracketIds } },
        })
        await tx.bracket.deleteMany({
          where: { id: { in: bracketIds } },
        })
      }

      // 3. Catat / Update DrawConfig
      const drawConfig = await tx.drawConfig.create({
        data: {
          tournamentId,
          mode: 'RANDOM_CONSTRAINED',
          isLocked: true,
          lockedAt: new Date(),
          lockedById: adminUserId,
          executedAt: new Date(),
          executedById: adminUserId,
          notes: `Pengundian berhasil dikunci dengan ${bracketData.totalTeams} tim dan ${bracketData.totalByes} BYE.`,
          resultSnapshot: JSON.parse(JSON.stringify(bracketData)),
        },
      })

      // 4. Buat record Bracket baru
      const newBracket = await tx.bracket.create({
        data: {
          tournamentId,
          name: `Bagan Utama ${tournament.name}`,
          bracketSize: bracketData.bracketSize,
          totalTeams: bracketData.totalTeams,
          totalByes: bracketData.totalByes,
          status: 'LOCKED',
          drawConfigId: drawConfig.id,
        },
      })

      // 5. Pre-fetch seluruh tournamentTeam untuk turnamen ini (In-Memory Cache)
      // Ini mengeliminasi puluhan query database berulang yang memicu transaction timeout!
      const existingTournamentTeams = await tx.tournamentTeam.findMany({
        where: { tournamentId },
        include: { team: true },
      })

      const ttById = new Map<string, string>()
      const ttByTeamId = new Map<string, string>()
      const ttByTeamName = new Map<string, string>()

      for (const tt of existingTournamentTeams) {
        ttById.set(tt.id, tt.id)
        ttByTeamId.set(tt.teamId, tt.id)
        if (tt.team?.name) {
          ttByTeamName.set(tt.team.name.trim().toLowerCase(), tt.id)
        }
      }

      // Helper untuk memastikan tournamentTeam ID valid di database (mendukung input nama manual)
      const resolveTournamentTeamId = async (
        participant: DrawParticipant | null
      ): Promise<string | null> => {
        if (!participant || !participant.name || participant.name.trim().length === 0) {
          return null
        }

        const cleanName = participant.name.trim()
        const lowerName = cleanName.toLowerCase()

        // Cek cache id
        if (participant.id && !participant.id.startsWith('custom:')) {
          if (ttById.has(participant.id)) {
            return ttById.get(participant.id)!
          }
        }

        // Cek cache teamId
        if (participant.teamId && !participant.teamId.startsWith('custom:')) {
          if (ttByTeamId.has(participant.teamId)) {
            return ttByTeamId.get(participant.teamId)!
          }
        }

        // Cek cache nama tim yang sudah terdaftar di turnamen
        if (ttByTeamName.has(lowerName)) {
          return ttByTeamName.get(lowerName)!
        }

        // Jika tim diketik manual & belum terdaftar: cari atau buat Team baru
        let team = await tx.team.findFirst({
          where: { name: { equals: cleanName, mode: 'insensitive' } },
        })
        if (!team) {
          team = await tx.team.create({
            data: {
              name: cleanName,
              region: participant.region,
              createdById: adminUserId,
            },
          })
        }

        // Daftarkan ke tournamentTeam
        const tt = await tx.tournamentTeam.create({
          data: {
            tournamentId,
            teamId: team.id,
            verificationStatus: 'VERIFIED',
          },
        })

        // Simpan ke cache
        ttById.set(tt.id, tt.id)
        ttByTeamId.set(tt.teamId, tt.id)
        ttByTeamName.set(lowerName, tt.id)

        return tt.id
      }

      // 6. Pre-generate UUID untuk setiap BracketMatch
      // Ini memungkinkan kita menghubungkan nextMatchId secara instan tanpa query update terpisah!
      const matchNumberToUuid = new Map<number, string>()
      for (const match of bracketData.matches) {
        matchNumberToUuid.set(match.matchNumber, randomUUID())
      }

      // Susun seluruh record match
      const matchRecords = []
      for (const match of bracketData.matches) {
        const isCompleted = match.isBye && match.winnerTeam !== null
        const homeTeamId = await resolveTournamentTeamId(match.homeTeam)
        const awayTeamId = await resolveTournamentTeamId(match.awayTeam)
        const winnerTeamId = match.winnerTeam
          ? await resolveTournamentTeamId(match.winnerTeam)
          : null

        const currentId = matchNumberToUuid.get(match.matchNumber)!
        const nextMatchId = match.nextMatchNumber
          ? matchNumberToUuid.get(match.nextMatchNumber) || null
          : null

        matchRecords.push({
          id: currentId,
          bracketId: newBracket.id,
          matchNumber: match.matchNumber,
          round: match.round,
          position: match.position,
          homeTeamId,
          awayTeamId,
          winnerTeamId,
          isBye: match.isBye,
          status: isCompleted ? 'COMPLETED' as const : 'SCHEDULED' as const,
          nextMatchId,
          nextMatchPosition: match.nextMatchPosition,
        })
      }

      // Batch insert seluruh BracketMatch dalam SATU query atomic
      await tx.bracketMatch.createMany({
        data: matchRecords,
      })

      // 7. Catat AuditLog
      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'BRACKET_PUBLISHED',
          entityType: 'Bracket',
          entityId: newBracket.id,
          newValues: {
            tournamentId,
            bracketSize: bracketData.bracketSize,
            totalTeams: bracketData.totalTeams,
            totalByes: bracketData.totalByes,
            totalMatches: bracketData.matches.length,
          },
        },
      })

      return newBracket
    },
    {
      maxWait: 10000, // 10s max wait for acquiring database connection
      timeout: 30000, // 30s timeout for transaction execution
    }
  )
}

/**
 * Membuka kunci / mereset bagan jika pertandingan belum dimulai.
 */
export async function resetBracket(tournamentId: string, adminUserId: string) {
  return await prisma.$transaction(async (tx) => {
    const bracket = await tx.bracket.findFirst({
      where: { tournamentId },
      include: {
        matches: {
          include: { scores: true },
        },
      },
    })

    if (!bracket) {
      throw new Error('Bagan belum dibuat untuk turnamen ini.')
    }

    // Cek apakah ada match dengan skor riil (bukan status COMPLETED dari BYE)
    const hasRealScores = bracket.matches.some(
      (m) => m.scores.length > 0 || (m.status === 'COMPLETED' && !m.isBye)
    )

    if (hasRealScores) {
      throw new Error(
        'Bagan tidak dapat direset karena terdapat pertandingan yang sudah memiliki skor.'
      )
    }

    // Hapus seluruh match dan bracket
    await tx.bracketMatch.deleteMany({
      where: { bracketId: bracket.id },
    })

    await tx.bracket.delete({
      where: { id: bracket.id },
    })

    // Reset DrawConfig jika ada
    await tx.drawConfig.updateMany({
      where: { tournamentId },
      data: {
        isLocked: false,
        lockedAt: null,
        lockedById: null,
      },
    })

    // Catat AuditLog
    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'DRAW_UNLOCKED',
        entityType: 'Bracket',
        entityId: bracket.id,
        newValues: { tournamentId },
      },
    })

    return { success: true }
  },
  {
    maxWait: 10000,
    timeout: 30000,
  })
}

/**
 * Memperbarui peserta tim pada pertandingan tertentu di bagan yang sudah tersimpan / berjalan
 * (Mendukung pemilihan tim terdaftar maupun ketik nama tim manual).
 */
export async function updateMatchTeams(
  tournamentId: string,
  matchId: string,
  homeInput: { teamId?: string | null; customName?: string | null } | null | undefined,
  awayInput: { teamId?: string | null; customName?: string | null } | null | undefined,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const match = await tx.bracketMatch.findUnique({
      where: { id: matchId },
      include: { bracket: true },
    })

    if (!match || match.bracket.tournamentId !== tournamentId) {
      throw new Error('Pertandingan tidak ditemukan pada turnamen ini.')
    }

    const resolveInput = async (
      input: { teamId?: string | null; customName?: string | null } | null | undefined
    ): Promise<string | null> => {
      if (!input) return null

      // Jika memilih ID tournamentTeam yang sudah ada
      if (input.teamId && input.teamId.trim().length > 0) {
        const tt = await tx.tournamentTeam.findFirst({
          where: { id: input.teamId, tournamentId },
        })
        if (tt) return tt.id
      }

      // Jika mengetik nama tim manual
      if (input.customName && input.customName.trim().length > 0) {
        const cleanName = input.customName.trim()
        let team = await tx.team.findFirst({
          where: { name: { equals: cleanName, mode: 'insensitive' } },
        })
        if (!team) {
          team = await tx.team.create({
            data: {
              name: cleanName,
              createdById: adminUserId,
            },
          })
        }
        let tt = await tx.tournamentTeam.findFirst({
          where: { tournamentId, teamId: team.id },
        })
        if (!tt) {
          tt = await tx.tournamentTeam.create({
            data: {
              tournamentId,
              teamId: team.id,
              verificationStatus: 'VERIFIED',
            },
          })
        }
        return tt.id
      }

      return null
    }

    const newHomeTeamId = homeInput !== undefined ? await resolveInput(homeInput) : match.homeTeamId
    const newAwayTeamId = awayInput !== undefined ? await resolveInput(awayInput) : match.awayTeamId

    const updatedMatch = await tx.bracketMatch.update({
      where: { id: matchId },
      data: {
        homeTeamId: newHomeTeamId,
        awayTeamId: newAwayTeamId,
      },
      include: {
        homeTeam: { include: { team: true } },
        awayTeam: { include: { team: true } },
      },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'UPDATE',
        entityType: 'BracketMatch',
        entityId: match.id,
        newValues: {
          homeTeamId: newHomeTeamId,
          awayTeamId: newAwayTeamId,
        },
      },
    })

    return updatedMatch
  },
  {
    maxWait: 10000,
    timeout: 30000,
  })
}

