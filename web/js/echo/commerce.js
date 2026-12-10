/* Motor puro: comandos, contratos, catálogo e carrinho. Sem DOM. */
function createCommerce() {
  const normalize = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const money = cents => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const shapes = ['sphere','crystal','galaxy','helix','saturn','ocean','fire'];
  const kinds = ['filter','reset','compare','cheapest','details','add','remove','cart','checkout','help'];
  const validId = (id, catalog) => Number.isInteger(id) && catalog.some(p=>p.id===id);
  const named = (s,catalog) => catalog.filter(p=>normalize(p.name).split(/\s+/).some(w=>w.length>=4 && new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'s?\\b').test(s))).map(p=>p.id);
  function parse(text,catalog,context={}) {
    const s=normalize(text), ids=named(s,catalog);
    const m=s.match(/(?:ate|menos de|no maximo|orcamento de|limite de)\s*(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)(?![\d.,])/);
    const maxPrice=m?Math.round(Number(m[1].replace(',','.'))*100):null;
    const category=[...new Set(catalog.map(p=>normalize(p.category)).filter(Boolean))].find(c=>(' '+s+' ').includes(' '+c+' '));
    const product=ids.length===1?ids[0]:null;
    const qty=s.match(/\b(?:adicione|adicionar|coloque|colocar|comprar|remova|remover|retire|retirar|exclua)\s+(\d{1,3})\b/);
    const quantity=qty?Number(qty[1]):1;
    if(/\b(limpar|resetar|todos|tudo|sem filtros)\b/.test(s))return {type:'reset'};
    if(/\b(compar|compare|comparar|comparacao)\b/.test(s))return {type:'compare',ids};
    if(/\b(mais barato|menor preco|mais barata)\b/.test(s))return {type:'cheapest'};
    if(/\b(adicione|adicionar|coloque|colocar|comprar|quero comprar)\b/.test(s))return {type:'add',id:product??(ids.length===0&&/^(?:adicione|adicionar|coloque|colocar|comprar|quero comprar|remova|remover|retire|retirar|exclua)(?:\s+(?:\d+\s+)?(?:isso|esse|essa|este|esta|o produto|ao carrinho|do carrinho))?$/.test(s)?context.selectedId:null),quantity};
    if(/\b(remova|remover|retire|retirar|exclua)\b/.test(s))return {type:'remove',id:product??(ids.length===0&&/^(?:remova|remover|retire|retirar|exclua)(?:\s+(?:\d+\s+)?(?:isso|esse|essa|este|esta|o produto|do carrinho))?$/.test(s)?context.selectedId:null),quantity};
    if(/\b(finalizar|finalize|checkout|concluir)\b/.test(s))return {type:'checkout'};
    if(/\bcarrinho\b/.test(s))return {type:'cart'};
    if(/\b(detalhes|detalhe|sobre|quanto custa)\b/.test(s)&&product)return {type:'details',id:product};
    if(maxPrice!==null||category||ids.length){
      return {type:'filter',query:category|| (ids.length===1?catalog.find(p=>p.id===product).name:''),maxPrice};
    }
    if(/\b(presente|recomende|recomendacao|sugestao|buscar|pesquisar|procuro|mostre)\b/.test(s))return {type:'help'};
    return {type:'help'};
  }
  function validate(raw,catalog) {
    if(!raw||!kinds.includes(raw.type))throw Error('Ação não autorizada.');
    const t=raw.type;
    if(t==='filter'){
      if(typeof raw.query!=='string'||raw.query.length>100||!(raw.maxPrice===null||Number.isSafeInteger(raw.maxPrice)&&raw.maxPrice>=0&&raw.maxPrice<=100000000))throw Error('Filtro inválido.');
      return {type:t,query:raw.query.trim(),maxPrice:raw.maxPrice};
    }
    if(t==='compare'){
      if(!Array.isArray(raw.ids)||raw.ids.length!==2||new Set(raw.ids).size!==2||!raw.ids.every(id=>validId(id,catalog)))throw Error('Informe dois produtos diferentes para comparar.');
      return {type:t,ids:[...raw.ids]};
    }
    if(['details','add','remove'].includes(t)){
      if(!validId(raw.id,catalog))throw Error('Informe um produto existente.');
      if(t==='details')return {type:t,id:raw.id};
      if(!Number.isInteger(raw.quantity)||raw.quantity<1||raw.quantity>10)throw Error('Escolha uma quantidade inteira de 1 a 10.');
      return {type:t,id:raw.id,quantity:raw.quantity};
    }
    return {type:t};
  }
  function validateVisual(v){
    if(!v||!shapes.includes(v.shape)||!/^#[0-9a-f]{6}$/i.test(v.color)||!['energy','rotation'].every(k=>typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=0&&v[k]<=1))throw Error('Parâmetros visuais inválidos.');
    return {shape:v.shape,color:v.color,energy:v.energy,rotation:v.rotation};
  }
  function filter(catalog,query='',maxPrice=null){
    const q=normalize(query);
    return catalog.filter(p=>(!q||normalize([p.name,p.category,p.description].join(' ')).includes(q))&&(maxPrice===null||p.cents<=maxPrice));
  }
  function readCart(raw,catalog){
    if(!Array.isArray(raw))return [];
    const seen=new Set();
    return raw.filter(x=>x&&validId(x.id,catalog)&&Number.isInteger(x.quantity)&&x.quantity>=1&&x.quantity<=10&&!seen.has(x.id)&&seen.add(x.id)).map(x=>({id:x.id,quantity:x.quantity}));
  }
  function changeCart(cart,action,catalog){
    const a=validate(action,catalog);
    if(!['add','remove'].includes(a.type))throw Error('Ação não altera carrinho.');
    const next=readCart(cart,catalog),old=next.find(x=>x.id===a.id),n=(old?.quantity||0)+(a.type==='add'?a.quantity:-a.quantity);
    if(n>10)throw Error('Limite de 10 unidades por produto.');
    if(n<0)throw Error('Quantidade maior que a existente no carrinho.');
    return [...next.filter(x=>x.id!==a.id),...(n?[{id:a.id,quantity:n}]:[])];
  }
  const lines=(cart,catalog)=>readCart(cart,catalog).map(x=>({...catalog.find(p=>p.id===x.id),quantity:x.quantity}));
  const total=items=>items.reduce((sum,p)=>sum+p.cents*p.quantity,0);
  return {normalize,money,parse,validate,validateVisual,filter,readCart,changeCart,lines,total};
}
const EchoCommerce=createCommerce();
if(typeof module!=='undefined')module.exports=EchoCommerce;
