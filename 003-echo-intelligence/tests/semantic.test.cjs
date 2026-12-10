const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({});for(const file of ['intelligence.js','semantic.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file),'utf8'),ctx);
const sim=(s,h=[])=>ctx.validateEcho(ctx.simulateIntelligence(s,h));
for(const [q,shape] of [['DNA','helix'],['Galáxia','galaxy'],['Cristal','crystal'],['Saturno','saturn'],['Oceano','ocean'],['Fogo','fire'],['Volte ao normal','sphere']])assert.equal(sim(q).visual.shape,shape);
const h=[sim('DNA')];assert.equal(sim('Fique calmo',h).visual.shape,'helix');assert.equal(sim('Mais energia',h).visual.energy,.9);assert.equal(sim('texto desconhecido').intent,'unknown');
for(const patch of [{shape:'script'},{color:'red'},{energy:2},{rotation:'1'},{energy:NaN}])assert.throws(()=>ctx.validateEcho({...h[0],visual:{...h[0].visual,...patch}}));
assert.throws(()=>ctx.validateEcho({...h[0],reply:''}));assert.throws(()=>ctx.validateEcho({...h[0],intent:'invalid'}));
console.log('17 testes de contrato e contexto passaram.');
