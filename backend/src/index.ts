const rawPort=process.env.PORT ?? '3001';
const lan=process.env.SHI_LAN ?? '0';
const dbPath=process.env.SHI_DB;
if(!/^\d+$/.test(rawPort) || Number(rawPort)<1 || Number(rawPort)>65535) {console.error('PORT must be an integer between 1 and 65535.');process.exit(1);}
if(lan!=='0' && lan!=='1') {console.error('SHI_LAN must be 0 or 1.');process.exit(1);}
if(dbPath!==undefined && (!dbPath.trim() || dbPath.includes('\0'))) {console.error('SHI_DB must be a non-empty database file path.');process.exit(1);}
try {
  const {default:app}=await import('./app.js');
  app.listen(Number(rawPort),lan==='1'?'0.0.0.0':'127.0.0.1',()=>console.log(`SHI API listening on port ${rawPort}`)).on('error',()=>{console.error('Unable to start the server.');process.exitCode=1;});
} catch {console.error('Unable to start the application.');process.exitCode=1;}
