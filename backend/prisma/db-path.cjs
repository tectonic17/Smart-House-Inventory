const path = require('node:path');
function databasePath() { const value=process.env.SHI_DB; if(value!==undefined && (!value.trim() || value.includes('\0'))) throw new Error('SHI_DB must be a non-empty database file path.'); return value===undefined ? path.join(__dirname, 'shi.db') : path.resolve(value); }
module.exports = {databasePath};
