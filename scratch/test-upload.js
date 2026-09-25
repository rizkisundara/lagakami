const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://wcifprwehyxcvyhucwal.supabase.co',
  'sb_publishable_s2_NDIYKzoBiHVlHrUQpBw_vg_yC_8A'
);

async function test() {
  const buffer = Buffer.from('fake-image-content-for-test');
  const filename = `test/test-${Date.now()}.txt`;

  const { data, error } = await supabase.storage
    .from('tournament-assets')
    .upload(filename, buffer, {
      contentType: 'text/plain',
      upsert: true,
    });

  if (error) {
    console.error('Upload error:', error);
    return;
  }

  console.log('Upload success:', data);
  const { data: publicUrlData } = supabase.storage
    .from('tournament-assets')
    .getPublicUrl(filename);

  console.log('Public URL:', publicUrlData.publicUrl);
}

test();
