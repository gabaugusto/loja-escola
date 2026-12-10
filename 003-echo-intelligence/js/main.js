// Controlador: une os eventos da interface, a lógica e o motor gráfico.
const $=id=>document.getElementById(id);
const sphere=new EchoSphere($('sphere'));
const audio=new EchoAudio();
let listeningMode='off',pendingAudio=false;
const bars=Array.from({length:24},()=>{const bar=document.createElement('i');$('spectrum').append(bar);return bar;});
function syncAudioUI(){
  $('audio-source').textContent=pendingAudio?'PERMISSÃO':audio.mode==='mic'?'MICROFONE':audio.mode==='demo'?'SIMULADO':state==='speaking'?'PULSO ESTÉTICO':'INATIVO';
  const busy=state==='thinking'||state==='speaking';
  $('audio-test').disabled=busy||listeningMode==='conversation'||listeningMode==='demo';
  $('audio-demo').disabled=busy||listeningMode==='conversation'||listeningMode==='test';
  $('audio-test').textContent=listeningMode==='test'?'Encerrar teste':'Testar microfone';
  $('audio-demo').textContent=listeningMode==='demo'?'Encerrar simulação':'Simular sinal';
}
let lastMeter=0;
function drawAudio(now){
  const values=audio.read(now);sphere.setAudio(values);
  if(now-lastMeter>70){lastMeter=now;for(const key of ['level','bass','mid','treble']){$(key).value=values[key];$(key+'-value').textContent=Math.round(values[key]*100)+'%';}
    bars.forEach((bar,i)=>bar.style.height=Math.max(3,values.bands[i]*100)+'%');syncAudioUI();
    if(state==='listening'&&listeningMode==='test'&&!pendingAudio&&audio.mode==='off'){cancel();setState('idle');notice('O microfone foi desconectado.');}
  }
  requestAnimationFrame(drawAudio);
}
$('gain').addEventListener('input',()=>{audio.gain=Number($('gain').value);$('gain-value').textContent=audio.gain.toFixed(1)+'×';});
async function enableAudio(id){
  pendingAudio=true;syncAudioUI();
  try{const enabled=await audio.start();return id===run&&enabled;}
  catch(error){if(id===run)notice('Análise de áudio indisponível: '+error.message);return false;}
  finally{if(id===run){pendingAudio=false;syncAudioUI();}}
}
async function lab(mode){
  if(listeningMode===mode){cancel();setState('idle');notice('Laboratório encerrado.');return;}
  cancel();const id=run;listeningMode=mode;setState('listening');
  if(mode==='demo'){audio.simulate();notice('Sinal sintético. Nenhum microfone está ativo.');syncAudioUI();return;}
  notice('Permita o microfone para testar o sinal.');
  if(await enableAudio(id)){notice('Microfone em análise local. Experimente sons graves e agudos.');}
  else if(id===run){cancel();setState('error');}
}
$('audio-test').addEventListener('click',()=>lab('test'));
$('audio-demo').addEventListener('click',()=>lab('demo'));
window.addEventListener('pagehide',()=>cancel());

