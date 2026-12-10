/* Só altera o resumo quando o usuário confirmou o checkout pelo Echo. */
(()=>{
  if(new URLSearchParams(location.search).get('echo')!=='1')return;
  const summary=document.querySelector('.summary-box'),form=document.querySelector('#checkoutForm');
  const key='echo-commerce-checkout-v1';
  let items=[];try{items=JSON.parse(sessionStorage.getItem(key)||'[]');}catch{}
  const valid=Array.isArray(items)&&items.length>0&&items.length<=100&&items.every(p=>p&&Number.isInteger(p.id)&&p.id>0&&typeof p.name==='string'&&p.name.length<=200&&Number.isSafeInteger(p.cents)&&p.cents>=0&&p.cents<=100000000&&Number.isInteger(p.quantity)&&p.quantity>=1&&p.quantity<=10)&&new Set(items.map(p=>p.id)).size===items.length;
  summary.replaceChildren();const heading=document.createElement('h2');heading.id='titulo-resumo';heading.className='h4';heading.textContent='Resumo Echo';summary.append(heading);
  if(!valid){const p=document.createElement('p');p.textContent='Carrinho não encontrado. Volte para a vitrine.';summary.append(p);form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();},true);form.querySelector('button[type=submit]').disabled=true;return;}
  const money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  function line(a,b){const row=document.createElement('div');row.className='d-flex justify-content-between gap-2 mt-2';const left=document.createElement('span'),right=document.createElement('span');left.textContent=a;right.textContent=b;row.append(left,right);summary.append(row);}
  items.forEach(p=>line(p.name+' × '+p.quantity,money(p.cents*p.quantity)));summary.append(document.createElement('hr'));line('Total simulado',money(items.reduce((s,p)=>s+p.cents*p.quantity,0)));
  const p=document.createElement('p');p.className='small text-secondary mt-3';p.textContent='Resumo didático baseado no carrinho desta sessão. Nenhuma cobrança real.';summary.append(p);
})();
