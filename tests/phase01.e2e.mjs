import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHmac, randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { once } from 'node:events'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { PrismaClient } from '@prisma/client'

const origin = 'http://127.0.0.1:3111'
const providerOrigin = 'http://127.0.0.1:3112'
const syntheticPassword = 'Phase01Fixture-password'
const loginEmail = 'phase01-login@example.invalid'
const signupEmail = 'phase01-signup@example.invalid'

const user = {
  id: randomUUID(), email: loginEmail, aud: 'authenticated', role: 'authenticated',
  app_metadata: { provider: 'email' }, user_metadata: { full_name: 'Panitia sintetis' },
  created_at: new Date().toISOString(),
}

function session() {
  const exp = Math.floor(Date.now() / 1000) + 1800
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const payload = encode({ alg: 'HS256', typ: 'JWT' }) + '.' +
    encode({ sub: user.id, email: user.email, exp, aud: 'authenticated', role: 'authenticated' })
  const signature = createHmac('sha256', 'phase01-fixture-only').update(payload).digest('base64url')
  return {
    access_token: payload + '.' + signature, refresh_token: 'phase01-synthetic-refresh',
    expires_in: 1800, expires_at: exp, token_type: 'bearer', user,
  }
}

function provider() {
  const calls = []
  const server = createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || '*')
    res.setHeader('Content-Type', 'application/json')
    const send = (status, data) => res.writeHead(status).end(JSON.stringify(data))
    if (req.method === 'OPTIONS') return res.writeHead(204).end()
    const { pathname } = new URL(req.url, providerOrigin)

    if (pathname === '/auth/v1/user' && req.headers.authorization?.startsWith('Bearer ey')) return send(200, user)
    if (req.method !== 'POST') return send(401, { code: 'bad_jwt' })
    let body = ''
    for await (const chunk of req) body += chunk
    const values = JSON.parse(body)
    calls.push({ pathname, method: req.method })
    if (pathname === '/auth/v1/token' && values.email === loginEmail && values.password === syntheticPassword) {
      return send(200, session())
    }
    if (pathname === '/auth/v1/signup' && values.email === signupEmail && values.password === syntheticPassword) {
      return send(200, { ...user, id: randomUUID(), email: signupEmail, user_metadata: values.data })
    }

    // An unexpected provider message must never render in app UI.
    return send(400, { code: 'invalid_credentials', msg: 'fixture provider diagnostic ' + syntheticPassword })
  })
  return { server, calls }
}

