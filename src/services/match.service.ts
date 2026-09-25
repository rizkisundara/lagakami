// src/services/match.service.ts
import { prisma } from '@/lib/prisma'
import { MatchStatus } from '@prisma/client'
import { getSportEngine } from '@/core/sports/registry'
import type { SportRuleConfig } from '@/core/sports/types'
import { UpdateScheduleInput, SubmitScoreInput } from '@/validators/match.schema'
import { unstable_cache } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'

/**
 * Mengambil seluruh pertandingan suatu turnamen (beserta tim, skor, dan bagan)
 */
export async function getTournamentMatches(tournamentId: string) {
  return unstable_cache(
    async (tId: string) => {
      const bracket = await prisma.bracket.findFirst({
        where: { tournamentId: tId },
        include: {
          matches: {
            orderBy: [{ round: 'asc' }, { position: 'asc' }, { matchNumber: 'asc' }],
            include: {
              homeTeam: {
                include: { team: true },
              },
              awayTeam: {
                include: { team: true },
              },
              winnerTeam: {
                include: { team: true },
              },
              scores: {
                orderBy: { setNumber: 'asc' },
              },
            },
          },
        },
      })

      if (!bracket) return []
      return bracket.matches
    },
    ['getTournamentMatches', tournamentId],
    {
      tags: [CACHE_TAGS.BRACKET(tournamentId)],
      revalidate: 60,
    }
  )(tournamentId)
}

/**
 * Mengambil data detail satu pertandingan
 */
export async function getMatchById(matchId: string) {
  return prisma.bracketMatch.findUnique({
    where: { id: matchId },
    include: {
      bracket: {
        include: {
          tournament: true,
        },
      },
      homeTeam: {
        include: { team: true },
      },
      awayTeam: {
        include: { team: true },
      },
      winnerTeam: {
        include: { team: true },
      },
      scores: {
        orderBy: { setNumber: 'asc' },
      },
    },
  })
}

/**
 * Memperbarui jadwal pertandingan (tanggal, jam, nomor lapangan)
 */
export async function updateMatchSchedule(
  matchId: string,
  data: UpdateScheduleInput,
  userId: string
) {
  const match = await prisma.bracketMatch.findUnique({
    where: { id: matchId },
    include: {
      bracket: {
        include: { tournament: true },
      },
    },
  })

  if (!match) {
    throw new Error('Pertandingan tidak ditemukan.')
  }

  let parsedDate: Date | null = null
  if (data.scheduledDate) {
    parsedDate = new Date(data.scheduledDate)
    if (isNaN(parsedDate.getTime())) {
      parsedDate = null
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.bracketMatch.update({
      where: { id: matchId },
      data: {
        courtNumber: data.courtNumber ?? null,
        scheduledDate: parsedDate,
        scheduledTime: data.scheduledTime || null,
        estimatedDurationMinutes: data.estimatedDurationMinutes ?? 90,
      },
    })

    await tx.auditLog.create({
      data: {
        userId,
        action: 'UPDATE',
        entityType: 'BracketMatch',
        entityId: matchId,
        oldValues: {
          courtNumber: match.courtNumber,
          scheduledDate: match.scheduledDate,
          scheduledTime: match.scheduledTime,
        },
        newValues: {
          courtNumber: data.courtNumber,
          scheduledDate: parsedDate,
          scheduledTime: data.scheduledTime,
        },
        notes: `Jadwal Match #${match.matchNumber} diperbarui.`,
      },
    })

    return res
  })

  return updated
}

/**
 * Memasukkan / memperbarui skor pertandingan per set dan memajukan pemenang ke babak berikutnya secara otomatis.
 */
