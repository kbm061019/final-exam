const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const getEnvVar = (name) => {
  const match = envContent.match(new RegExp(`${name}=(.*)`));
  return match ? match[1].trim() : null;
};

const supabaseUrl = getEnvVar('NEXT_PUBLIC_SUPABASE_URL');
const supabaseKey = getEnvVar('NEXT_PUBLIC_SUPABASE_ANON_KEY');

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkCount() {
  try {
    const { count, error } = await supabase
      .from('test')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error(error);
      return;
    }

    console.log(`총 레코드 수: ${count}개`);
  } catch (err) {
    console.error(err);
  }
}

checkCount();
