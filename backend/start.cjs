process.env.NODE_ENV = 'production';
import('./dist/index.js').catch(()=>{console.error('Unable to start the application.');process.exitCode=1;});
