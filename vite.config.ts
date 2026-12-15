import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const lan=process.env.SHI_LAN ?? '0';
const port=process.env.PORT ?? '3001';
if(lan!=='0' && lan!=='1') throw new Error('SHI_LAN must be 0 or 1.');
if(!/^\d+$/.test(port) || Number(port)<1 || Number(port)>65535) throw new Error('PORT must be an integer between 1 and 65535.');
export default defineConfig({plugins:[react()],root:'frontend',server:{host:lan==='1'?'0.0.0.0':'127.0.0.1',allowedHosts:lan==='1'?true:undefined,proxy:{'/api':`http://127.0.0.1:${port}`}},build:{outDir:'../dist',emptyOutDir:true}});
