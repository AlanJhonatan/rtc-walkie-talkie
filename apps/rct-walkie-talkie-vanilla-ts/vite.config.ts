import { defineConfig } from 'vite';

export default defineConfig({
  envDir: '../../',
  envPrefix: ['VITE_', 'IP_LAN'],
  server: {
    https: {
      key: 'key.pem',
      cert: 'cert.pem'
    }
  }
});
