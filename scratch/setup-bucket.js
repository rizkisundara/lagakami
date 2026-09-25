const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1. Buat bucket tournament-assets
  await prisma.$executeRawUnsafe(`
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'tournament-assets',
      'tournament-assets',
      true,
      5242880,
      ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
    )
    ON CONFLICT (id) DO UPDATE SET public = true;
  `);

  console.log('Bucket tournament-assets ensured.');

  // 2. Buat RLS policies agar public bisa select dan insert
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Access tournament-assets'
        ) THEN
          CREATE POLICY "Public Access tournament-assets"
          ON storage.objects FOR SELECT
          TO public
          USING (bucket_id = 'tournament-assets');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Insert tournament-assets'
        ) THEN
          CREATE POLICY "Public Insert tournament-assets"
          ON storage.objects FOR INSERT
          TO public
          WITH CHECK (bucket_id = 'tournament-assets');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Update tournament-assets'
        ) THEN
          CREATE POLICY "Public Update tournament-assets"
          ON storage.objects FOR UPDATE
          TO public
          USING (bucket_id = 'tournament-assets');
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public Delete tournament-assets'
        ) THEN
          CREATE POLICY "Public Delete tournament-assets"
          ON storage.objects FOR DELETE
          TO public
          USING (bucket_id = 'tournament-assets');
        END IF;
      END $$;
    `);
    console.log('RLS policies ensured.');
  } catch (err) {
    console.error('Policy error:', err.message);
  }

  const buckets = await prisma.$queryRawUnsafe('SELECT id, name, public FROM storage.buckets');
  console.log('Current buckets:', buckets);
}

main().catch(console.error).finally(() => prisma.$disconnect());