let state='idle',theme='sphere',timer=null,watchdog=null,run=0,controller=null;
let history=[];
function renderHistory(){ $('history-count').textContent=history.length; $('history-view').replaceChildren(...history.map(turn=>{const p=document.createElement('p');p.textContent=turn.user+' → '+turn.reply;return p;})); }
$('model-mode').addEventListener('change',()=>{reset();$('model-info').textContent=$('model-mode').value==='local'?'Envia texto e até quatro turnos ao backend local. Requer Python e Ollama.':'Simulação determinística, sem IA externa.';});
const defaultNotice='O microfone é ativado apenas por você. Também é possível digitar.';
const notice=text=>{$('notice').textContent=text;};
function setState(next){
  state=next;document.body.dataset.state=next;sphere.setState(next);
  $('state-name').textContent=ECHO_STATES[next].label;$('state-description').textContent=ECHO_STATES[next].description;
  const busy=next==='thinking'||next==='speaking',listening=next==='listening';
  $('mic').disabled=(!EchoSpeech.recognitionSupported&&next!=='listening')||busy;
  $('mic-label').textContent=listening?'Cancelar escuta':'Iniciar conversa';
  $('model-mode').disabled=busy||listening;$('command').disabled=busy||listening;$('send').disabled=busy||listening;
  document.querySelectorAll('[data-command]').forEach(button=>button.disabled=busy||listening);syncAudioUI();
}
function setTheme(next){if(!next||!ECHO_THEMES[next])return;theme=next;sphere.setTheme(next);$('theme-name').textContent='GEOMETRIA / '+ECHO_THEMES[next].label;}
function cancel(){run++;controller?.abort();controller=null;clearTimeout(timer);clearTimeout(watchdog);EchoSpeech.stopListening();EchoSpeech.stopSpeaking();audio.stop();pendingAudio=false;listeningMode='off';}
function reset(){cancel();history=[];renderHistory();sphere.setVisual(null);$('json-view').textContent='{}';$('response-source').textContent='SEM RESPOSTA';setTheme('sphere');setState('idle');$('heard').textContent='Nenhum comando recebido.';$('answer').textContent='Olá. Estou esperando sua instrução.';$('command').value='';notice(EchoSpeech.recognitionSupported?defaultNotice:'Reconhecimento de voz indisponível. Use os comandos por texto.');}
function finish(id){if(id!==run)return;clearTimeout(watchdog);setState('idle');}
function processCommand(text){
  text=text.trim();if(!text)return;
  cancel();const id=run;$('heard').textContent=text;notice(defaultNotice);setState('thinking');
  // Pequena pausa didática para tornar o estado de processamento visível.
  timer=setTimeout(async()=>{
    if(id!==run)return;
    const mode=$('model-mode').value;controller=new AbortController();
    watchdog=setTimeout(()=>{if(id===run){cancel();setState('error');notice('Tempo limite do modelo. Tente novamente ou selecione demonstração.');}},65000);
    let result;
    try{result=await requestIntelligence(text,history,mode,controller.signal);}
    catch(error){if(id===run){clearTimeout(watchdog);controller=null;setState('error');notice('Falha de interpretação: '+error.message+' Você pode selecionar demonstração.');$('response-source').textContent='ERRO / SEM NOVA RESPOSTA';}return;}
    if(id!==run)return;clearTimeout(watchdog);controller=null;
    history.push({user:text,reply:result.reply,visual:result.visual});history=history.slice(-4);renderHistory();
    $('json-view').textContent=JSON.stringify(result,null,2);$('response-source').textContent=mode==='demo'?'SIMULAÇÃO':'OLLAMA';
    sphere.setVisual(result.visual);setTheme(result.visual.shape);$('answer').textContent=result.reply;setState('speaking');
    if($('voice').checked&&EchoSpeech.synthesisSupported){
      // Proteção caso o navegador não envie o evento de fim da fala.
      watchdog=setTimeout(()=>{if(id===run){EchoSpeech.stopSpeaking();notice('A síntese de voz excedeu o tempo limite. A resposta está disponível por texto.');finish(id);}},25000);
      EchoSpeech.speak(result.reply,{onBeat:()=>{if(id===run)sphere.speechBeat();},onEnd:()=>finish(id),onError:()=>{if(id===run){notice('Não foi possível reproduzir a voz. Leia a resposta acima.');finish(id);}}});
    }else{
      if($('voice').checked)notice('Síntese de voz indisponível. A resposta está disponível por texto.');
      timer=setTimeout(()=>finish(id),1800);
    }
  },350);
}
const errors={'not-allowed':'Permissão do microfone negada. Use texto ou libere a permissão no navegador.','service-not-allowed':'O serviço de voz não está disponível. Use texto.','no-speech':'Não detectei fala. Tente novamente.','audio-capture':'Não encontrei um microfone disponível. Use texto.','network':'O serviço de reconhecimento está sem conexão. Use texto.',unsupported:'Este navegador não oferece reconhecimento de voz. Use texto.'};
function startListening(){
  if(state==='listening'){cancel();setState('idle');notice('Escuta cancelada.');return;}
  cancel();const id=run;listeningMode='conversation';setState('listening');notice('Aguardando o microfone. Fale quando estiver pronto.');
  // Reconhecimento e medição usam APIs distintas. Se a medição falhar, a fala ainda pode funcionar.
  enableAudio(id);
  watchdog=setTimeout(()=>{if(id===run&&state==='listening'){cancel();setState('error');notice('Tempo de escuta encerrado. Tente novamente ou digite um comando.');}},20000);
  EchoSpeech.listen({
    onStart:()=>{if(id===run)notice('Microfone ativo. Experimente dizer: mostre Saturno.');},
    onPartial:text=>{if(id===run)$('heard').textContent=text;},
    onResult:text=>{if(id===run)processCommand(text);},
    onError:error=>{if(id===run){cancel();setState('error');notice(errors[error]||'Não consegui reconhecer sua voz. Tente novamente ou digite.');}},
    onEnd:()=>{if(id===run){cancel();setState('idle');notice('Não recebi um comando. Tente novamente ou digite.');}}
  });
}
$('mic').addEventListener('click',startListening);
$('text-form').addEventListener('submit',event=>{event.preventDefault();const text=$('command').value;$('command').value='';processCommand(text);});
document.querySelectorAll('[data-command]').forEach(button=>button.addEventListener('click',()=>processCommand(button.dataset.command)));
$('reset').addEventListener('click',reset);
$('voice').addEventListener('change',()=>{if(!$('voice').checked&&state==='speaking'){EchoSpeech.stopSpeaking();clearTimeout(timer);finish(run);}});
reset();
requestAnimationFrame(drawAudio);
