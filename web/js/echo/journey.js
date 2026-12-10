/* Máquina de estados da compra. Não depende do DOM nem de IA. */
function createJourney(catalog){
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[!?.,;:]+$/,'').trim().replace(/\s+/g,' ');
  const cash=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const payments={pix:'Pix',credit:'Cartão de crédito',boleto:'Boleto'};
  const words={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,zero:0};
  const initial=()=>({productId:null,quantity:null,payment:null,status:'collect',order:null});
  const stage=s=>s.status==='done'?'done':s.status==='review'?'review':s.status==='editing'?'edit':!s.productId?'product':s.quantity===null?'quantity':!s.payment?'payment':'review';
  const product=s=>catalog.find(p=>p.id===s.productId);
  const summary=s=>{const p=product(s);return p&&s.quantity&&s.payment?{product:p,quantity:s.quantity,payment:payments[s.payment],total:p.cents*s.quantity}:null;};
  const matchProducts=s=>catalog.filter(p=>norm(p.name).split(/\s+/).some(w=>w.length>=3&&s.split(/[^a-z0-9]+/).some(x=>x===w||x===w+'s'||(w.endsWith('m')&&x===w.slice(0,-1)+'ns'))));
  const num=x=>Object.prototype.hasOwnProperty.call(words,x)?words[x]:Number(x);
  function extract(text,state){
    const s=norm(text),found=matchProducts(s);
    const invalidPayment=/\b(debito|dinheiro|bitcoin|criptomoeda)\b/.test(s);
    const pm=[[/\bpix\b/,'pix'],[/\b(cartao(?: de credito)?|credito)\b/,'credit'],[/\bboleto\b/,'boleto']].filter(([r])=>r.test(s)).map(x=>x[1]);
    let quantity=null;
    // Quantidade explícita antes de produto/unidade, ou resposta curta à pergunta.
    const tokens='\\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|zero';
    const productWords=catalog.flatMap(p=>norm(p.name).split(/\s+/)).filter(w=>w.length>=3).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'s?').join('|');
    const m=s.match(new RegExp('\\b('+tokens+')\\s+(?:unidades?\\b|itens?\\b|'+productWords+'\\b)'))||
      s.match(new RegExp('^(?:quero\\s+|(?:mude|altere|troque)\\s+para\\s+|(?:ser[aã]o|sao)\\s+)?('+tokens+')(?:\\s*,?\\s*por favor)?$'))||
      s.match(new RegExp('\\bquantidade\\s*(?:de|para|e|:)?\\s*('+tokens+')\\b'));
    if(m)quantity=num(m[1]);
    // Não interpretar números de cartão, dinheiro ou decimais como quantidade.
    if(/\d[.,]\d/.test(s)||/\b\d{4,}\b/.test(s))quantity=null;
    const reset=/^(?:cancelar(?: (?:pedido|compra))?|cancele(?: (?:o )?(?:pedido|compra))?|nova compra|novo pedido|comecar de novo|reiniciar|desistir)$/.test(s);
    const confirm=/^(?:confirmar(?: (?:a )?compra(?: simulada)?)?|confirmo(?: (?:a )?compra(?: simulada)?)?|sim(?:,? confirmo(?: a compra)?)?|pode confirmar(?: a compra)?|confirmar pedido)$/.test(s);
    const reject=/^(?:nao|nao confirmo|voltar|corrigir|alterar|quero alterar)$/.test(s);
    const negated=/\b(?:nao quero|nao vou pagar|nao desejo|nao comprar)\b/.test(s);
    const help=/^(?:ajuda|o que posso dizer|como funciona)$/.test(s);
    const browse=(/\b(catalogo|produtos|opcoes|vitrine|mais barato|ate \d+)\b/.test(s)||catalog.some(p=>s.includes(norm(p.category))))&&!found.length;
    let matches=catalog;
    const category=catalog.find(p=>s.includes(norm(p.category)))?.category;
    if(category)matches=matches.filter(p=>p.category===category);
    const budget=s.match(/\bate\s*(?:r\$\s*)?(\d+(?:[,.]\d{1,2})?)/);
    if(budget)matches=matches.filter(p=>p.cents<=Math.round(Number(budget[1].replace(',','.'))*100));
    if(s.includes('mais barato'))matches=[...matches].sort((a,b)=>a.cents-b.cents).slice(0,1);
    return {found,quantity,payment:pm.length===1&&!invalidPayment?pm[0]:null,invalidPayment:invalidPayment||pm.length>1,reset,confirm,reject,negated,help,browse,matches};
  }
  function ask(s,prefix=''){
    const p=product(s),step=stage(s),lead=prefix?prefix+' ':'';
    if(step==='edit')return lead+'Qual informação deseja alterar: produto, quantidade ou pagamento?';
    if(step==='product')return lead+'Qual produto você quer? Posso mostrar o catálogo.';
    if(step==='quantity')return lead+p.name+' custa '+cash(p.cents)+'. Quantas unidades você deseja, de uma a dez?';
    if(step==='payment')return lead+'Como prefere pagar na simulação: Pix, cartão de crédito ou boleto?';
    const x=summary(s);
    return lead+'Seu pedido: '+x.quantity+' unidade(s) de '+x.product.name+', total '+cash(x.total)+', pagamento '+x.payment+' simulado. Para concluir, diga confirmar compra.';
  }
  function turn(previous,text,proposal=null){
    let s={...previous};const e=extract(text,s);const result=(reply,options={})=>({state:s,reply,stage:stage(s),...options});
    if(e.reset){s=initial();return result('Pedido cancelado ou reiniciado. O que você procura hoje?',{show:catalog});}
    if(s.status==='done')return result('Seu pedido simulado já foi concluído. Diga nova compra para começar novamente.');
    if(e.confirm){
      if(s.status!=='review'||!summary(s))return result('Ainda faltam informações. '+ask(s));
      const x=summary(s);s={...s,status:'done',order:{code:'ECHO-'+Math.random().toString(36).slice(2,8).toUpperCase(),productId:s.productId,quantity:s.quantity,payment:s.payment,total:x.total}};
      return result('Compra simulada concluída! Seu pedido é '+s.order.code+'. Nenhum valor foi cobrado.',{completed:true});
    }
    if(e.reject){s.status='editing';return result('Tudo bem. Diga qual produto, quantidade ou pagamento deseja alterar.');}
    if(e.negated){if(s.status==='review')s.status='editing';return result('Entendi. Diga o que deseja escolher ou alterar. '+ask(s));}
    if(e.help)return result('Você pode dizer: quero dois fones e pagar no Pix. Ou diga mostre os produtos. '+ask(s),{show:catalog});
    if(e.found.length>1)return result('Encontrei mais de um produto. Para esta experiência, escolha um por pedido.',{show:e.found});
    if(e.browse&&!e.found.length&&!e.quantity&&!e.payment)return result(e.matches.length?'Estas são as opções encontradas. Qual você quer?':'Não encontrei produtos nesse filtro. Diga catálogo para ver todos.',{show:e.matches});
    // Modelo opcional apenas complementa slots; nunca confirma, cancela ou cria pedido.
    const p=proposal&&typeof proposal==='object'?proposal:{};
    const pid=e.found[0]?.id??(Number.isInteger(p.productId)&&catalog.some(x=>x.id===p.productId)?p.productId:null);
    const q=e.quantity??(Number.isInteger(p.quantity)&&p.quantity>=1&&p.quantity<=10?p.quantity:null);
    const pay=e.payment??(!e.invalidPayment&&Object.hasOwn(payments,p.payment)?p.payment:null);
    if(e.invalidPayment){s.status=summary(s)?'editing':'collect';return result('Escolha somente Pix, cartão de crédito ou boleto, sem informar dados bancários.');}
    if(q!==null&&(!Number.isInteger(q)||q<1||q>10)){s.status=summary(s)?'editing':'collect';return result('A quantidade deve ser de uma a dez unidades. Qual quantidade deseja?');}
    const changed=pid!==null||q!==null||pay!==null;
    if(!changed){return result('Não consegui identificar essa informação. '+ask(s),{show:!s.productId?catalog:undefined,unrecognized:true});}
    if(pid!==null&&pid!==s.productId){if(s.productId!==null&&q===null)s.quantity=null;s.productId=pid;}
    if(q!==null)s.quantity=q;
    if(pay!==null)s.payment=pay;
    s.status=summary(s)?'review':'collect';
    return result(ask(s));
  }
  return {initial,stage,product,summary,extract,turn,cash,payments,catalog};
}
if(typeof module!=='undefined')module.exports=createJourney;