export async function submitMatchScore(
  matchId: string,
  data: SubmitScoreInput,
  userId: string
) {
  const match = await prisma.bracketMatch.findUnique({
    where: { id: matchId },
    include: {
      bracket: {
        include: {
          tournament: true,
          matches: {
            select: { id: true, round: true, nextMatchId: true, status: true },
          },
        },
      },
      homeTeam: { include: { team: true } },
      awayTeam: { include: { team: true } },
      scores: { orderBy: { setNumber: 'asc' } },
    },
  })

  if (!match) {
    throw new Error('Pertandingan tidak ditemukan.')
  }

  if (match.isBye) {
    throw new Error('Pertandingan ini adalah slot BYE, tidak memerlukan input skor.')
  }

  if (!match.homeTeamId || !match.awayTeamId) {
    throw new Error('Kedua tim harus telah terisi sebelum skor dapat diinput.')
  }

  const tournament = match.bracket.tournament
  const engine = getSportEngine(tournament.sportType)

  const config: SportRuleConfig = {
    sportType: tournament.sportType,
    name: tournament.name,
    bestOf: tournament.bestOf,
    pointsPerSet: tournament.pointsPerSet,
    pointsFinalSet: tournament.pointsFinalSet,
    deuceEnabled: tournament.deuceEnabled,
    deuceMinDifference: 2,
    allowDraw: false,
  }

  // Hitung status setiap set dan kalkulasi pemenang keseluruhan menggunakan rule engine
  const validatedScores = data.scores.map((s) => {
    const val = engine.validateSetScore(s.setNumber, s.homeScore, s.awayScore, config)
    return {
      setNumber: s.setNumber,
      homeScore: s.homeScore,
      awayScore: s.awayScore,
      isCompleted: val.isSetComplete,
      winner: val.winner,
    }
  })

  const outcome = engine.calculateMatchOutcome(validatedScores, config)

  // Tentukan status pertandingan
  let finalStatus: MatchStatus = 'SCHEDULED'
  if (outcome.isMatchComplete || data.status === 'COMPLETED') {
    finalStatus = 'COMPLETED'
  } else if (
    data.status === 'IN_PROGRESS' ||
    validatedScores.some((s) => s.homeScore > 0 || s.awayScore > 0)
  ) {
    finalStatus = 'IN_PROGRESS'
  }

  // Tentukan ID tim pemenang dan pecundang
  let winnerTeamId: string | null = null
  let loserTeamId: string | null = null
  if (outcome.winner === 'HOME') {
    winnerTeamId = match.homeTeamId
    loserTeamId = match.awayTeamId
  } else if (outcome.winner === 'AWAY') {
    winnerTeamId = match.awayTeamId
    loserTeamId = match.homeTeamId
  }

  return await prisma.$transaction(
    async (tx) => {
      // 1. Simpan skor per set ke database
      // Hapus skor set lama yang tidak ada dalam payload (misal sebelumnya 3 set, sekarang dikurangi jadi 2 set)
      const incomingSetNumbers = data.scores.map((s) => s.setNumber)
      await tx.matchScore.deleteMany({
        where: {
          bracketMatchId: matchId,
          setNumber: { notIn: incomingSetNumbers },
        },
      })

      // Upsert setiap set
      for (const set of validatedScores) {
        await tx.matchScore.upsert({
          where: {
            bracketMatchId_setNumber: {
              bracketMatchId: matchId,
              setNumber: set.setNumber,
            },
          },
          create: {
            bracketMatchId: matchId,
            setNumber: set.setNumber,
            homeScore: set.homeScore,
            awayScore: set.awayScore,
            isCompleted: set.isCompleted,
          },
          update: {
            homeScore: set.homeScore,
            awayScore: set.awayScore,
            isCompleted: set.isCompleted,
          },
        })
      }

      // 2. Perbarui record pertandingan ini
      const updatedMatch = await tx.bracketMatch.update({
        where: { id: matchId },
        data: {
          homeSetsWon: outcome.homeSetsWon,
          awaySetsWon: outcome.awaySetsWon,
          status: finalStatus,
          winnerTeamId: finalStatus === 'COMPLETED' ? winnerTeamId : null,
          confirmedAt: finalStatus === 'COMPLETED' ? new Date() : null,
          confirmedById: finalStatus === 'COMPLETED' ? userId : null,
        },
      })

      // 3. AUTO-ADVANCE PEMENANG KE BABAK BERIKUTNYA
      if (finalStatus === 'COMPLETED' && winnerTeamId && match.nextMatchId) {
        const nextMatch = await tx.bracketMatch.findUnique({
          where: { id: match.nextMatchId },
        })

        if (nextMatch) {
          if (match.nextMatchPosition === 'HOME') {
            await tx.bracketMatch.update({
              where: { id: match.nextMatchId },
              data: { homeTeamId: winnerTeamId },
            })
          } else if (match.nextMatchPosition === 'AWAY') {
            await tx.bracketMatch.update({
              where: { id: match.nextMatchId },
              data: { awayTeamId: winnerTeamId },
            })
          }
        }
      }

      // 4. JIKA PERTANDINGAN ADALAH GRAND FINAL: CATAT JUARA 1 & RUNNER UP DI BRACKET
      if (finalStatus === 'COMPLETED' && winnerTeamId && !match.nextMatchId && !match.isThirdPlaceMatch) {
        await tx.bracket.update({
          where: { id: match.bracketId },
          data: {
            winnerTeamId,
            runnerUpTeamId: loserTeamId,
          },
        })
      }

      // 5. CATAT AUDIT LOG
      await tx.auditLog.create({
        data: {
          userId,
          action: match.scores.length > 0 ? 'SCORE_UPDATED' : 'SCORE_SUBMITTED',
          entityType: 'BracketMatch',
          entityId: matchId,
          oldValues: {
            homeSetsWon: match.homeSetsWon,
            awaySetsWon: match.awaySetsWon,
            status: match.status,
            winnerTeamId: match.winnerTeamId,
          },
          newValues: {
            homeSetsWon: outcome.homeSetsWon,
            awaySetsWon: outcome.awaySetsWon,
            status: finalStatus,
            winnerTeamId: finalStatus === 'COMPLETED' ? winnerTeamId : null,
            summary: outcome.summaryText,
          },
          notes: `Skor Match #${match.matchNumber} (${outcome.summaryText}) disimpan. Status: ${finalStatus}.`,
        },
      })

      return updatedMatch
    },
    {
      maxWait: 10000,
      timeout: 25000,
    }
  )
}

