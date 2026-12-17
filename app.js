'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const icons={
 paper:'<path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8M8 16h6"/>',
 quote:'<path fill="currentColor" stroke="none" d="M3 17v-5Q3 5 10 4v3Q6 8 6 11h4v7H3zm11 0v-5q0-7 7-8v3q-4 1-4 4h4v7h-7z"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.63 22.4c.57.1.78-.25.78-.55v-2.14c-3.2.69-3.87-1.35-3.87-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.3-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a10.89 10.89 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.12 3.05.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.14v3.12c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',down:'<path d="m5 9 7 7 7-7"/>',next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
 play:'<path fill="currentColor" d="m6 4 13 8-13 8z"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',replay:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/>',rubric:'<path d="M9 4H4v17h16V4h-5M8 12l3 3 5-6"/><rect x="9" y="2" width="6" height="5" rx="1"/>',scale:'<path d="M3 3v18h18M7 16l4-6 4 2 6-9"/>',chart:'<path d="M4 20h16M6 16v-6m6 6V3m6 13V7"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
}
function icon(name){return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[name]+'</svg>'}
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const {cases,models,ids}=DATA
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=id=>'images/'+id+'.webp', find=id=>cases.find(x=>x.id===id+'-01')
const colors=['#5082e0','#009c92','#8c69e8','#e29446','#dc6382'], names=m=>[m==='i2v'?'ISP':'ISR','IF','SCP','DSC','TSC']
const dims=m=>[m==='i2v'?'Initial Spatial State Preservation':'Initial Spatial State Realization','Spatial Instruction Following','Spatial Consequence Prediction','Dynamic Spatial Consistency','Terminal State Completion']
const first='gemini-omni-flash',second='kling-v3-standard',third='minimax-h3',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const wall=[[116,35,193,70,10,165,47,144],[21,43,108,197,23,143,205,65],[42,177,132,173,67,104,30,41],[170,36,59,128,124,141,91,139],[10,16,136,51,99,71,113,35],[48,4,68,54,43,167,119,178],[23,108,196,166,45,215,130,65]]
$('#wall').innerHTML=wall.map(row=>'<div class="strip">'+row.map(i=>'<img alt="" src="'+img(cases[i].id)+'">').join('')+'</div>').join('')
const trailer=$('#trailer video'),cover=$('#trailer button')
trailer.controls=false
cover.hidden=false
function showControls(){
 cover.hidden=true
 trailer.controls=true
}
cover.onclick=()=>{
 showControls()
 trailer.focus({preventScroll:true})
 if(trailer.getBoundingClientRect().bottom>innerHeight)trailer.scrollIntoView({block:"center",behavior:reduced?"instant":"smooth"})
 trailer.play().catch(()=>{ /* The native player remains available for retry. */ })
}
trailer.addEventListener('play',showControls,{once:true})
const nav=$('.nav'),links=all('nav a')
function menu(on){nav.classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',on);$('#menu').innerHTML=icon(on?'close':'menu')}
$('#menu').onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function onScroll(){
 $('#bar').classList.toggle('solid',scrollY>60)
 $('#progress').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')'
 const active=links.filter(l=>$(l.hash).getBoundingClientRect().top<innerHeight*.32).at(-1)
 links.forEach(l=>l.classList.toggle('active',active===l))
}
addEventListener('scroll',onScroll,{passive:true});onScroll()
$('#footLinks').innerHTML=$('.resources').innerHTML
all('#footLinks a').forEach(a=>a.querySelector('span').remove())
const modal=$('#modal')
function openModal(html,wide=false){modal.classList.toggle('wide',wide);$('#detail').innerHTML=html;modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal||e.target.closest('.close'))modal.close()}
modal.onclose=()=>$('#detail').replaceChildren()
function select(title,options,chosen,cls=''){
 return '<select aria-label="'+title+'" class="'+cls+'">'+Object.entries(options).map(([k,v])=>'<option value="'+escape(k)+'" '+(k===chosen?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select>'
}
const modelList=m=>Object.fromEntries(Object.keys(DATA[m].rank).map(k=>[k,models[k]]))
function toggles(el,opts,current,cb,type='switch'){
 el.className=type
 el.innerHTML=Object.entries(opts).map(([k,v])=>'<button data-k="'+k+'" aria-pressed="'+(k===current)+'" class="'+(k===current?'on':'')+'">'+v+'</button>').join('')
 el.onclick=e=>{let b=e.target.closest('button');if(!b)return;[...el.children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});cb(b.dataset.k)}
}
function mode(q,m,cb){toggles($(q),{i2v:'I2V',t2v:'T2V'},m,cb)}
function vid(id,m,g){return 'media/'+id+'-'+g+(m==='t2v'?(g==='ltx-2.5'?'-pro-t2v':g==='wan2.6'?'-t2v':'-t2v'):'')+'.mp4'}
function video(id,m,g,controls=false){
 const path=vid(id,m,g).replace('wan2.6-t2v','wan-2.6-t2v')
 const poster=path.replace('media/','posters/').replace('.mp4','.webp')
 return '<div class="videoBox"><video aria-label="'+models[g]+' '+m.toUpperCase()+' video for case '+id+'" muted playsinline preload="none" poster="'+poster+'" '+(controls?'controls loop':'')+' data-src="'+path+'"></video>'+(controls?'':'<button class="expand" aria-label="Enlarge '+models[g]+' video">'+icon('expand')+'</button>')+'</div>'
}
const clips=new Map()
function clip(path){
 if(location.protocol==='file:')return Promise.resolve(path)
 if(!clips.has(path))clips.set(path,fetch(path).then(r=>{
  if(!r.ok)throw Error(r.status)
  return r.blob()
 }).then(b=>URL.createObjectURL(b.slice(0,b.size,'video/mp4'))).catch(()=>{clips.delete(path);return path}))
 return clips.get(path)
}
function loadVideo(v){
 return v.loadingClip??=clip(v.dataset.src).then(src=>new Promise(resolve=>{
  v.preload='auto';v.muted=true
  v.onloadeddata=v.onerror=()=>resolve()
  v.src=src;v.load()
 }))
}
const obs=new IntersectionObserver(entries=>entries.forEach(({target:v,isIntersecting:on})=>{
 v.inView=on
 if(on){loadVideo(v).then(()=>{if(!reduced&&v.inView&&v.isConnected)v.play().catch(()=>{})})}else v.pause()
}),{threshold:.3})
function watch(el){el.querySelectorAll('video[controls]').forEach(v=>obs.observe(v))}
function bars(values,labels,sel=labels.map((_,i)=>i)){
 return '<div class="bars">'+sel.map(i=>'<div class="metric" style="--c:'+colors[i]+'"><span>'+labels[i]+'</span><div class="rail"><i style="width:'+(values[i]||0)+'%"></i></div><span>'+(values[i]==null?(i===4&&values[0]!=null?'N/A':'—'):values[i].toFixed(1))+'</span></div>').join('')+'</div>'
}
function player(key){
 const box=$('#'+key),ctl=$('#'+key+'Player')
 ctl.innerHTML='<button>'+icon('play')+'Play all</button><button aria-label="Replay all">'+icon('replay')+'</button><input type="range" min="0" max="1000" value="0" aria-label="Relative video time"><output>0%</output>'
 ctl.className='player'
 const [toggle,replay,range,output]=ctl.children
 let running=false,raf=0,manual=reduced,t=0,active=false,epoch=0
 const videos=()=>[...box.querySelectorAll('video')]
 function progress(p){t=p;range.value=Math.round(p*1000);output.value=Math.round(p*100)+'%'}
 function position(p){progress(p);videos().forEach(v=>{if(v.duration)v.currentTime=p*v.duration})}
 function stop(){epoch++;running=false;cancelAnimationFrame(raf);videos().forEach(v=>v.pause());toggle.innerHTML=icon('play')+'Play all'}
 async function play(){
  const run=++epoch,vs=videos()
  if(t>=.997)position(0)
  running=true;toggle.innerHTML=icon('pause')+'Pause all'
  await Promise.all(vs.map(loadVideo))
  if(run!==epoch)return
  const duration=Math.max(...vs.map(v=>v.duration||0))
  if(!duration){stop();output.value='Unavailable';return}
  vs.forEach(v=>{if(!v.duration)return;v.playbackRate=v.duration/duration;v.currentTime=t*v.duration;v.play().catch(()=>{if(run===epoch)stop()})})
  const leader=vs.find(v=>v.duration===duration)
  function step(){if(!running)return
   const p=leader.currentTime/duration
   if(p>=.999||leader.ended){position(0);vs.forEach(v=>v.play().catch(()=>{}))}
   else {progress(p);vs.forEach(v=>{if(v.duration&&Math.abs(v.currentTime-p*v.duration)>.14)v.currentTime=p*v.duration})}
   raf=requestAnimationFrame(step)
  }
  step()
 }
 new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active){videos().forEach(loadVideo);if(!manual&&!running)play()}else stop()},{threshold:.1}).observe(box)
 toggle.onclick=()=>{manual=true;running?stop():play()}
 replay.onclick=()=>{manual=true;stop();position(0);play()}
 range.oninput=()=>{manual=true;stop();const run=epoch;position(range.value/1000);Promise.all(videos().map(loadVideo)).then(()=>{if(epoch===run)position(t)})}
 box.onclick=e=>{if(!e.target.closest('.expand')&&e.target.tagName!=='VIDEO')return
  let v=e.target.closest('.videoBox').querySelector('video');stop();openModal('<video src="'+(v.currentSrc||v.src||v.dataset.src)+'" controls autoplay muted playsinline loop></video>',true)
  $('#detail video').currentTime=v.currentTime
 }
 let resume=false
 document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=running;stop()}else if(resume&&active&&!running)play()})
 return ()=>{stop();position(0);if(active){videos().forEach(loadVideo);if(!manual)play()}}
}
function brief(c,m){return (m==='i2v'?'<img src="'+img(c.id)+'" alt="Initial scene">':'')+'<p><span class="meta">'+(m==='i2v'?'Initial image + instruction':'Scene description + instruction')+' · '+c.id+'</span>'+escape(c[m])+'</p>'}
$('#firstPrompt').innerHTML=brief(find('0145'),'i2v')
$('#duo').innerHTML=[first,second].map(k=>'<div>'+video('0145','i2v',k)+'<div class="videoTitle"><h4>'+models[k]+'</h4></div>'+bars(DATA.i2v.scores['0145'][k],names('i2v'),[1,2,4])+'</div>').join('')
player('duo')
const road=find('0031')
$('#paired').innerHTML=['i2v','t2v'].map(m=>'<article class="pair"><h4>'+(m==='i2v'?'Image-to-video':'Text-to-video')+'</h4><div class="pairInput">'+(m==='i2v'?'<img src="'+img(road.id)+'" alt="Coastal road"><p class="pairText">The input image establishes the initial view.</p>':'<p class="pairText">'+escape(road.t2v.split('The viewpoint moves')[0])+'</p>')+'</div>'+video('0031',m,first,true)+'</article>').join('')
$('#drive').innerHTML='<span class="meta">Shared intervention · Gemini Omni Flash</span>'+escape(road.i2v.split('. ').slice(2).join('. '))
watch($('#paired'))
const filterFields=['track','scene','view','skills']
$('#filters').innerHTML=filterFields.map((k,i)=>select('Filter by '+k,{'':['All motion tracks','All scenes','All perspectives','All spatial abilities'][i],...Object.fromEntries([...new Set(cases.flatMap(c=>c[k]))].sort().map(v=>[v,v]))},'')).join('')+'<button class="outline">Reset</button>'
const picks=all('#filters select')
let page=0
const feature=[23,108,59,43,170,35,121,4]
const ordered=[...new Set([...feature.map(i=>cases[i]),...cases])]
function gallery(){
 let list=ordered.filter(c=>picks.every((s,i)=>!s.value||[c[filterFields[i]]].flat().includes(s.value)))
 $('#count').textContent=list.length+' of 337 cases'
 $('#gallery').innerHTML=list.slice(page*8,page*8+8).map(c=>'<button class="sample" data-id="'+c.id+'"><img loading="lazy" src="'+img(c.id)+'" alt="'+escape(c.i2v)+'"><span>'+c.scene+'</span></button>').join('')||'<p class="empty">No matching cases. Try a different filter.</p>'
 $('#page').textContent=list.length?'Page '+(page+1)+' of '+Math.ceil(list.length/8):'0 results'
 $('#prev').disabled=page===0;$('#next').disabled=8*(page+1)>=list.length
}
$('#gallery').onclick=e=>{let c=cases.find(x=>x.id===e.target.closest('button')?.dataset.id);if(!c)return
 openModal('<span class="meta">spavobench-'+c.id+(c.paper?' · Benchmark 150':'')+'</span><h3>'+c.scene+'</h3><p>'+c.track+' · '+c.view+' · '+c.skills.join(', ')+'</p><img src="'+img(c.id)+'" alt="Input for '+c.id+'"><h4>I2V prompt</h4><p>'+escape(c.i2v)+'</p><br><h4>T2V prompt</h4><p>'+escape(c.t2v)+'</p>')
}
$('#prev').onclick=()=>{page--;gallery()};$('#next').onclick=()=>{page++;gallery()}
$('#filters').onchange=()=>{page=0;gallery()}
function reset(track=''){picks.forEach(s=>s.value='');picks[0].value=track;page=0;gallery()}
$('#filters button').onclick=()=>reset()
$('#tracks').innerHTML=['Scene Motion','View Motion','Coupled Motion'].map((k,i)=>'<button class="track" data-track="'+k+'"><img loading="lazy" alt="" src="'+img(cases[[59,121,23][i]].id)+'"><b>'+k+'</b><span>'+cases.filter(c=>c.track===k).length+' cases · '+['Subjects move','The viewpoint shifts','Both move together'][i]+'</span></button>').join('')
$('#tracks').onclick=e=>{const b=e.target.closest('button');if(b){reset(b.dataset.track);$('#explore').scrollIntoView()}}
gallery()
let evalMode='i2v',dim=2
function evaluate(){
 const m=evalMode
 all('#evalDemo video').forEach(v=>obs.unobserve(v))
 $('#evalDemo').innerHTML='<div class="row"><h3>Covering the ball</h3><div id="evalMode"></div></div><div class="evalGrid"><div>'+video('0145',m,first,true)+'<p class="dimCaption">Gemini Omni Flash · '+m.toUpperCase()+' · Final scores out of 100</p></div><div id="ruleList"></div></div>'
 mode('#evalMode',m,k=>{evalMode=k;evaluate()})
 watch($('#evalDemo'));rules()
}
function rules(){
 const m=evalMode
 $('#ruleList').innerHTML=names(m).map((k,i)=>'<button class="rule '+(i===dim?'on':'')+'" data-i="'+i+'" aria-expanded="'+(i===dim)+'" style="--c:'+['#3760b7','#007970','#7051d6','#a75c0d','#be3e65'][i]+'"><b>'+k+'</b><span>'+dims(m)[i]+'</span><strong>'+DATA[m].scores['0145'][first][i].toFixed(1)+'</strong>'+(dim===i?'<ul>'+DATA[m].rules[i].map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul>':'')+'</button>').join('')
 $('#ruleList').onclick=e=>{const b=e.target.closest('button');if(!b)return;dim=+b.dataset.i;rules();all('.rule')[dim].focus({preventScroll:true})}
}
evaluate()
$('#gapSelect').innerHTML=select('Gap by generator',modelList('i2v'),first)
function gaps(){
 const k=$('#gapSelect select').value
 $('#gaps').innerHTML=['i2v','t2v'].map(m=>{
 const r=DATA[m].rank[k]?.map(a=>a[0])
 if(!r)return '<p>T2V was not evaluated for this generator.</p>'
 const gap=r[1]-r[2]
 return '<div><div class="gapLabel"><span>'+m.toUpperCase()+' · IF − SCP</span><b>'+(gap>0?'+':'')+gap.toFixed(2)+' pts</b></div>'+bars(r,names(m),[1,2])+'</div>'
 }).join('')
}
gaps();$('#gapSelect').onchange=gaps
let rankMode='i2v',sort=5,dir=-1
function leader(){
 const m=rankMode,ci=$('#ci').checked,order=Object.keys(DATA[m].rank),cols=[...names(m),'Overall']
 $('#support').textContent='150 cases · '+(m==='i2v'?'138 shared cases for ISP, IF, SCP and DSC, 33 for TSC':'142 shared cases for ISR, IF, SCP and DSC, 28 for TSC')
 const arr=Object.entries(DATA[m].rank).sort(([a,aa],[b,bb])=>dir*(sort<0?models[a].localeCompare(models[b]):aa[sort][0]-bb[sort][0]))
 const max=cols.map((_,i)=>Math.max(...arr.map(([,v])=>v[i][0])))
 $('#board').innerHTML='<thead><tr><th>#</th>'+['Generator',...cols].map((t,j)=>'<th scope="col" aria-sort="'+(j-1===sort?(dir<0?'descending':'ascending'):'none')+'"><button data-sort="'+(j-1)+'" aria-pressed="'+(j-1===sort)+'">'+t+(j-1===sort?(dir<0?' ↓':' ↑'):'')+'</button></th>').join('')+'</tr></thead><tbody>'+arr.map(([k,v])=>'<tr><td>'+ (order.indexOf(k)+1)+'</td><td><button data-model="'+k+'">'+models[k]+'</button></td>'+v.map(([p,a,b],i)=>'<td>'+(p===max[i]?'<b>'+p.toFixed(2)+'</b>':p.toFixed(2))+(ci?'<small>['+a.toFixed(2)+', '+b.toFixed(2)+']</small>':'')+'</td>').join('')+'</tr>').join('')+'</tbody>'
}
$('#board').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.model){let k=b.dataset.model,m=rankMode,r=DATA[m].rank[k].map(x=>x[0]);openModal('<span class="meta">'+m.toUpperCase()+' · Overall '+r[5].toFixed(2)+'</span><h3>'+models[k]+'</h3>'+bars(r,names(m))+'<p>IF − SCP gap &nbsp; <strong>'+(r[1]-r[2]).toFixed(2)+' points</strong></p>');return}
 let next=+b.dataset.sort;dir=next===sort?-dir:next<0?1:-1;sort=next;leader()
}
mode('#rankMode',rankMode,k=>{rankMode=k;sort=5;dir=-1;leader()});$('#ci').onchange=leader;leader()
const tasks=['Container','Drawer','Pepper','Trophy','Coastal road','Relative speed','Room rotation'],taskTitles=['Lower the container','Open the top drawer','Cut a green pepper','Place the trophy','Drive along the coast','Pass the train','Rotate the camera']
let chosen='0245',modality='i2v',generators=[first,second,third]
const rebind=player('trio')
function examples(){
 const m=modality,opts=modelList(m)
 if(generators.some(k=>!opts[k]))generators=[first,second,third]
 $('#caseTitle').textContent=taskTitles[ids.indexOf(chosen)]
 $('#examplePrompt').innerHTML=brief(find(chosen),m)
 all('#trio video').forEach(v=>v.pause())
 $('#trio').innerHTML=generators.map((k,i)=>'<div>'+select('Generator '+(i+1),opts,k)+video(chosen,m,k)+bars(DATA[m].scores[chosen][k],names(m))+'</div>').join('')
 rebind()
 all('#trio select').forEach((el,i)=>el.onchange=()=>{
  const idx=generators.indexOf(el.value)
  if(idx>=0)generators[idx]=generators[i]
  generators[i]=el.value;examples();all('#trio select')[i].focus({preventScroll:true})
 })
}
const opts=Object.fromEntries(ids.map((id,i)=>['c'+id,tasks[i]]))
toggles($('#caseTabs'),opts,'c'+chosen,k=>{chosen=k.slice(1);examples()},'tabs')
mode('#exampleMode',modality,k=>{modality=k;examples()})
examples()
let tab='profiles',cm='i2v',compare=[second,'wan2.6']
const ink=['#7254d8','#00958b']
function radar(keys,s1,s2){
 const n=keys.length,point=(i,r)=>[245+r*Math.sin(i*2*Math.PI/n),202-r*Math.cos(i*2*Math.PI/n)]
 const poly=(v,i)=>'<polygon points="'+v.map((val,j)=>point(j,val*1.51).join(',')).join(' ')+'" stroke="'+(i===undefined?'#dcdbea':ink[i])+'" fill="'+(i===undefined?'none':ink[i])+'" fill-opacity=".12" stroke-width="'+(i===undefined?1:2.7)+'"/>'
 return '<svg class="radar" viewBox="0 0 490 400" role="img" aria-label="Two generator profiles, scored from zero at the center to 100 at the outer edge">'+[20,40,60,80,100].map(q=>poly(keys.map(()=>q))).join('')+keys.map((k,i)=>'<line x1="245" y1="202" x2="'+point(i,151)[0]+'" y2="'+point(i,151)[1]+'" stroke="#ddddee"/><text x="'+point(i,181)[0]+'" y="'+(point(i,181)[1]+5)+'" text-anchor="middle">'+k+'</text>').join('')+[s1,s2].map((v,j)=>poly(v,j)+v.map((x,i)=>'<circle cx="'+point(i,x*1.51)[0]+'" cy="'+point(i,x*1.51)[1]+'" r="4.5" fill="'+ink[j]+'"><title>'+models[compare[j]]+' · '+keys[i]+' '+x+'</title></circle>').join('')).join('')+'</svg>'
}
function chart(){
 let m=cm,data=DATA[m]
 if(!data.rank[compare[0]]||!data.rank[compare[1]])compare=[second,'wan2.6']
 if(tab==='tracks'){
  $('#chart').innerHTML='<h3>Motion track × perspective</h3><p class="chartIntro">Mean of IF, SCP and DSC (Evolution-3) across generators. Select a cell for its component scores.</p><div class="heat"><span></span><span>Egocentric</span><span>Exocentric</span>'+['Scene Motion','View Motion','Coupled Motion'].map(t=>'<span>'+t+'</span>'+['Egocentric','Exocentric'].map(p=>{
   const k=t+'-'+p,v=data.heat[k],avg=Object.values(v.values).reduce((x,y)=>x+y,0)/3
   return '<button class="cell" data-k="'+k+'" style="background:rgba(111,85,220,'+Math.min(.95,.1+(avg-56)*.09)+');color:'+(avg>62?'white':'#1d1735')+'">'+avg.toFixed(1)+'<small>'+v.n+' cases</small></button>'
  }).join('')).join('')+'</div><p class="hoverValue" aria-live="polite"></p>'
  all('.cell').forEach(b=>b.onfocus=b.onmouseenter=b.onclick=()=>{const k=b.dataset.k;$('.hoverValue').textContent=k.replace('-',' · ')+'     '+Object.entries(data.heat[k].values).map(([d,v])=>d+' '+v.toFixed(1)).join('    ·    ')})
  $('.cell').click();return
 }
 let skills=tab==='abilities'
 let labels=skills?Object.keys(data.ability.All):dims(m)
 let abbr=skills?['DT','RSR','RCM','TC','VG','VO']:names(m)
 let [a,b]=compare.map(k=>skills?labels.map(l=>data.ability[k][l]):data.rank[k].slice(0,5).map(v=>v[0]))
 $('#chart').innerHTML='<div class="chartGrid">'+radar(abbr,a,b)+'<div><h3>'+(skills?'Six spatial abilities':'Five evaluation dimensions')+'</h3><p class="chartIntro">'+(skills?'Each value averages IF, SCP and DSC for cases annotated with that ability.':'Each axis runs from 0 at the center to 100 at the edge.')+'</p><div class="series">'+compare.map((k,i)=>'<label style="color:'+ink[i]+'">Model '+(i+1)+select('Comparison model '+(i+1),modelList(m),k)+'</label>').join('')+'</div>'+labels.map((l,i)=>'<div class="radRow"><div>'+abbr[i]+' · '+l+'</div><span style="color:'+ink[0]+'">'+a[i].toFixed(1)+'</span><span style="color:'+ink[1]+'">'+b[i].toFixed(1)+'</span></div>').join('')+'</div></div>'
 all('.series select').forEach((el,i)=>el.onchange=()=>{if(compare[1-i]===el.value)compare[1-i]=compare[i];compare[i]=el.value;chart()})
}
toggles($('#chartTabs'),{profiles:'Dimensions',abilities:'Abilities',tracks:'Motion tracks'},tab,k=>{tab=k;chart()},'tabs')
mode('#chartMode',cm,k=>{cm=k;chart()});chart()
$('#errors').innerHTML=[['I2V · SCP',.952,.835],['I2V · DSC',1.020,.836],['T2V · SCP',.805,.718],['T2V · DSC',.804,.739]].map(([l,a,b])=>'<div><strong>'+l+'</strong>'+[a,b].map((v,i)=>'<div class="metric" aria-label="'+(i?'Calibrated':'Raw')+'"><div class="rail"><i style="--c:'+(i?'#6950d7':'#9ea4ba')+';width:'+v/1.1*100+'%"></i></div><span>'+v.toFixed(3)+'</span></div>').join('')+'</div>').join('')
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#bib').textContent);$('#copy').textContent='Copied';setTimeout(()=>$('#copy').innerHTML=icon('copy')+'Copy BibTeX',1800)}
 catch{const r=document.createRange();r.selectNodeContents($('#bib'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='Select & copy'}
}
if(!reduced){
 const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('fade');reveal.unobserve(e.target)}}))
 all('.intro,.sectionHead,.panel').forEach(e=>reveal.observe(e))
}
