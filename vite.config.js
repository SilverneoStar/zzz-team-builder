import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// music/people.json: the names songs go by, so the other game's Tea Room and the
// café's Music Room can find songs by character too (src/lib/songPeople.js).
const musicPeople = {
  name: 'music-people',
  async generateBundle() {
    const { PEOPLE } = await import('./src/lib/songAgents.js');
    this.emitFile({ type: 'asset', fileName: 'music/people.json', source: JSON.stringify(PEOPLE) });
  },
};

// Build settings for the site (deployed to GitHub Pages by .github/workflows/deploy.yml).
export default defineConfig({
  plugins: [react(), musicPeople],
  build: {
    // Modern browsers only: smaller output without old-browser workarounds.
    target: 'es2020',
    rollupOptions: {
      output: {
        // React rarely changes, so it gets its own file that browsers can keep
        // cached between site updates.
        manualChunks: { react: ['react', 'react-dom'] },
      },
    },
  },
});
