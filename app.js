'use strict';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',graph=$('graph');
const colors={person:'#b6a2ff',project:'#52d6bb',system:'#68baff',organization:'#f6aa73',place:'#f2cf70',other:'#aeb8d3'};
let nodes=[],edges=[],drag=null,frame=0,selected=null;
function el(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;return e}
function inspect(title,quote,source){
  const box=$('inspector');box.replaceChildren();
  [ ['h3',title],['p',source],['blockquote',quote] ].forEach(([tag,text])=>{const e=document.createElement(tag);e.textContent=text;box.append(e)});
}
Object.entries(colors).forEach(([name,color])=>{
  const label=document.createElement('span');label.className='chip';
  const dot=document.createElement('i');dot.className='dot';dot.style.background=color;
  label.append(dot,document.createTextNode(name));$('legend').append(label);
});
function layout(){
  cancelAnimationFrame(frame);graph.replaceChildren();
  nodes.forEach((n,i)=>{const a=2*Math.PI*i/Math.max(nodes.length,1);n.x=450+210*Math.cos(a);n.y=300+185*Math.sin(a);n.vx=n.vy=0;n.fixed=false});
  const byId=new Map(nodes.map(n=>[n.id,n]));
  edges.forEach(e=>{
    e.a=byId.get(e.source);e.b=byId.get(e.target);
    e.line=el('line',{class:'edge'});e.line.addEventListener('click',()=>inspect(e.a.name+' · '+e.relation+' · '+e.b.name,e.quote,e.document));graph.append(e.line);
  });
  nodes.forEach(n=>{
    n.group=el('g',{class:'node',tabindex:'0',role:'button','aria-label':n.name});
    n.group.append(el('circle',{r:19,fill:colors[n.type]||colors.other,stroke:'#15172b','stroke-width':3}),
      el('text',{x:25,y:5,class:'nlabel'},n.name));
    n.group.addEventListener('pointerdown',e=>{e.stopPropagation();drag={n,x:e.clientX,y:e.clientY,moved:false};n.fixed=true;n.group.setPointerCapture(e.pointerId);wake()});
    n.group.addEventListener('pointermove',e=>{if(!drag||drag.n!==n)return;const p=point(e);if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;n.x=p.x;n.y=p.y;paint()});
    n.group.addEventListener('pointerup',()=>{if(!drag||drag.n!==n)return;if(!drag.moved)inspect(n.name+' · '+n.type,n.quote,n.source);n.fixed=false;drag=null;wake()});
    n.group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(n.name+' · '+n.type,n.quote,n.source)}});
    graph.append(n.group);
  });
  paint();wake();
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse())}
function paint(){
  edges.forEach(e=>{e.line.setAttribute('x1',e.a.x);e.line.setAttribute('y1',e.a.y);e.line.setAttribute('x2',e.b.x);e.line.setAttribute('y2',e.b.y)});
  nodes.forEach(n=>n.group.setAttribute('transform','translate('+n.x+' '+n.y+')'));
}
function wake(){cancelAnimationFrame(frame);let ticks=0;
  function tick(){
    nodes.forEach(n=>{n.vx+=(450-n.x)*.0015;n.vy+=(300-n.y)*.0015});
    for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
      const f=1100/(d*d);a.vx-=dx/d*f;a.vy-=dy/d*f;b.vx+=dx/d*f;b.vy+=dy/d*f;
    }
    edges.forEach(e=>{const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||1,f=(d-145)*.012;
      e.a.vx+=dx/d*f;e.a.vy+=dy/d*f;e.b.vx-=dx/d*f;e.b.vy-=dy/d*f});
    nodes.forEach(n=>{if(n.fixed){n.vx=n.vy=0;return}n.vx*=.82;n.vy*=.82;n.x=Math.max(28,Math.min(800,n.x+n.vx));n.y=Math.max(28,Math.min(572,n.y+n.vy))});
    paint();if(++ticks<180)frame=requestAnimationFrame(tick);
  }frame=requestAnimationFrame(tick);
}
async function build(ai){
  $('status').textContent=ai?'Extracting locally. This may take a few minutes…':'Building graph…';
  $('rules').disabled=$('ai').disabled=true;
  try{
    const r=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:$('text').value,ai})});
    const d=await r.json();if(!r.ok)throw Error(d.error);
    nodes=d.nodes;edges=d.edges;layout();
    $('counts').textContent=nodes.length+' entities · '+edges.length+' relationships';
    $('status').textContent=ai?'Model output filtered to exact source quotes. Review relationships.':'Built with explicit English relation patterns.';
  }catch(e){$('status').textContent=e.message}
  finally{$('rules').disabled=$('ai').disabled=false}
}
$('sample').onclick=async()=>{const r=await fetch('/api/example');$('text').value=(await r.json()).text;await build(false)};
$('rules').onclick=()=>build(false);$('ai').onclick=()=>build(true);$('reset').onclick=()=>{if(nodes.length)layout()};
