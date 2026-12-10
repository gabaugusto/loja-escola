/* Canvas 2D com projeção 3D: pontos de Fibonacci, conexões e transições.
   Adaptação do motor Echo para o espaço compacto da vitrine. */
class CommerceOrb {
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.state='idle';this.audio=0;this.visual={shape:'sphere',color:'#65e6bf',energy:.3,rotation:.3};this.angle=0;this.last=0;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
    this.points=Array.from({length:180},(_,i)=>{const y=1-2*(i+.5)/180,r=Math.sqrt(1-y*y),a=i*2.399963;const p=[r*Math.cos(a),y,r*Math.sin(a)];return {base:p,current:[...p]}});
    this.edges=[];for(let i=0;i<this.points.length;i++)for(let j=i+1;j<this.points.length;j++){const a=this.points[i].base,b=this.points[j].base,d=Math.hypot(...a.map((v,k)=>v-b[k]));if(d<.38)this.edges.push([i,j,d]);}
    new ResizeObserver(()=>this.resize()).observe(canvas);this.resize();requestAnimationFrame(t=>this.frame(t));
  }
  resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);this.w=r.width;this.h=r.height;this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);}
  setState(state){this.state=state;}
  setVisual(v){this.visual=v;}
  target(p,i){const [x,y,z]=p,shape=this.visual.shape;
    if(shape==='crystal'){const k=1.4/(Math.abs(x)+Math.abs(y)+Math.abs(z));return [x*k,y*k,z*k];}
    if(shape==='galaxy'){const r=.1+1.15*Math.floor(i/3)/60,a=i%3*2*Math.PI/3+r*4.5;return [r*Math.cos(a),y*.1,r*Math.sin(a)];}
    if(shape==='helix'){const u=Math.floor(i/2)/89,a=u*Math.PI*5+(i%2)*Math.PI;return [.5*Math.cos(a),(u-.5)*2.2,.5*Math.sin(a)];}
    if(shape==='saturn'&&i%3===0){const a=i*2.399963,r=1.1+(i%11)*.025;return [r*Math.cos(a),0,r*Math.sin(a)];}
    if(shape==='saturn')return [x*.7,y*.7,z*.7];
    if(shape==='ocean')return [x,y*.7+.16*Math.sin(x*5),z];
    if(shape==='fire')return [x*(1-.34*y),y*1.2,z*(1-.34*y)];
    return p;
  }
  frame(t){
    const dt=Math.min(.05,(t-this.last)/1000||.016);this.last=t;const motion=this.reduced.matches?0:1;
    const c=this.ctx,w=this.w,h=this.h,R=Math.min(w,h)*.29,X=w/2,Y=h/2;
    const color=({listening:'#5be6dc',thinking:'#f4ca78',confirm:'#ffb86b',error:'#ff8994'})[this.state]||this.visual.color;
    this.angle+=dt*motion*(.09+this.visual.rotation*.5+(this.state==='thinking'?.8:0));
    if(w&&h){
      c.clearRect(0,0,w,h);const g=c.createRadialGradient(X,Y,0,X,Y,R*1.8);g.addColorStop(0,color+'25');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,w,h);
      const q=this.points.map(({base,current},i)=>{const target=this.target(base,i);for(let k=0;k<3;k++)current[k]+=(target[k]-current[k])*(motion?.08:1);const f=1+motion*(this.audio*.42+(this.visual.energy*.045+(this.state==='speaking'?.065:.01))*Math.sin(t*.004+i*.11));let [x,y,z]=current.map(v=>v*f);const a=x*Math.cos(this.angle)+z*Math.sin(this.angle),b=-x*Math.sin(this.angle)+z*Math.cos(this.angle),v=y*Math.cos(.45)-b*Math.sin(.45),depth=y*Math.sin(.45)+b*Math.cos(.45),s=4/(4-depth*.65);return {x:X+a*R*s,y:Y+v*R*s,z:depth};});
      c.strokeStyle=color;c.lineWidth=.75;for(const [i,j,d] of this.edges){const a=q[i],b=q[j];c.globalAlpha=Math.max(.015,(1-d/.38)*.58*(1-Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,R*1.4)));c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
      c.fillStyle=color;c.shadowColor=color;c.shadowBlur=4;for(const p of [...q].sort((a,b)=>a.z-b.z)){c.globalAlpha=Math.max(.25,Math.min(1,.65+p.z*.28));c.beginPath();c.arc(p.x,p.y,1.2+Math.max(0,p.z)*.7,0,Math.PI*2);c.fill();}c.shadowBlur=0;c.globalAlpha=.15;c.beginPath();c.arc(X,Y,R*1.42,0,Math.PI*2);c.stroke();c.globalAlpha=1;
    }
    requestAnimationFrame(now=>this.frame(now));
  }
}
