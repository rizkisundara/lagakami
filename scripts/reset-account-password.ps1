$ErrorActionPreference = 'Stop'

$accountId = Read-Host 'User UID dari Supabase Authentication > Users'
$email = Read-Host 'Email akun yang akan direset'
if ($accountId -notmatch '^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$' -or -not $email.Contains('@')) {
    throw 'Masukkan User UID dan email dari baris akun yang sama.'
}

$password = Read-Host 'Kata sandi baru (minimal 12 karakter)' -AsSecureString
$confirmation = Read-Host 'Ulangi kata sandi baru' -AsSecureString
$passwordText = $null
$confirmationText = $null
$projectRoot = Split-Path -Parent $PSScriptRoot
$nodeScript = @'
import { createClient } from '@supabase/supabase-js';

try {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || new URL(url).protocol !== 'https:' || !key) {
    throw new Error('Missing HTTPS project URL or admin key');
  }

  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) input += chunk;
  const { id, email, password } = JSON.parse(input);
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const lookup = await supabase.auth.admin.getUserById(id);
  if (lookup.error || lookup.data.user?.email?.toLowerCase() !== email.toLowerCase()) {
    console.error('Akun tidak dapat dikonfirmasi. Periksa User UID, email, dan konfigurasi proyek.');
    process.exitCode = 1;
  } else {
    const result = await supabase.auth.admin.updateUserById(id, { password });
    if (result.error) {
      console.error('Supabase menolak reset. Periksa kebijakan kata sandi dan akses admin proyek.');
      process.exitCode = 1;
    } else {
      console.log('Kata sandi diperbarui. Silakan masuk ke LAGAKAMI dengan kata sandi baru.');
    }
  }
} catch {
  console.error('Reset gagal. Periksa file .env, dependensi proyek, dan koneksi Supabase.');
  process.exitCode = 1;
}
'@

Push-Location -LiteralPath $projectRoot
$previousEncoding = $OutputEncoding
try {
    $passwordText = [System.Net.NetworkCredential]::new('', $password).Password
    $confirmationText = [System.Net.NetworkCredential]::new('', $confirmation).Password
    if ($passwordText.Length -lt 12 -or $passwordText -cne $confirmationText) {
        throw 'Gunakan minimal 12 karakter dan pastikan kedua masukan sama.'
    }

    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    @{ id = $accountId.Trim(); email = $email.Trim(); password = $passwordText } |
        ConvertTo-Json -Compress |
        node --env-file=.env --input-type=module -e $nodeScript
    if ($LASTEXITCODE -ne 0) { throw 'Kata sandi belum diperbarui.' }
} finally {
    $OutputEncoding = $previousEncoding
    $passwordText = $null
    $confirmationText = $null
    $password.Dispose()
    $confirmation.Dispose()
    Pop-Location
}
