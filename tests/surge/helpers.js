/**
 * Helper to execute a Surge script in a sandboxed environment.
 * Mocks the $done global and returns what was passed to it.
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

function executeSurgeScript(scriptName) {
  const scriptPath = path.join(__dirname, '../../Surge', scriptName);
  const code = fs.readFileSync(scriptPath, 'utf8');

  let result = null;
  const sandbox = {
    $done: (response) => {
      result = response;
    },
    JSON: JSON,
  };

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  return result;
}

module.exports = { executeSurgeScript };
