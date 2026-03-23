/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_API_BASE: string;
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_GA_PROPERTY_ID: string;
  readonly VITE_NAME: string;
  readonly VITE_VERSION: string;
  readonly VITE_ENV: string;
  readonly VITE_DEV_MODE: string;
  readonly VITE_ADMIN_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
