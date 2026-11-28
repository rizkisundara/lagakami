import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import type { PrismaClient } from '@prisma/client'
import type { PublicTournamentRegistrationValues } from '@/validators/public-registration.schema'

const databaseUrl = process.env.PHASE01_TEST_DATABASE_URL
const integration = { skip: !databaseUrl && 'Set PHASE01_TEST_DATABASE_URL to a dedicated local fixture database.' }
let db: PrismaClient
let register: typeof import('./tournament-team.service').registerTeamPublicly
let organizerId: string

before(async () => {
  if (!databaseUrl) return
  const url = new URL(databaseUrl)
  assert.equal(url.protocol, 'postgresql:')
  assert.equal(url.hostname, '127.0.0.1')
  assert.equal(url.pathname, '/lagakami_phase01_test')
  assert(!url.search && !url.hash, 'Use the dedicated default schema in the fixture database.')
  process.env.DATABASE_URL = databaseUrl
  process.env.DIRECT_URL = databaseUrl
  db = (await import('@/lib/prisma')).prisma
  register = (await import('./tournament-team.service')).registerTeamPublicly
  const id = randomUUID()
  organizerId = (await db.user.create({
    data: { supabaseAuthId: id, email: id + '@example.invalid', fullName: 'Panitia sintetis', role: 'ADMIN' },
  })).id
})

after(async () => {
  await db?.$disconnect()
})

async function event(registrationFee = 0) {
  return db.tournament.create({
    data: {
      slug: 'phase01-' + randomUUID(), name: 'Turnamen sintetis', createdById: organizerId,
      isPublished: true, isRegistrationOpen: true, registrationFee,
    },
  })
}

function entry(tournamentSlug: string, name: string, picName = 'PIC uji'): PublicTournamentRegistrationValues {
  return { tournamentSlug, name, picName, picWhatsapp: '081200000000', region: 'Wilayah uji' }
}

test('duplicate leaves all existing team and registration columns intact', integration, async () => {
  const tournament = await event()
  const original = await register(entry(tournament.slug, 'Tim duplikat', 'PIC awal'))
  const snapshot = await db.team.findUniqueOrThrow({ where: { id: original.team.id } })
  const enrollment = await db.tournamentTeam.findUniqueOrThrow({ where: { id: original.tournamentTeam.id } })
  await assert.rejects(register({
    ...entry(tournament.slug, '  TIM DUPLIKAT ', 'PIC pengganti'),
    region: 'Wilayah lain', captainName: 'Kapten lain', groupName: 'Grup lain',
    logoUrl: 'https://example.invalid/logo.png', picWhatsapp: '081300000000',
  }), /sudah terdaftar/)
  assert.deepEqual(await db.team.findUnique({ where: { id: snapshot.id } }), snapshot)
  assert.deepEqual(await db.tournamentTeam.findUnique({ where: { id: enrollment.id } }), enrollment)
  assert.equal(enrollment.paymentStatus, 'PAID')
})

test('database failure during registration rolls back both an insert and an existing profile update', integration, async () => {
  const tournament = await event(75000)
  const name = 'Tim rollback ' + randomUUID()
  const newName = name + ' baru'
  const previous = await db.team.create({ data: { name, createdById: organizerId, picName: 'PIC lama' } })

  await db.$executeRaw`ALTER TABLE "tournament_teams" ADD CONSTRAINT "phase01_fixture_check" CHECK ("pic_name" IS DISTINCT FROM 'Fixture ditolak database')`
  try {
    for (const teamName of [name, newName]) {
      await assert.rejects(register(entry(tournament.slug, teamName, 'Fixture ditolak database')), /phase01_fixture_check/)
    }
    assert.deepEqual(await db.team.findUnique({ where: { id: previous.id } }), previous)
    assert.equal(await db.team.count({ where: { name: newName, createdById: organizerId } }), 0)
    assert.equal(await db.tournamentTeam.count({ where: { tournamentId: tournament.id } }), 0)
  } finally {
    await db.$executeRaw`ALTER TABLE "tournament_teams" DROP CONSTRAINT "phase01_fixture_check"`
  }
})

for (const useExistingTeam of [false, true]) {
  test('concurrent registration has one winner with ' + (useExistingTeam ? 'an existing team' : 'a new team'), integration, async () => {
    const tournament = await event(75000)
    const name = 'Tim konkuren ' + randomUUID()
    if (useExistingTeam) await db.team.create({ data: { name, createdById: organizerId, picName: 'PIC awal' } })

    const results = await Promise.allSettled(Array.from({ length: 8 }, (_, index) =>
      register(entry(tournament.slug, index % 2 ? name.toUpperCase() : name, 'PIC fixture ' + index)),
    ))
    const winners = results.filter((result) => result.status === 'fulfilled')
    assert.equal(winners.length, 1)
    for (const result of results) {
      if (result.status === 'rejected') assert.match(String(result.reason), /sudah terdaftar/)
    }
    const winner = winners[0].value
    const [profile] = await db.team.findMany({ where: { name: { equals: name, mode: 'insensitive' }, createdById: organizerId } })
    assert.equal(await db.team.count({ where: { name: { equals: name, mode: 'insensitive' }, createdById: organizerId } }), 1)
    assert.equal(profile.picName, winner.tournamentTeam.picName)
    assert.equal(await db.tournamentTeam.count({ where: { tournamentId: tournament.id } }), 1)
    assert.equal(winner.tournamentTeam.paymentStatus, 'UNPAID')
    await assert.rejects(db.tournamentTeam.create({
      data: { teamId: profile.id, tournamentId: tournament.id },
    }), { code: 'P2002' })
  })
}

test('team name lookup treats percent and underscore as literal name characters', integration, async () => {
  const tournament = await event()
  const first = await register(entry(tournament.slug, 'Tim 100X A'))
  const literal = await register(entry(tournament.slug, 'Tim 100% _'))
  assert.notEqual(first.team.id, literal.team.id)
  await assert.rejects(register(entry(tournament.slug, 'tim 100% _')), /sudah terdaftar/)
})
