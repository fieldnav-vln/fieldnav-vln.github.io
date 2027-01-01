'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const setText = (s,t) => { $(s).textContent=t; };
function choose(selector,index){
  $$(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
}
function controls(selector,fn){
  $$(selector+' button').forEach((b,i)=>b.onclick=()=>{ choose(selector,i); fn(i); });
}
function menu(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);});
function locationMark(){
  let active='#overview';
  for(const s of ['#demo','#method','#results','#citation']){
    if($(s).getBoundingClientRect().top<window.innerHeight*.34) active=s;
  }
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2) active='#citation';
  for(const a of $$('nav a,.cite')){
    if(a.hash===active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',locationMark,{passive:true});
locationMark();

const motion = matchMedia('(prefers-reduced-motion: reduce)');
controls('.route-switch',i=>{
  $$('#trails g').forEach(g=>{
    const k=Number(g.dataset.line);
    g.style.opacity=(!i||k===i)?1:0;
    if(k!==i||motion.matches)return;
    const path=$('#line'+k);
    const dot=document.createElementNS(path.namespaceURI,'circle');
    dot.setAttribute('r','10');
    g.append(dot);
    const start=performance.now(), length=path.getTotalLength();
    function roll(t){
      const u=Math.min((t-start)/1750,1);
      const pos=path.getPointAtLength(u*length);
      dot.setAttribute('cx',pos.x);
      dot.setAttribute('cy',pos.y);
      if(u<1)requestAnimationFrame(roll);else dot.remove();
    }
    requestAnimationFrame(roll);
  });
});

const {ids,cases}=window.FIELD_DATA;
const examples=[
  {fork:4, title:'At step 16, the same instruction and view yield two peaks. Switch between A and B to see how going straight or turning left first leads to the same doorway.',
   options:['Peak A · FFFF','Peak B · LLFR'],pdf:'two-peaks',
   detail:'The paper’s greedy decoder selects peak A (0.923). A separate run with joint reranking (λ = 0.1) selects peak B (0.911). Step 16 is the only step where reranking changes the greedy choice. Both runs reach the doorway.'},
  {fork:5, title:'At the top of the stairs, two instructions call for opposite turns. Switch instructions at step 20 to see the goal and action change while the entire visual history stays fixed.',
   options:['Turn left · LFLF','Turn right · RFRF'],pdf:'opposite-turns',
   detail:'The agent sees the same nine RGB views through step 20. The two instructions move the selected cell from 25° left to 20° right. Each path then produces its own visual history.'}
];
let example=0,branch=0,index=4,selected=-1,timer;
const plot=$('#plot');
const timeline=$('#timeline');
const run=()=>cases[example][branch];
const frame=()=>run().frames[index];
const coord=id=>[Math.floor(id/37)*.05, (id%37)*5-90];
// A small radial offset keeps zero-range queries visible as separate samples.
const points=ids.map(id=>{
  const [r,theta]=coord(id), a=theta*Math.PI/180, rho=49+144*r;
  return [225+rho*Math.sin(a),259-rho*Math.cos(a)];
});
function svgNode(tag,attrs){
  const node=document.createElementNS(plot.namespaceURI,tag);
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  plot.append(node);
  return node;
}
const palette=[[70,92,119],[38,142,183],[49,208,176],[248,218,81],[255,101,46]];
function color(v){
  const x=v/250,k=Math.min(3,Math.floor(x));
  return 'rgb('+palette[k].map((c,j)=>Math.round(c+(palette[k+1][j]-c)*(x-k))).join(',')+')';
}
plot.setAttribute('tabindex','0');
plot.setAttribute('role','slider');
plot.setAttribute('aria-valuemin','0');
plot.setAttribute('aria-valuemax','511');
plot.setAttribute('aria-label','Inspect a polar query with the arrow keys');
svgNode('path',{d:'M225 239l-8 20 8-4 8 4Z',fill:'#dbe3de'});
const cells=points.map(([cx,cy])=>svgNode('circle',{cx,cy,r:3}));
const ring=svgNode('circle',{r:9,fill:'none',stroke:'#fff','stroke-width':2.3});
const other=svgNode('circle',{r:9,fill:'none',stroke:'#fff','stroke-width':1.7,'stroke-dasharray':'3 3'});
// Use the two recorded query locations, independent of the inspected cell.
const tags=cases[0].map((r,k)=>{
  const f=r.frames[examples[0].fork];
  const [x,y]=points[f.q], tx=k?49:399, ty=k?y-36:y+3;
  const label=(k?'B  ':'A  ')+(f.scores[f.q]/1000).toFixed(3);
  const group=svgNode('g',{'class':'tag','data-branch':k});
  const line=svgNode('path',{d:'M'+(x+(k?-10:10))+' '+y+' L'+(tx+(k?69:-68))+' '+ty+' H'+tx,fill:'none',stroke:'currentColor','stroke-width':1.4});
  const rect=svgNode('rect',{x:tx-42,y:ty-15,width:84,height:30,rx:15,stroke:'currentColor'});
  const text=svgNode('text',{x:tx,y:ty+5,'text-anchor':'middle'});
  text.textContent=label;
  group.append(line,rect,text);
  return group;
});
function locate(node,i){
  node.setAttribute('cx',points[i][0]);node.setAttribute('cy',points[i][1]);
}
function inspect(i){
  const f=frame();
  selected=i;
  const [r,theta]=coord(ids[i]);
  const actions=f.actions.slice(i*4,i*4+4);
  const score=(f.scores[i]/1000).toFixed(3);
  const position=r.toFixed(2)+' m  /  '+(theta>0?'+':'')+theta+'°';
  const executed=i===f.q;
  setText('#mode',(executed?'Selected':'Inspecting')+' · '+score);
  setText('#polar',position);
  $('#letters').innerHTML=Array.from(actions,c=>'<span class="'+(c==='S'?'stop':'')+'">'+c+'</span>').join('');
  plot.setAttribute('aria-valuenow',i);
  plot.setAttribute('aria-valuetext','Query '+i+', '+position+', score '+score+', '+actions);
  locate(ring,i);
  const dual=example===0&&index===examples[0].fork;
  tags.forEach((g,k)=>{
    g.style.display=dual?'':'none';
    g.classList.toggle('active',branch===k);
  });
  other.style.display=dual||!executed?'':'none';
  locate(other,executed&&dual?cases[0][1-branch].frames[index].q:f.q);
}
plot.addEventListener('click',e=>{
  const tag=e.target.closest('.tag');
  if(tag){$$('#branches button')[Number(tag.dataset.branch)].click();return;}
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
  const dist=points.map(([x,y])=>(pt.x-x)**2+(pt.y-y)**2);
  const d=Math.min(...dist);
  pause();
  const q=dist.indexOf(d);
  inspect(d>144||q===selected?frame().q:q);
});
plot.addEventListener('keydown',e=>{
  const inc={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-512,End:512,Escape:frame().q-selected}[e.key];
  if(inc===undefined)return;
  pause();inspect(Math.min(511,Math.max(0,selected+inc)));e.preventDefault();
});
function render(){
  const current=run(),f=frame(),last=current.frames.length-1;
  $('#rgb').src='assets/media/replay/'+f.photo;
  $('#rgb').alt='RGB observation in episode '+current.ep+' at step '+f.t;
  setText('#instruction',current.instruction);
  setText('#episode','Episode '+current.ep);
  setText('#step','Step '+f.t+' / '+current.frames[last].t);
  timeline.max=last;timeline.value=index;
  timeline.setAttribute('aria-valuetext','Step '+f.t);
  $('#prev').disabled=index===0;
  $('#advance').disabled=index===last;
  cells.forEach((c,i)=>{
    c.setAttribute('fill',color(f.scores[i]));
    c.setAttribute('r',2.77+1.5*f.scores[i]/1000);
  });
  inspect(f.q);
  $('#outcome').innerHTML='<strong>Success</strong> &nbsp;·&nbsp; '+current.ne.toFixed(2)+' m from goal at stop';
  if(index<last) (new Image()).src='assets/media/replay/'+current.frames[index+1].photo;
}
function pause(){
  clearInterval(timer); timer=null;
  $('#play use').setAttribute('href','#triangle');
  $('#play').setAttribute('aria-label','Play replay');
}
function seek(i){pause();index=i;render();}
$('#play').onclick=()=>{
  if(timer){pause();return;}
  if(index===run().frames.length-1) index=0;
  render();
  $('#play use').setAttribute('href','#pause');
  $('#play').setAttribute('aria-label','Pause replay');
  timer=setInterval(()=>{
    index++;render();
    if(index===run().frames.length-1)pause();
  },1150);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
$('#prev').onclick=()=>seek(index-1);
$('#advance').onclick=()=>seek(index+1);
timeline.oninput=()=>seek(+timeline.value);
function scene(i){
  example=i;branch=0;
  const ex=examples[i];
  setText('#story',ex.title);setText('#explain',ex.detail);
  $('#figure').href='assets/'+ex.pdf+'.pdf';
  $('#branches').innerHTML=ex.options.map(s=>'<button>'+s+'</button>').join('');
  choose('#branches',0);
  controls('#branches',j=>{branch=j;seek(ex.fork);});
  seek(ex.fork);
}
controls('#examples',scene);scene(0);

// Main paper, Table 1. Column order follows each dataset in the manuscript.
const rows=[
 ['FieldNav','4B',[4.49,64.17,59.87,56.13],[4.91,60.64,51.69,69.66]],
 ['SimpleVLN','4B',[5.3,63.4,56.7,51.3],[5.8,54.5,46.7,62.4]],
 ['StageVLN','4B',[5.2,64.7,56.3,51.4],[5.7,54.3,42.8,58.3]],
 ['AdaGeoVLN','4B',[5.3,60.7,55.7,51.4],[5.6,54.1,44.7,61.8]],
 ['FutureNav','8B',[5.2,61.6,55.5,51.4],[5.9,53.3,45.4,59.8]],
 ['FutureNav','4B',[5.1,61.8,55.1,50.1],[5.6,54.5,46,61.8]],
 ['MemVLN','4B',[5.2,61.2,55,50.5],[5.6,55.4,48.4,64.6]],
 ['JanusVLN','7B',[5.2,58,52.8,49.2],[6.5,51.4,44.3,59.1]],
 ['GlanceNav (SFT)','4B',[5.7,58,52.4,48.7],[null,56.6,null,null]],
 ['LookStep','8B',[5.3,55.9,49.7,45.3],[6.9,46.9,39.9,null]],
 ['StreamVLN','7B',[6,51.3,45.6,42.3],[null,null,null,null]]
];
function results(i){
  const columns=i?['NE ↓','SR ↑','SPL ↑','nDTW ↑']:['NE ↓','OS ↑','SR ↑','SPL ↑'];
  const best=columns.map((_,j)=>(j?Math.max:Math.min)(...rows.map(r=>r[2+i][j]).filter(x=>x!==null)));
  setText('#split',i?'RxR-CE Val-Unseen · 3,669 English episodes':'R2R-CE Val-Unseen · 1,839 episodes');
  setText('#legend','NE measures navigation error in meters. SR is success rate and SPL weights success by path efficiency. '+(i?'nDTW measures alignment with the reference path.':'OS measures oracle success, counting an episode if the agent ever reaches the success region.')+' All metrics except NE are percentages.');
  $('.metrics').innerHTML=['Success rate','Success weighted by path length'].map((label,j)=>{
    const k=2-i+j,v=rows[0][i+2][k],gain=v-rows[1][i+2][k];
    return '<div><strong>'+v.toFixed(1)+'%</strong><span>'+label+'</span><p>+'+gain.toFixed(1)+' points over SimpleVLN</p></div>';
  }).join('');
  $('thead').innerHTML='<tr>'+['Method','Size',...columns].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr>';
  $('tbody').innerHTML=rows.map(r=>'<tr><th scope="row">'+r[0]+' <small>'+r[1]+'</small></th><td>'+r[1]+'</td>'+r[i+2].map((v,j)=>{
    const t=v===null?'–':v.toFixed(1);
    return '<td>'+(best[j]===v?'<b>'+t+'</b>':t)+'</td>';
  }).join('')+'</tr>').join('');
}
controls('#datasets',results);results(0);
let copied;
$('#copybib').onclick=async()=>{
  clearTimeout(copied);
  let msg='Copied';
  try{ await navigator.clipboard.writeText($('#bib').textContent.trim()); }
  catch{
    const range=document.createRange();range.selectNodeContents($('#bib'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    try{if(!document.execCommand('copy'))msg='Select and copy';}catch{msg='Select and copy';}
  }
  setText('#copybib span',msg);
  copied=setTimeout(()=>setText('#copybib span','Copy BibTeX'),2400);
};
