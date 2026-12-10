const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/intelligence.js'),'utf8'),ctx);
const test=(command,theme,match)=>{const r=ctx.interpretCommand(command);assert.equal(r.theme,theme);assert.match(r.reply,match);};
test('MOSTRE SATURNO!', 'saturn', /anéis/);test('Água','ocean',/ondas/);test('Fogo','fire',/fogo/);test('Volte ao normal','sphere',/original/);test('Olá!',null,/Echo/);test('Que horas são?',null,/\d{2}:\d{2}/);test('xyz',null,/não conheço/);test('maravilha',null,/não conheço/);test('Quem é você?',null,/regras/);console.log('9 testes de regras passaram.');
