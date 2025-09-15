/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_ALPHA_KEY: string
  }
  
  interface ImportMeta {
    readonly env: ImportMetaEnv
  }