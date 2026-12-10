/* Adaptador da loja: o catálogo vem do HTML existente, não do modelo. */
(()=>{
  const C=EchoCommerce,$=id=>document.getElementById(id),root=$('echoCommerce');
  if(!root)return;
  const cards=[...document.querySelectorAll('#listaProdutos .product-item')];
  const catalog=cards.map(card=>{
    const link=card.querySelector('a[href*="id="]'),price=card.querySelector('.price')?.textContent||'';
    const id=Number(new URL(link?.getAttribute('href')||'',location.href).searchParams.get('id'));
    const cents=Math.round(Number(price.replace(/[^\d,.]/g,'').replace(/\./g,'').replace(',','.'))*100);
    return {id,name:card.querySelector('h3')?.textContent.trim()||'',category:card.querySelector('.small')?.textContent.trim()||'',description:card.querySelector('.card-body p:not(.small):not(.price)')?.textContent.trim()||'',cents};
  }).filter(p=>Number.isInteger(p.id)&&p.id>0&&p.name&&Number.isSafeInteger(p.cents)&&p.cents>=0);
  const key='echo-commerce-cart-v1',handoff='echo-commerce-checkout-v1';
  let cart=[],selectedId=null,pending=null,busy=false,filters={query:'',maxPrice:null},history=[],generation=0;
  try{cart=C.readCart(JSON.parse(sessionStorage.getItem(key)||'[]'),catalog);}catch{}
  const orb=new CommerceOrb($('echoCanvas'));
  const voice=$('echoVoice'),input=$('echoInput'),mic=$('echoMic'),results=$('echoResults'),confirm=$('echoConfirm');
  const stateLabels={idle:'Em espera',listening:'Ouvindo',thinking:'Processando',speaking:'Respondendo',confirm:'Aguardando confirmação',error:'Atenção'};
  const visuals={filter:{shape:'sphere',color:'#65e6bf',energy:.5,rotation:.35},compare:{shape:'helix',color:'#b6a4ff',energy:.55,rotation:.3},cheapest:{shape:'crystal',color:'#f3cc80',energy:.35,rotation:.2},cart:{shape:'crystal',color:'#65e6bf',energy:.4,rotation:.3},checkout:{shape:'saturn',color:'#a1e9fd',energy:.45,rotation:.3}};
  const defaultVisual={shape:'sphere',color:'#65e6bf',energy:.3,rotation:.25};
  function setState(s){orb.setState(s);$('echoState').textContent=stateLabels[s];}
  function say(text,endState='idle'){
    $('echoReply').textContent=text;
    if(voice.checked&&'speechSynthesis' in window){
      const ticket=++generation;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';
      u.onend=u.onerror=()=>{if(ticket===generation)setState(endState);};setState('speaking');window.speechSynthesis.speak(u);
    }else setState(endState);
  }
  function clearPending(){pending=null;confirm.hidden=true;confirm.replaceChildren();}
  function line(name,detail){const row=document.createElement('div');row.className='echo-result';const strong=document.createElement('strong'),span=document.createElement('span');strong.textContent=name;span.textContent=detail;row.append(strong,span);results.append(row);}
  function list(items){results.replaceChildren();items.forEach(p=>line(p.name,C.money(p.cents)+' · '+p.category));}
  function showCart(){results.replaceChildren();const items=C.lines(cart,catalog);items.forEach(p=>line(p.name+' × '+p.quantity,C.money(p.cents*p.quantity)));line('Total simulado',C.money(C.total(items)));return items;}
  function persist(next){sessionStorage.setItem(key,JSON.stringify(next));cart=next;}
  function applyFilter(query,maxPrice){filters={query,maxPrice};$('filtroProduto').value=query;const found=C.filter(catalog,query,maxPrice),visible=new Set(found.map(p=>p.id));cards.forEach(card=>{const link=card.querySelector('a[href*="id="]');const id=Number(new URL(link?.getAttribute('href')||'',location.href).searchParams.get('id'));card.hidden=!visible.has(id);});$('mensagemFiltro').textContent=query||maxPrice!==null?(found.length?found.length+' produto(s) encontrado(s).':'Nenhum produto encontrado.'):'';
    return found;
  }
  // O filtro manual continua disponível e limpa o limite de preço anterior.
  $('filtroProduto').addEventListener('input',()=>{clearPending();applyFilter($('filtroProduto').value,null);results.replaceChildren();});
  function askConfirm(a,prompt,fn){pending=a;confirm.hidden=false;const p=document.createElement('p');p.textContent=prompt;const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.className='echo-primary';yes.textContent='Confirmar';no.textContent='Cancelar';confirm.append(p,yes,no);yes.addEventListener('click',()=>{if(pending!==a)return;clearPending();try{fn();}catch(e){say(e.message,'error');}});no.addEventListener('click',()=>{clearPending();say('Ação cancelada. Nenhuma alteração realizada.');});say(prompt,'confirm');}
  function execute(a,visual){
    orb.setVisual(visual||visuals[a.type]||defaultVisual);results.replaceChildren();const product=catalog.find(p=>p.id===a.id);
    if(a.type==='filter'){const found=applyFilter(a.query,a.maxPrice);selectedId=found.length===1?found[0].id:null;list(found);say(found.length?'Encontrei '+found.length+' produto(s) na vitrine.':'Nenhum produto corresponde a esses filtros.');}
    else if(a.type==='reset'){applyFilter('',null);selectedId=null;say('Filtros removidos. A vitrine voltou ao início.');}
    else if(a.type==='cheapest'){const found=C.filter(catalog,filters.query,filters.maxPrice).sort((a,b)=>a.cents-b.cents);if(!found.length){say('Não há produtos nos filtros atuais.');return;}selectedId=found[0].id;list([found[0]]);say('O produto mais barato nos filtros atuais é '+found[0].name+', por '+C.money(found[0].cents)+'.');}
    else if(a.type==='details'){selectedId=product.id;list([product]);say(product.name+': '+product.description+' Preço: '+C.money(product.cents)+'.');}
    else if(a.type==='compare'){const pair=a.ids.map(id=>catalog.find(p=>p.id===id));pair.forEach(p=>line(p.name,C.money(p.cents)+' · '+p.description));say('Compare os dois produtos abaixo. A diferença de preço é '+C.money(Math.abs(pair[0].cents-pair[1].cents))+'.');}
    else if(a.type==='add'||a.type==='remove'){const next=C.changeCart(cart,a,catalog);askConfirm(a,(a.type==='add'?'Adicionar ':'Remover ')+a.quantity+' × '+product.name+'?',()=>{persist(next);selectedId=product.id;showCart();say('Carrinho atualizado. Total: '+C.money(C.total(C.lines(cart,catalog)))+'.');});}
    else if(a.type==='cart'){const items=showCart();say(items.length?'Seu carrinho possui '+items.reduce((n,p)=>n+p.quantity,0)+' unidade(s). Total: '+C.money(C.total(items))+'.':'Seu carrinho está vazio.');}
    else if(a.type==='checkout'){const items=showCart();if(!items.length){say('Adicione um produto antes de finalizar.');return;}askConfirm(a,'Abrir o checkout simulado? Nenhum pagamento será realizado.',()=>{sessionStorage.setItem(handoff,JSON.stringify(items));location.href='checkout.html?echo=1';});}
    else say('Posso buscar produtos, filtrar por preço e categoria, comparar dois produtos, mostrar detalhes e organizar seu carrinho. Experimente os exemplos.');
  }
  async function submit(text){
    text=text.trim();if(!text||text.length>300||busy)return;
    clearPending();busy=true;const ticket=++generation;window.speechSynthesis?.cancel();stopMic();setState('thinking');$('echoReply').textContent='Interpretando seu comando…';
    root.querySelectorAll('button,select').forEach(el=>{if(el!==$('echoReset'))el.disabled=true;});input.disabled=true;
    try{
      let raw,visual=null,source='rules';
      if($('echoMode').value==='llm'){
        try{
          const response=await fetch('/api/echo-commerce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,catalog,history:history.slice(-3),selectedId}),signal:AbortSignal.timeout(45000)});
          if(!response.ok)throw Error('Modelo indisponível');
          const data=await response.json();raw=C.validate(data.action,catalog);visual=C.validateVisual(data.visual);source='llm';
          // O modelo não tem autorização para gerar confirmação nem executar compras.
        }catch(e){source='rules (fallback: LLM indisponível ou inválido)';raw=C.parse(text,catalog,{selectedId});}
      }else raw=C.parse(text,catalog,{selectedId});
      if(ticket!==generation)return;
      const action=C.validate(raw,catalog);$('echoJson').textContent=JSON.stringify({source,action,visual:visual||visuals[action.type]||defaultVisual},null,2);history.push({text,action});history=history.slice(-3);execute(action,visual);
      if(source.includes('fallback'))$('echoJson').textContent+='\n\nFallback local utilizado.';
    }catch(e){say(e.message,'error');}finally{busy=false;input.disabled=false;root.querySelectorAll('button,select').forEach(el=>el.disabled=false);}
  }
  $('echoForm').addEventListener('submit',e=>{e.preventDefault();submit(input.value);});
  root.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.command;submit(input.value);}));
  $('echoReset').addEventListener('click',()=>{if(!busy)submit('limpar filtros');});
  voice.addEventListener('change',()=>{if(!voice.checked){generation++;window.speechSynthesis?.cancel();setState(pending?'confirm':'idle');}});
  let recognition=null,stream=null,context=null,frameId=0,listenTicket=0;
  function stopMic(){listenTicket++;if(recognition){const r=recognition;recognition=null;try{r.abort();}catch{}}if(frameId)cancelAnimationFrame(frameId);frameId=0;stream?.getTracks().forEach(t=>t.stop());stream=null;if(context){context.close().catch(()=>{});context=null;}orb.audio=0;mic.setAttribute('aria-pressed','false');mic.textContent='Falar';$('echoSignal').textContent='Microfone desligado';}
  mic.addEventListener('click',async()=>{
    if(mic.getAttribute('aria-pressed')==='true'){stopMic();setState('idle');return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){say('Reconhecimento de voz indisponível neste navegador. Use o campo de texto.','error');return;}
    clearPending();generation++;window.speechSynthesis?.cancel();const ticket=++listenTicket;mic.setAttribute('aria-pressed','true');mic.textContent='Parar';setState('listening');$('echoSignal').textContent='Solicitando microfone';
    try{
      if(navigator.mediaDevices?.getUserMedia){
        const s=await navigator.mediaDevices.getUserMedia({audio:true});if(ticket!==listenTicket){s.getTracks().forEach(t=>t.stop());return;}stream=s;
        const AC=window.AudioContext||window.webkitAudioContext;if(AC){context=new AC();await context.resume();if(ticket!==listenTicket)return;const analyser=context.createAnalyser();analyser.fftSize=512;context.createMediaStreamSource(stream).connect(analyser);const data=new Float32Array(analyser.fftSize);const tick=()=>{analyser.getFloatTimeDomainData(data);orb.audio=Math.min(1,Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)*6);frameId=requestAnimationFrame(tick);};tick();}
      }
      if(ticket!==listenTicket)return;
      const r=new SR();recognition=r;r.lang='pt-BR';r.interimResults=false;r.continuous=false;
      r.onresult=e=>{if(ticket!==listenTicket)return;const text=e.results[0][0].transcript;input.value=text;stopMic();submit(text);};
      r.onerror=e=>{if(ticket!==listenTicket)return;stopMic();say('Não consegui reconhecer a fala ('+e.error+'). Use o texto.','error');};
      r.onend=()=>{if(ticket===listenTicket){stopMic();setState('idle');}};r.start();$('echoSignal').textContent='Microfone ativo';
    }catch(e){if(ticket===listenTicket){stopMic();say('Não foi possível acessar o microfone. Use o texto.','error');}}
  });
  window.addEventListener('pagehide',()=>{stopMic();window.speechSynthesis?.cancel();});
})();
