/* Motor gráfico fornecido pelo professor.
   Canvas 2D com projeção 3D: os pontos têm x, y, z e são projetados na tela.
   A distribuição de Fibonacci evita concentrações nos polos.
   A topologia das conexões é calculada apenas uma vez, não a cada frame. */
class EchoSphere {
  constructor(canvas) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d');
    this.state='idle'; this.theme='sphere'; this.visual=null; this.energy=.35; this.rotation=.35; this.color=[...ECHO_STATES.idle.color];
    this.speed=.17; this.pulse=.018; this.frequency=1.1; this.angle=0; this.time=0;
    this.reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    this.audio={level:0,bass:0,mid:0,treble:0};this.speechEnergy=0;this.points=[]; this.edges=[]; this.pointer={x:0,y:0};
    const total=230, golden=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<total;i++){
      const y=1-2*(i+.5)/total, r=Math.sqrt(1-y*y), a=i*golden;
      const p={x:r*Math.cos(a),y,z:r*Math.sin(a)};
      this.points.push({base:p,current:{...p}});
    }
    for(let i=0;i<total;i++) for(let j=i+1;j<total;j++){
      const a=this.points[i].base,b=this.points[j].base;
      const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
      if(d<.32)this.edges.push([i,j,d]);
    }
    this.resize(); this.observer=new ResizeObserver(()=>this.resize()); this.observer.observe(canvas);
    canvas.parentElement.addEventListener('pointermove',e=>{
      const r=canvas.getBoundingClientRect(); this.pointer={x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5};
    });
    canvas.parentElement.addEventListener('pointerleave',()=>this.pointer={x:0,y:0});
    this.last=performance.now(); requestAnimationFrame(t=>this.frame(t));
  }
  resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);this.w=r.width;this.h=r.height;this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);}
  setAudio(values){for(const key of ['level','bass','mid','treble'])this.audio[key]+=(values[key]-this.audio[key])*.23;}
  speechBeat(){this.speechEnergy=1;}
  setState(state){this.state=state;}
  setTheme(theme){this.theme=theme;}
  setVisual(visual){this.visual=visual;this.setTheme(visual?.shape||'sphere');}
  // Cada tema define um destino para as mesmas partículas.
  target(p,i){
    if(this.theme==='saturn'){
      if(i%3===0){const a=i*2.399963, r=1.20+(i%11)/11*.34;return {x:r*Math.cos(a),y:.025*Math.sin(i),z:r*Math.sin(a)};}
      return {x:p.x*.72,y:p.y*.72,z:p.z*.72};
    }
    if(this.theme==='ocean')return {x:p.x*(1+.14*Math.sin(p.y*7+this.time*1.8)),y:p.y*.72+.13*Math.sin(p.x*5+this.time*1.4),z:p.z};
    if(this.theme==='fire'){const k=1-.34*p.y;return {x:p.x*k,y:p.y*1.2+.10*Math.sin(i*1.1+this.time*4),z:p.z*k};}
    if(this.theme==='galaxy'){const arm=i%3,r=.12+1.22*((Math.floor(i/3)+.5)/77),a=arm*Math.PI*2/3+r*4.6;return {x:r*Math.cos(a),y:.12*p.y,z:r*Math.sin(a)};}
    if(this.theme==='helix'){const u=Math.floor(i/2)/114,a=u*Math.PI*5+(i%2)*Math.PI;return {x:.53*Math.cos(a),y:(u-.5)*2.5,z:.53*Math.sin(a)};}
    if(this.theme==='crystal'){const k=1.42/(Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.z));return {x:p.x*k,y:p.y*k,z:p.z*k};}
    return p;
  }
  frame(now){
    const dt=Math.min((now-this.last)/1000,.05);this.last=now;
    const motion=this.reduced.matches?0:1;this.time+=dt*motion;
    const profile=ECHO_STATES[this.state],theme=ECHO_THEMES[this.theme];
    const rgbCustom=this.visual?[1,3,5].map(i=>parseInt(this.visual.color.slice(i,i+2),16)):null;
    const targetColor=(this.state==='idle'||this.state==='speaking')?(rgbCustom||theme.color||profile.color):profile.color;
    const lerp=1-Math.exp(-dt*4.5);
    this.color=this.color.map((c,i)=>c+(targetColor[i]-c)*lerp);
    this.energy+=((this.visual?.energy??.35)-this.energy)*lerp;this.rotation+=((this.visual?.rotation??.35)-this.rotation)*lerp;
    this.speed+=(profile.speed-this.speed)*lerp;this.pulse+=(profile.pulse-this.pulse)*lerp;this.frequency+=(profile.frequency-this.frequency)*lerp;
    const live=this.state==='listening'?this.audio:{level:0,bass:0,mid:0,treble:0};
    this.speechEnergy*=Math.exp(-dt*7);
    const speech=this.state==='speaking'?this.speechEnergy:0;
    this.angle+=dt*(this.speed*(.35+this.rotation*1.8)+live.mid*.7)*motion;
    const ctx=this.ctx,w=this.w,h=this.h;
    if(!w||!h){requestAnimationFrame(t=>this.frame(t));return;}
    ctx.clearRect(0,0,w,h);
    const cx=w/2,cy=h*.43,R=Math.min(w*.30,h*.275),rgb=this.color.map(Math.round).join(',');
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.9);glow.addColorStop(0,`rgba(${rgb},.15)`);glow.addColorStop(.5,`rgba(${rgb},.045)`);glow.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    // Anéis instrumentais decorativos.
    ctx.lineWidth=.7;for(let i=0;i<3;i++){ctx.beginPath();ctx.strokeStyle=`rgba(${rgb},${.075+i*.025})`;ctx.arc(cx,cy,R*(1.38+i*.10),this.time*.08+i*1.5,this.time*.08+i*1.5+Math.PI*(1.45+i*.13));ctx.stroke();}
    const a=this.angle+this.pointer.x*.18*motion,b=.40+this.pointer.y*.18*motion;
    const projected=this.points.map(({base,current},i)=>{
      const t=this.target(base,i);for(const k of ['x','y','z'])current[k]+=(t[k]-current[k])*lerp;
      // Volume expande; graves criam uma onda ampla; médios e agudos alteram a textura.
      const ripple=live.bass*.13*Math.sin(base.y*5-this.time*5)+live.mid*.10*Math.sin(base.x*9+this.time*7)+live.treble*.055*Math.sin(i*1.9+this.time*15);
      const pulse=1+motion*((this.pulse+this.energy*.07)*Math.sin(this.time*this.frequency+i*.07)+live.level*.28+ripple+speech*.13);
      const x=current.x*pulse,y=current.y*pulse,z=current.z*pulse;
      const xx=x*Math.cos(a)+z*Math.sin(a),zz=-x*Math.sin(a)+z*Math.cos(a),yy=y*Math.cos(b)-zz*Math.sin(b),depth=y*Math.sin(b)+zz*Math.cos(b),s=3.8/(3.8-depth*.63);
      return {x:cx+xx*R*s,y:cy+yy*R*s,z:depth};
    });
    ctx.lineWidth=.8;
    for(const [i,j,d] of this.edges){const u=projected[i],v=projected[j];const depth=Math.max(.05,Math.min(1,(u.z+v.z+2)/4));const stretch=Math.hypot(u.x-v.x,u.y-v.y)/Math.max(R,1);const alpha=(1-d/.32)*(.12+.72*depth)*Math.max(.05,1-stretch/.65);ctx.strokeStyle=`rgba(${rgb},${alpha})`;ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();
      if(this.state==='thinking'&&motion&&(i*13+j)%23===0){const f=(this.time*.9+i*.04)%1;ctx.fillStyle=`rgba(${rgb},.9)`;ctx.beginPath();ctx.arc(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,1.5,0,Math.PI*2);ctx.fill();}}
    for(const p of [...projected].sort((a,b)=>a.z-b.z)){const depth=Math.max(0,Math.min(1,(p.z+1.5)/3));ctx.fillStyle=`rgba(${rgb},${.28+.65*depth})`;ctx.shadowColor=`rgb(${rgb})`;ctx.shadowBlur=depth>.55?4+this.energy*13+live.treble*10:0;ctx.beginPath();ctx.arc(p.x,p.y,1+depth*1.5+live.treble*.9,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
    if(this.state==='speaking'||this.state==='listening'){for(let i=0;i<3;i++){const phase=motion?(this.time*.6+i/3)%1:i/3;ctx.strokeStyle=`rgba(${rgb},${.18*(1-phase)})`;ctx.beginPath();ctx.arc(cx,cy,R*(1.05+phase*.6),0,Math.PI*2);ctx.stroke();}}
    requestAnimationFrame(t=>this.frame(t));
  }
}
