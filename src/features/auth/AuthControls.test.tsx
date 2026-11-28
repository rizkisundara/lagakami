import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { AuthField, AuthForm, AuthSubmit } from './AuthControls'

test('auth renders POST and keeps credentials and submit disabled until hydration', () => {
  const html = renderToStaticMarkup(
    <AuthForm pending={false} onSubmit={() => {}}>
      <AuthField id="password" name="password" label="Kata sandi" type="password" />
      <AuthSubmit label="Masuk" pendingLabel="Sedang masuk" pending={false} />
    </AuthForm>,
  )

  assert.match(html, /<form\b[^>]*\bmethod="post"/)
  assert.match(html, /<fieldset disabled=""[^>]*>[\s\S]*?name="password"[\s\S]*?type="submit"[\s\S]*?<\/fieldset>/)
  assert.match(html, /<noscript>/)
  assert.doesNotMatch(html, /formmethod=|formaction=/i)
})
