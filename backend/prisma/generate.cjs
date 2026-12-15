const {spawnSync} = require('node:child_process');
const path = require('node:path');
// The JavaScript client generator does not execute the schema engine. Provide an
// existing cross-platform executable to avoid Prisma's engine download probe.
const cli = require.resolve('prisma/build/index.js');
const result = spawnSync(process.execPath,[cli,'generate','--schema',path.join(__dirname,'schema.prisma')],{stdio:'inherit',env:{...process.env,PRISMA_SCHEMA_ENGINE_BINARY:process.execPath}});
if(result.error) { console.error('Unable to start Prisma generator.'); process.exitCode=1; }
else process.exitCode=result.status ?? 1;
