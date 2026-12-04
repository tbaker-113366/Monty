import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // NEXT_PUBLIC_ lets the app read the public Supabase keys that the Vercel
  // integration adds. Server-only secrets (service role key) have no such prefix.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  // The Supabase client is most of the bundle (about 165 kB gzipped), which is fine for an app.
  build: { chunkSizeWarningLimit: 700 },
})
