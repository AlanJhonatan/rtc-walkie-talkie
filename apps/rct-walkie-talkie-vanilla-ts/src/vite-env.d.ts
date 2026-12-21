/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly IP_LAN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
