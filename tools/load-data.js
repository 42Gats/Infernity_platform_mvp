// Charge les fichiers de données de la plateforme (source unique) dans Node.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadData() {
  const sandbox = { console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  const dir = path.join(__dirname, '..', 'js', 'data');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
    vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), sandbox, { filename: f });
  }
  return sandbox;
}

module.exports = { loadData };
