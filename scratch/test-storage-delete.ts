import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

async function main() {
  const path = `tournaments/test-delete-${Date.now()}.png`
  // 1x1 transparent PNG buffer
  const buffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  )

  const { error: upErr } = await supabase.storage
    .from('tournament-assets')
    .upload(path, buffer, { contentType: 'image/png' })

  if (upErr) {
    console.error('Upload failed:', upErr)
    return
  }
  console.log('Upload success:', path)

  const { data: delData, error: delErr } = await supabase.storage
    .from('tournament-assets')
    .remove([path])

  if (delErr) {
    console.error('Delete failed:', delErr)
    return
  }
  console.log('Delete succeeded:', delData)
}

main()