/**
 * Mereset skor pertandingan kembali ke 0-0 dan status SCHEDULED.
 * Juga membersihkan tim pemenang yang sempat diproyeksikan ke babak berikutnya jika babak berikutnya belum dimainkan.
 */
export async function resetMatchScore(matchId: string, userId: string) {
  const match = await prisma.bracketMatch.findUnique({
    where: { id: matchId },
    include: {
      bracket: true,
      scores: true,
    },
  })

  if (!match) {
    throw new Error('Pertandingan tidak ditemukan.')
  }

  // Jika pertandingan memiliki nextMatchId, pastikan next match belum selesai / berjalan
  if (match.nextMatchId) {
    const nextMatch = await prisma.bracketMatch.findUnique({
      where: { id: match.nextMatchId },
    })

    if (nextMatch && (nextMatch.status === 'COMPLETED' || nextMatch.status === 'IN_PROGRESS')) {
      throw new Error(
        'Tidak dapat mereset skor pertandingan ini karena pertandingan babak berikutnya sudah mulai atau selesai dimainkan.'
      )
    }
  }

  return await prisma.$transaction(async (tx) => {
    // 1. Hapus seluruh skor set
    await tx.matchScore.deleteMany({
      where: { bracketMatchId: matchId },
    })

    // 2. Kosongkan slot di babak berikutnya jika sempat diisi pemenang pertandingan ini
    if (match.nextMatchId && match.winnerTeamId) {
      if (match.nextMatchPosition === 'HOME') {
        await tx.bracketMatch.update({
          where: { id: match.nextMatchId },
          data: { homeTeamId: null },
        })
      } else if (match.nextMatchPosition === 'AWAY') {
        await tx.bracketMatch.update({
          where: { id: match.nextMatchId },
          data: { awayTeamId: null },
        })
      }
    }

    // 3. Jika Grand Final, bersihkan juara di bracket
    if (!match.nextMatchId && !match.isThirdPlaceMatch) {
      await tx.bracket.update({
        where: { id: match.bracketId },
        data: {
          winnerTeamId: null,
          runnerUpTeamId: null,
        },
      })
    }

    // 4. Kembalikan status match ke SCHEDULED dan skor 0-0
    const updated = await tx.bracketMatch.update({
      where: { id: matchId },
      data: {
        homeSetsWon: 0,
        awaySetsWon: 0,
        winnerTeamId: null,
        status: 'SCHEDULED',
        confirmedAt: null,
        confirmedById: null,
      },
    })

    // 5. Catat Audit Log
    await tx.auditLog.create({
      data: {
        userId,
        action: 'UPDATE',
        entityType: 'BracketMatch',
        entityId: matchId,
        notes: `Skor Match #${match.matchNumber} telah direset kembali ke status awal.`,
      },
    })

    return updated
  })
}
