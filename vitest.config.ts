import {defineConfig} from 'vitest/config';
export default defineConfig({test:{fileParallelism:false,environment:'node',coverage:{provider:'v8',include:['backend/src/**/*.ts','frontend/src/**/*.{ts,tsx}'],exclude:['**/types.ts']}}});