const dbUrl = process.env.PHASE01_TEST_DATABASE_URL
test('phase 01 production-build browser regression', {
  skip: !dbUrl && 'Set PHASE01_TEST_DATABASE_URL and build with the loopback provider.',
  timeout: 120_000,
}, async (t) => {
  const url = new URL(dbUrl)
  assert.equal(url.protocol, 'postgresql:')
  assert.equal(url.hostname, '127.0.0.1')
  assert.equal(url.pathname, '/lagakami_phase01_test')
  assert(!url.search && !url.hash)
  const db = new PrismaClient({ datasources: { db: { url: dbUrl } } })
  const { chromium } = await import(process.env.PHASE01_PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PHASE01_PLAYWRIGHT_MODULE).href
    : 'playwright')
  const { server, calls } = provider()
  server.listen(3112, '127.0.0.1')
  await once(server, 'listening')
  const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3111', '-H', '127.0.0.1'], {
    env: {
      ...process.env, DATABASE_URL: dbUrl, DIRECT_URL: dbUrl,
      NEXT_PUBLIC_SUPABASE_URL: providerOrigin, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'phase01-fixture-public-key',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'phase01-fixture-public-key',
      SUPABASE_SERVICE_ROLE_KEY: 'phase01-fixture-not-a-service-credential',
    },
    stdio: 'ignore',
    windowsHide: true,
  })

  let browser
  try {
    for (let i = 0; i < 40; i++) {
      try {
        if ((await fetch(origin + '/login')).ok) break
      } catch {}
      assert(i < 39 && app.exitCode === null, 'Local release build did not start.')
      await delay(250)
    }
    browser = await chromium.launch({ executablePath: process.env.PHASE01_CHROMIUM_EXECUTABLE })
    const requestSafety = []
    const createContext = async (options = {}) => {
      const context = await browser.newContext(options)
      await context.route('**/*', (route) => {
        const requested = new URL(route.request().url())
        if (![origin, providerOrigin].includes(requested.origin)) return route.abort()
        if (requested.search.includes(syntheticPassword)) {
          requestSafety.push('credential present in query')
          return route.abort()
        }
        return route.continue()
      })
      return context
    }

    await t.test('no JavaScript and failed scripts keep both credential forms inactive', async () => {
      for (const javaScriptEnabled of [false, true]) {
        const context = await createContext({ javaScriptEnabled })
        try {
          if (javaScriptEnabled) {
            await context.route('**/_next/**/*.js*', (route) => route.abort())
          }
          const page = await context.newPage()
          for (const path of ['/login', '/register']) {
            const initialCalls = calls.length
            await page.goto(origin + path)
            const form = page.locator('form')
            assert.equal(await form.getAttribute('method'), 'post')
            assert(await form.locator('input[type=password]').first().isDisabled())
            assert(await form.locator('button[type=submit]').isDisabled())
            assert.equal(await form.evaluate((node) => [...new FormData(node).keys()].length), 0)
            if (!javaScriptEnabled) {
              const noScriptMessage = page.locator('noscript')
              assert.equal(await noScriptMessage.count(), 1)
              assert.match(await noScriptMessage.innerText(), /Aktifkan JavaScript/, await page.locator('body').innerText())
            }
            assert.equal(calls.length, initialCalls)
          }
        } finally {
          await context.close()
        }
      }
    })

    await t.test('old auth query fields are dropped and redirect is private', async () => {
      const response = await fetch(origin + '/login?email=&password=&fullName=&confirmPassword=', { redirect: 'manual' })
      assert.equal(response.status, 307)
      assert.equal(new URL(response.headers.get('location'), origin).search, '')
      assert.equal(response.headers.get('cache-control'), 'no-store')
      assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
    })

    await t.test('upload API rejects cross-site and unauthenticated changes', async () => {
      const crossSite = await fetch(origin + '/api/upload', { method: 'POST', headers: { Origin: 'https://attacker.invalid' } })
      assert.equal(crossSite.status, 403)
      const anonymous = await fetch(origin + '/api/upload', { method: 'POST', headers: { Origin: origin } })
      assert.equal(anonymous.status, 401)
    })

    await t.test('hydrated login uses provider POST and a clean authenticated redirect', async () => {
      const context = await createContext()
      try {
        const page = await context.newPage()
        await page.goto(origin + '/login')
        await page.locator('#email').fill(loginEmail)
        await page.locator('#password').fill(syntheticPassword)
        await page.locator('#password').press('Enter')
        await page.waitForURL(origin + '/admin/dashboard')
        await page.getByRole('heading', { name: /panitia sintetis/i }).waitFor()
        assert(calls.some((call) => call.pathname === '/auth/v1/token' && call.method === 'POST'))
        assert.equal(new URL(page.url()).search, '')
      } finally {
        await context.close()
      }
    })

    await t.test('hydrated signup handles provider error and confirmation without echoing the secret', async () => {
      const context = await createContext()
      try {
        const page = await context.newPage()
        await page.goto(origin + '/register')
        await page.locator('#fullName').fill('Panitia sintetis')
        await page.locator('#email').fill('phase01-rejected@example.invalid')
        await page.locator('#password').fill(syntheticPassword)
        await page.locator('#confirmPassword').fill(syntheticPassword)
        await page.getByRole('button', { name: 'Buat akun' }).click()
        const error = page.locator('form').getByRole('alert')
        await error.waitFor()
        assert.equal(await error.innerText(), 'Pendaftaran gagal. Silakan coba lagi.')
        await page.locator('#email').fill(signupEmail)
        await page.getByRole('button', { name: 'Buat akun' }).click()
        await page.getByText('Pendaftaran berhasil').waitFor()
        assert.equal(new URL(page.url()).search, '')
        assert.equal(calls.filter((call) => call.pathname === '/auth/v1/signup' && call.method === 'POST').length, 2)
      } finally {
        await context.close()
      }
    })

    await t.test('public registration UI rejects a duplicate without changing the committed team', async () => {
      const event = await db.tournament.create({
        data: { slug: 'phase01-e2e-' + randomUUID(), name: 'Turnamen sintetis', isPublished: true, isRegistrationOpen: true },
      })
      const context = await createContext()
      try {
        const page = await context.newPage()
        await page.goto(origin + '/turnamen/' + event.slug + '/daftar')
        const teamName = 'Tim E2E ' + randomUUID()
        const fill = async (picName) => {
          await page.locator('#reg-name').fill(teamName)
          await page.locator('#reg-region').fill('Wilayah sintetis')
          await page.locator('#reg-picName').fill(picName)
          await page.locator('#reg-picWhatsapp').fill('081200000000')
          await page.getByRole('button', { name: 'Kirim pendaftaran' }).click()
        }
        await fill('Kontak pertama')
        await page.getByText('Tim berhasil didaftarkan').waitFor()
        const original = await db.team.findFirstOrThrow({ where: { name: teamName } })
        await page.getByRole('button', { name: 'Daftarkan tim lain' }).click()
        await fill('Kontak kedua')
        await page.getByText(/sudah terdaftar pada turnamen ini/).waitFor()
        assert.deepEqual(await db.team.findUnique({ where: { id: original.id } }), original)
        assert.equal(await db.tournamentTeam.count({ where: { tournamentId: event.id } }), 1)
      } finally {
        await context.close()
      }
    })

    assert.deepEqual(requestSafety, [])
  } finally {
    if (browser) await browser.close()
    app.kill()
    server.close()
    await db.$disconnect()
  }
})
