import assert from 'node:assert/strict'
import test from 'node:test'
import { publicTournamentRegistrationSchema } from './public-registration.schema'

const valid = {
  tournamentSlug: 'turnamen-sintetis', name: 'Tim Voli', region: 'Kabupaten Uji',
  picName: 'Panitia Uji', picWhatsapp: '081234567890',
}

test('registration trims required labels and rejects whitespace-only values', () => {
  const parsed = publicTournamentRegistrationSchema.safeParse({ ...valid, name: '   ', region: '  ', picName: '  ' })
  assert.equal(parsed.success, false)
})

test('registration accepts Indonesian local and international WhatsApp numbers', () => {
  assert.equal(publicTournamentRegistrationSchema.safeParse(valid).success, true)
  assert.equal(publicTournamentRegistrationSchema.safeParse({ ...valid, picWhatsapp: '+62 812-3456-7890' }).success, true)
})

test('registration rejects punctuation without phone digits and invalid normalized numbers', () => {
  for (const picWhatsapp of ['+++++++++', '---()----', '1234567890', '08-12']) {
    assert.equal(publicTournamentRegistrationSchema.safeParse({ ...valid, picWhatsapp }).success, false)
  }
})
