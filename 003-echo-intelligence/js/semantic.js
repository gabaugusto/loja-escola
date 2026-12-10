/* Contrato entre inteligência e interface. Nenhum código vindo do modelo é executado. */
const ECHO_SHAPES=['sphere','saturn','ocean','fire','galaxy','crystal','helix'];
const ECHO_INTENTS=['explain','create','greet','guide','unknown'];
const DEFAULT_VISUAL={shape:'sphere',color:'#60D8F8',energy:.35,rotation:.35};
function validateEcho(raw){
  if(!raw||typeof raw.reply!=='string'||!raw.reply.trim()||raw.reply.length>1000||!ECHO_INTENTS.includes(raw.intent))throw Error('Resposta ou intenção inválida.');
  const v=raw.visual;
  if(!v||!ECHO_SHAPES.includes(v.shape)||typeof v.color!=='string'||!/^#[0-9a-f]{6}$/i.test(v.color)||![v.energy,v.rotation].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1))throw Error('Parâmetros visuais inválidos.');
  return {reply:raw.reply.trim(),intent:raw.intent,visual:{shape:v.shape,color:v.color,energy:v.energy,rotation:v.rotation}};
}
// Simulador determinístico: não é um LLM, nem responde livremente.
function simulateIntelligence(text,history=[]){
  const s=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const make=(reply,shape,color,energy,rotation,intent='explain')=>({reply,intent,visual:{shape,color,energy,rotation}});
  if(/\b(normal|original|reinicie)\b/.test(s))return make('Restaurando minha forma original.','sphere','#60D8F8',.25,.25,'create');
  if(/\b(galaxia|universo|estrelas|cosmos)\b/.test(s))return make('Galáxias reúnem estrelas, gás, poeira e matéria escura. Minhas partículas agora desenham braços espirais.','galaxy','#A78BFA',.65,.55);
  if(/\b(dna|genetica|helice)\b/.test(s))return make('O DNA armazena informação genética. Sua dupla hélice pode ser representada por duas cadeias interligadas.','helix','#65F3B1',.45,.4);
  if(/\b(cristal|cristais|geometria)\b/.test(s))return make('Cristais apresentam arranjos ordenados de seus constituintes. Vou representar uma forma geométrica inspirada nessa ordem.','crystal','#D5E7FF',.35,.3);
  if(/\b(calma|calmo|relaxe|tranquilo)\b/.test(s)){const v=history.at(-1)?.visual||DEFAULT_VISUAL;return make('Reduzindo energia e movimento.',v.shape,'#75B9DA',.08,.08,'create');}
  if(/\b(energia|rapido|acelere)\b/.test(s)){const v=history.at(-1)?.visual||DEFAULT_VISUAL;return make('Aumentando a energia e a rotação da forma atual.',v.shape,'#FFB45E',.9,.85,'create');}
  const base=interpretCommand(text),colors={saturn:'#FCC275',ocean:'#2DAAFF',fire:'#FF643A',sphere:'#60D8F8'};
  const known=!!base.theme||!base.reply.includes('não conheço');
  if(!known)return make('No modo demonstração, consigo interpretar apenas exemplos programados. Experimente galáxia, DNA, cristal, Saturno, oceano ou fogo. Para perguntas abertas, selecione o modelo local.','sphere','#60D8F8',.25,.2,'unknown');
  const shape=base.theme||history.at(-1)?.visual.shape||'sphere';
  return make(base.reply,shape,colors[shape]||history.at(-1)?.visual.color||'#60D8F8',.45,.4,'guide');
}
async function requestIntelligence(text,history,mode,signal){
  if(mode==='demo')return validateEcho(simulateIntelligence(text,history));
  const response=await fetch('/api/echo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,history:history.slice(-4)}),signal});
  if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||'Backend indisponível (HTTP '+response.status+').');}
  return validateEcho(await response.json());
}
