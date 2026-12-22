// הגדרת הטיפוסים של משתני הסביבה בצד הלקוח, כמו כתובת השרת
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}