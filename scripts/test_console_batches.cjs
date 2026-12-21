'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const data = JSON.parse(fs.readFileSync('data/console-batches.json','utf8'));
const context = {window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync('assets/js/console-batches.js','utf8'),context);
const app = {};
context.window.SKYRIM_RENDER_BATCHES(data,app);
const files = data.groups.flatMap(group => group.files);
assert.equal(files.length,14);
for (const batch of files) {
  assert.ok(app.innerHTML.includes('href="./downloads/console-batches/' + batch.name + '"'),batch.name);
  assert.ok(app.innerHTML.includes('data-copy="bat ' + batch.name.slice(0,-4) + '"'),batch.name);
  assert.equal(fs.readFileSync('downloads/console-batches/' + batch.name,'utf8'),batch.commands.join('\n')+'\n');
}
assert.ok(app.innerHTML.includes('skyrim_console_batches.zip'));
assert.ok(app.innerHTML.includes('README_RU.txt'));
assert.ok(app.innerHTML.includes('SkyrimSE.exe'));
assert.ok(app.innerHTML.includes('14 ФАЙЛОВ'));
const page = fs.readFileSync('index.html','utf8'), router = fs.readFileSync('assets/js/app.js','utf8');
assert.ok(page.includes('data-nav="bats"'));
assert.ok(page.includes('assets/js/console-batches.js'));
assert.ok(router.includes("page === 'bats'"));
assert.ok(router.includes("loadJson('console-batches.json')"));
assert.ok(router.includes("['home', 'commands', 'bats', 'map'"));
console.log('BAT_UI_OK: 14 download links, copy commands, previews, archive and route integration');
