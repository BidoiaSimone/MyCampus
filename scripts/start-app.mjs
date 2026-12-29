// Avvia l'app (Expo Go) collegata al database locale o a quello in cloud.
//
//   bun run start:local   -> Supabase locale (serve `bun run db:start` prima)
//   bun run start:cloud   -> progetto in cloud, con URL e chiave presi da .env.local
//
// Le variabili vengono messe nell'ambiente prima di lanciare Expo: Expo non sovrascrive
// variabili già presenti, quindi vincono su quelle di .env.local. Si parte sempre con -c
// (cache di Metro svuotata) perché le EXPO_PUBLIC_* vengono scritte dentro il bundle.
// Altri argomenti passano a Expo: `bun run start:local --tunnel`.
import { execFileSync, spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';

const [mode, ...expoArgs] = process.argv.slice(2);

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

// IP del computer nella rete Wi-Fi: 127.0.0.1 sul telefono sarebbe il telefono stesso.
function lanAddress() {
  for (const list of Object.values(networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

function localEnv() {
  let output;
  try {
    output = execFileSync('bunx', ['supabase', 'status', '-o', 'env'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    fail('Supabase locale non è in esecuzione: lancia prima `bun run db:start`.');
  }
  const values = Object.fromEntries(
    output
      .split('\n')
      .map((line) => line.match(/^([A-Z_]+)="?(.*?)"?$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2]]),
  );
  const key = values.PUBLISHABLE_KEY || values.ANON_KEY;
  if (!values.API_URL || !key) fail('`supabase status` non ha restituito API URL e chiave.');
  return {
    EXPO_PUBLIC_SUPABASE_URL: values.API_URL.replace(/127\.0\.0\.1|localhost/, lanAddress()),
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  };
}

function cloudEnv() {
  // Bun carica .env.local da solo prima di eseguire questo script.
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
  if (!url.includes('.supabase.co') || !key) {
    fail(
      'In .env.local servono URL e publishable key del progetto in cloud (vedi .env.example).',
    );
  }
  return { EXPO_PUBLIC_SUPABASE_URL: url, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key };
}

if (mode !== 'local' && mode !== 'cloud') fail('Uso: bun scripts/start-app.mjs local|cloud');

const env = mode === 'local' ? localEnv() : cloudEnv();
console.log(`\nDatabase ${mode === 'local' ? 'LOCALE' : 'CLOUD'}: ${env.EXPO_PUBLIC_SUPABASE_URL}\n`);

const expo = spawn('bunx', ['expo', 'start', '--go', '-c', ...expoArgs], {
  stdio: 'inherit',
  env: { ...process.env, ...env },
});
expo.on('exit', (code) => process.exit(code ?? 0));
