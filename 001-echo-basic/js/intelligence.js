// Nesta versão, a "inteligência" é um conjunto de regras, não um LLM.
// Alunos: criem novas regras, sempre retornando um objeto com reply e theme.
function interpretCommand(text) {
  const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').trim();
  const words=normalized.split(/\s+/);
  const has=(...options)=>options.some(word=>words.includes(word));
  if(has('normal','reinicie','esfera','original'))return {reply:'Restaurando minha forma original.',theme:'sphere'};
  if(has('saturno'))return {reply:'Saturno é conhecido por seu sistema de anéis, composto principalmente de gelo e rocha. Reorganizando minhas partículas.',theme:'saturn'};
  if(has('oceano','mar','agua'))return {reply:'Imagine as ondas do oceano. Vou transformar minha geometria em uma superfície ondulante.',theme:'ocean'};
  if(has('fogo','chama','calor'))return {reply:'Ativando uma representação de fogo, com cores quentes e movimento irregular.',theme:'fire'};
  if(has('horas','hora','horario'))return {reply:`Agora são ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}.`,theme:null};
  if(has('ola','oi','eai')||normalized.includes('bom dia')||normalized.includes('boa tarde')||normalized.includes('boa noite'))return {reply:'Olá! Eu sou Echo, uma interface experimental. Peça para eu mostrar Saturno, o oceano ou o fogo.',theme:null};
  if(has('nome','quem','echo','ajuda'))return {reply:'Sou Echo. Nesta versão, interpreto comandos usando regras programadas em JavaScript. Ainda não consigo responder a perguntas abertas.',theme:null};
  return {reply:'Ainda não conheço esse comando. Tente dizer: mostre Saturno, mostre o oceano, mostre fogo ou que horas são.',theme:null};
}
