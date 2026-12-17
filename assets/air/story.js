const byId = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const menus = byId('contents');
document.addEventListener('click', e => {
  if (!menus.contains(e.target) || e.target.closest('a')) menus.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menus.open) {
    menus.open = false;
    menus.querySelector('summary').focus();
  }
});

function tabs(key,draw) {
  const buttons = document.querySelectorAll('[data-'+key+']');
  buttons.forEach(button => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed',b===button));
    draw(Number(button.dataset[key]));
  });
  draw(0);
}
tabs('view',i=>{
  byId('portland').classList.toggle('closeup',i===1);
  byId('map-caption').textContent=i===0
    ? 'The arrow follows the prevailing wind. Green shows the upwind part of Northampton County. Almost all of the striped downwind wedge falls outside the county.'
    : 'The Delaware River (blue) marks the state border. The dotted line measures the straight-line distance between the plant and the Columbia air monitor.';
});
// Table 1, panels C, A and B. Fill five dots per column, left to right.
const comparisons=[
  {border:'both borders',coal:34.82,gas:25.04,expected:25,copy:byId('wind-result').textContent},
  {border:'the county line',coal:56.81,gas:49.44,expected:50,copy:'For the county alone, we’d expect half the plants to fit the pattern. Natural gas was close to half. Coal was nearly seven percentage points above it.'},
  {border:'the state line',coal:53.89,gas:45.77,expected:50,copy:'At the state line, the benchmark is half. Coal plants came in about four percentage points above it. Gas plants came in about four points below.'}
];
const samples=document.querySelector('.samples');
for(const field of samples.querySelectorAll('.plant-field')){
  for(let i=0;i<100;i++){
    const dot=document.createElement('i');
    dot.style.setProperty('--delay',i*13+'ms');
    field.append(dot);
  }
}
tabs('area',i=>{
  const result=comparisons[i];
  byId('wind-heading').textContent='How often did the pattern hold at '+result.border+'?';
  byId('wind-result').textContent=result.copy;
  byId('wind-key').textContent='The dashed line marks the '+result.expected+'% expected if wind played no role.';
  samples.style.setProperty('--expected',result.expected+'%');
  for(const fuel of ['coal','gas']){
    const share=result[fuel];
    byId(fuel).value=share.toFixed(1)+'%';
    [...samples.querySelectorAll('.'+fuel+' i')].forEach((dot,k)=>{
      dot.classList.toggle('filled',k<Math.round(share));
    });
  }
});
// National inventories and all-site monitor medians use different definitions.
// Each line is indexed to its own 1990 level, so units never mix on one axis.
const annual=JSON.parse(byId('annual').textContent);
const pollutants=[
  ['Sulfur dioxide','Nitrogen oxides','Carbon monoxide','Direct PM₁₀','Direct PM₂.₅'],
  ['Sulfur dioxide','Nitrogen dioxide','Carbon monoxide','PM₁₀','Ozone']
];
let selectedPollutant=0;
const symbols=[['SO₂','NOₓ','CO','PM₁₀','PM₂.₅'],['SO₂','NO₂','CO','PM₁₀','O₃']];
const legend=byId('legend');
function formatChange(index){
  const delta=Math.round(index-100);
  return (delta<0?'−':delta>0?'+':'')+Math.abs(delta)+'%';
}
const seriesButtons=Array.from({length:5},(_,i)=>{
  const button=document.createElement('button');
  button.append(document.createElement('span'),document.createElement('strong'));
  button.onclick=()=>{
    stopTrend();
    selectedPollutant=i;
    showPollutant();
  };
  legend.append(button);
  return button;
});
const yearSlider=byId('trend-year');
const plot=byId('trend-plot');
let seriesIndex=0;
const px=n=>80+620*n/35;
const py=index=>294-2.2*index;
const traces=annual.map(group=>group.map(row=>{
  const index=row.map(value=>100*value/row[0]);
  return {index,path:index.map((v,i)=>(i?'L':'M')+px(i).toFixed(1)+' '+py(v).toFixed(1)).join('')};
}));
function seekYear(){
  const n=Number(yearSlider.value)-1990;
  const x=px(n);
  const value=traces[seriesIndex][selectedPollutant].index[n];
  byId('change').value=formatChange(value);
  seriesButtons.forEach((button,i)=>{
    const change=formatChange(traces[seriesIndex][i].index[n]);
    button.lastChild.textContent=change;
    button.setAttribute('aria-label',pollutants[seriesIndex][i]+', '+change);
  });
  byId('selected-year').value=yearSlider.value;
  moveTip(x,py(value));
  yearSlider.setAttribute('aria-valuetext',yearSlider.value+', '+byId('change').value+' versus 1990');
}
function moveTip(x,y){
  byId('extent').setAttribute('width',x);
  byId('point').setAttribute('cx',x);
  byId('point').setAttribute('cy',y);
  for(const attr of ['x1','x2']) byId('marker').setAttribute(attr,x);
}
function showPollutant(){
  const active=selectedPollutant;
  byId('pollutant').textContent=pollutants[seriesIndex][active];
  seriesButtons.forEach((button,i)=>{
    button.firstChild.textContent=symbols[seriesIndex][i];
    button.setAttribute('aria-pressed',i===active);
  });
  const lines=traces[seriesIndex];
  byId('context').innerHTML=lines.map(({path},i)=>
    '<path d="'+path+'" stroke="'+(i===active?'#d3b273':'#9bcabc')+'" stroke-width="2.3" opacity=".46"/>').join('');
  byId('trend-line').setAttribute('d',lines[active].path);
  byId('area-fill').setAttribute('d',lines[active].path+'L700 294H80Z');
  byId('metric').textContent=seriesIndex?'Median across monitoring sites':'US annual emissions';
  byId('chart-note').textContent='1990 = 100. '+(seriesIndex?
    'EPA all-site medians. Reporting sites vary by year. See sources for EPA’s separate national summary.':
    'EPA national inventory. Particle totals exclude miscellaneous sources.');
  seekYear();
}
// Play once when the plot becomes visible. The page never waits for playback.
const playback=byId('play-trend');
let trendFrame=0;
let started=false;
function stopTrend(){
  cancelAnimationFrame(trendFrame);
  if(trendFrame) seekYear();
  trendFrame=0;
  playback.textContent=yearSlider.value==='2025'?'↻ Replay':'▷ Play';
}
function playTrend(){
  started=true;
  if(yearSlider.value==='2025') yearSlider.value=1990;
  const first=Number(yearSlider.value);
  const start=performance.now();
  playback.textContent='Ⅱ Pause';
  function tick(now){
    const position=Math.min(2025,first+(now-start)/125);
    const year=Math.floor(position);
    if(yearSlider.value!==String(year)){
      yearSlider.value=year;
      seekYear();
    }
    if(year===2025){
      stopTrend();
      return;
    }
    // Interpolate the moving tip only. The readout uses actual annual data.
    const values=traces[seriesIndex][selectedPollutant].index;
    const n=year-1990;
    const v=values[n]+(values[n+1]-values[n])*(position-year);
    moveTip(px(position-1990),py(v));
    trendFrame=requestAnimationFrame(tick);
  }
  seekYear();
  trendFrame=requestAnimationFrame(tick);
}
tabs('series',i=>{
  stopTrend();
  seriesIndex=i;
  selectedPollutant=0;
  showPollutant();
});
playback.onclick=()=>trendFrame?stopTrend():playTrend();
yearSlider.oninput=()=>{started=true;stopTrend();seekYear();};
function playOnView(target,play,hasStarted){
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio<0.45) return;
    observer.disconnect();
    if(!hasStarted() && !reduce.matches && !reading) play();
  },{threshold:0.45});
  observer.observe(target);
}
playOnView(plot,playTrend,()=>started);
playOnView(samples,()=>samples.classList.add('counting'),()=>false);
const hour = byId('hour');
const ctx = byId('dots').getContext('2d');
let data;
// Mark positions are illustrative. At each hour the number in each region
// matches the paper's weighted shares to the nearest 0.1 percentage point.
const particles = Array.from({length:1000},(_,i)=>({
  u:(i*.61803398875)%1, v:(i*.41421356237)%1, phase:i*2.39
}));
let animation;
function paintDots(county, state) {
  cancelAnimationFrame(animation);
  const start=performance.now();
  const groups=[Math.round(10*state),Math.round(10*county)];
  const time=Number(hour.value);
  const colors=['#faf6ee','#f7c467','#ff9866'];
  for(const [i,d] of particles.entries()){
    const group=i<groups[0]?2:i<groups[1]?1:0;
    const x=[50,315,650][group]+d.u*[time?225:92,300,328][group];
    const y=248+Math.sin(x*.009)*42+(d.v-.5)*(time?135+x*.14:96);
    d.fromX=d.x ?? x;
    d.fromY=d.y ?? y;
    d.toX=x;
    d.toY=y;
  }
  function frame(now) {
    const t=reduce.matches?1:clamp((now-start)/650);
    ctx.clearRect(0,0,1000,420);
    ctx.font=innerWidth<850?'bold 42px Inter, sans-serif':'30px Inter, sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle='#faf6ee';
    ctx.fillText('County',145,43);
    ctx.fillText('In state',465,43);
    ctx.fillText('Out of state',815,43);
    ctx.strokeStyle='#e7f4d89c';
    ctx.lineWidth=2;
    ctx.setLineDash([9,9]);
    for(const x of [295,635]){
      ctx.beginPath();
      ctx.moveTo(x,58);
      ctx.lineTo(x,417);
      ctx.stroke();
    }
    for(const d of particles){
      const k=smooth(t+(d.u-.5)*t*(1-t));
      d.x=d.fromX+(d.toX-d.fromX)*k;
      d.y=d.fromY+(d.toY-d.fromY)*k+Math.sin(k*Math.PI)*Math.sin(d.phase)*26;
      ctx.fillStyle=colors[d.x<295?0:d.x<635?1:2];
      ctx.beginPath();
      ctx.arc(d.x,d.y,4.1,0,2*Math.PI);
      ctx.fill();
    }
    if(t<1) animation=requestAnimationFrame(frame);
  }
  frame(start);
}
function drawHours() {
  if (!data) return;
  const t = Number(hour.value);
  const result = data[byId('month').value+byId('weight').value];
  const county = result.county[t], state = result.state[t];
  byId('time').value = '0'+t+':00';
  byId('county').value = county.toFixed(1)+'%';
  byId('state').value = state.toFixed(1)+'%';
  paintDots(county, state);
}
const hourButton=byId('play-hours');
let hourTimer=null;
let hoursStarted=false;
function stopHours(){
  clearInterval(hourTimer);
  hourTimer=null;
  hourButton.textContent=hour.value==='6'?'↻ Replay':'▷ Play';
}
function playHours(){
  hoursStarted=true;
  if(hour.value==='6'){
    hour.value=0;
    drawHours();
  }
  hourButton.textContent='Ⅱ Pause';
  hourTimer=setInterval(()=>{
    hour.stepUp();
    drawHours();
    if(hour.value==='6') stopHours();
  },1100);
}
hourButton.onclick=()=>hourTimer===null?playHours():stopHours();
hour.oninput=()=>{
  hoursStarted=true;
  stopHours();
  drawHours();
};
for(const id of ['month','weight']) byId(id).onchange=drawHours;
const place = byId('place');
const season = byId('season');
const map = byId('map');
const colors = ['#103e32','#639680','#f4d687','#d37737','#8f2918'];
function shade(value) {
  const pos = value/25;
  const i = Math.min(Math.floor(pos),3);
  const rgb = [1,3,5].map(start => {
    const channel = index => parseInt(colors[index].slice(start,start+2),16);
    return Math.round(channel(i)+(pos-i)*(channel(i+1)-channel(i)));
  });
  return 'rgb('+rgb.join(',')+')';
}
function drawMap() {
  const values = data[season.value+'so2'].imports;
  for(const path of map.querySelectorAll('path')) {
    const code = path.dataset.code;
    path.setAttribute('fill',shade(values[code]));
    path.classList.toggle('active',code===place.value);
  }
  map.append(map.querySelector('.active'));
  byId('destination').textContent = place.selectedOptions[0].text+' · '+values[place.value].toFixed(1)+'% from out of state';
}
async function loadData() {
  const [transport,states] = await Promise.all(['transport','states'].map(async name => {
    const response = await fetch('/air/'+name+'.json');
    if (!response.ok) throw Error(response.status);
    return response.json();
  }));
  data = transport;
  const entries = Object.entries(states).sort((a,b)=>a[1][0].localeCompare(b[1][0]));
  for (const [code,[name,d]] of entries) {
    place.add(new Option(name,code));
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    path.dataset.code = code;
    path.onclick = () => { place.value=code; drawMap(); };
    map.append(path);
  }
  place.value = '34';
  place.onchange = season.onchange = drawMap;
  drawMap();
  if(reduce.matches || reading) hour.value=6;
  drawHours();
  hourButton.disabled=false;
  stopHours();
  playOnView(byId('dots'),playHours,()=>hoursStarted);
}
loadData().catch(error => {
  console.error(error);
  byId('destination').textContent='Map unavailable. See replication files below.';
  byId('time').textContent='Data unavailable';
});

// Keep normal document scrolling, including anchors, history and keyboard navigation.
const one = selector => document.querySelector(selector);
const chapters = [...document.querySelectorAll('main section,footer')];
const links = [...document.querySelectorAll('nav a')];
const clamp = n => Math.min(1,Math.max(0,n));
const smooth = x => clamp(x)**2*(3-2*clamp(x));
const mode = byId('mode');
let reading = reduce.matches;

const reels = [];

function reel(selector, travel, draw, cards=[], host=null) {
  const scene = one(selector);
  const wrap = document.createElement('div');

  wrap.className='reel';
  scene.before(wrap);
  wrap.append(scene);
  const stop = index => {
    const scroll = wrap.offsetHeight-scene.offsetHeight;
    scrollTo({top:scrollY+wrap.getBoundingClientRect().top-60+scroll*index/(cards.length-1),
      behavior:reduce.matches?'instant':'smooth'});
  };
  const cues = document.createElement('div');
  cues.className='cues';
  const position = document.createElement('span');
  cards.forEach((card,i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',card.querySelector('h2,b')?.textContent || 'Step '+(i+1));
    button.onclick=()=>stop(i);
    cues.append(button);
  });
  cues.append(position);
  if (host) host.append(cues);
  let active = -1;
  let previous;
  function update(progress) {
    if (progress === previous) return;
    previous=progress;
    const index = Math.round(progress*(cards.length-1));
    if (active!==index) {
      active=index;
      cards.forEach((card,i)=>{
        card.classList.toggle('active',i===index);
        card.classList.toggle('past',i<index);
        cues.children[i].setAttribute('aria-current',i===index?'step':'false');
      });
      position.textContent=(index+1)+' / '+cards.length;
    }
    draw(progress,index);
  }
  reels.push({scene,wrap,travel,update,reset:()=>{previous=undefined;}});
  return stop;
}

const headline=one('.headline'), question=one('.question'), border=one('.border');
reel('.cover',1.05,p=>{
  headline.style.opacity=1-smooth(p/.38);
  headline.style.transform='translateY('+(-55*p)+'px)';
  headline.inert=p>.35;
  question.style.opacity=smooth((p-.28)/.36);
  question.style.transform='translateY('+(40*(1-smooth(p/.7)))+'px)';
  border.style.clipPath='inset(0 0 '+(100-100*smooth(p/.8))+'% 0)';
  one('.panorama').style.transform='scale('+(1+.1*p)+')';
});

const dates=[...document.querySelectorAll('[data-year]')];
reel('#ch1',.95,(p,i)=>{
  byId('year').textContent=dates[i].dataset.year;
  one('.fog').style.opacity=1-smooth(p);
  one('.plate img').style.transform='scale('+(1.22-.22*p)+')';
},dates,one('#ch1 .steps'));

// Preserve calendar spacing even on days without a reading.
const peaks = JSON.parse(byId('daily').textContent);
const deadline = (Date.UTC(2014,5,1)-Date.UTC(2013,0,1))/86400000;
const spikes = byId('spikes');
const paths = ['', ''];
peaks.forEach((value, day) => {
  if(value === null) return;
  const x = 45 + (day + .5)*543/peaks.length;
  paths[day < deadline ? 0 : 1] += 'M'+x.toFixed(2)+' 304v'+(-2*value);
});
paths.forEach((path,i)=>spikes.children[i].setAttribute('d',path));
playOnView(byId('peaks'),()=>spikes.animate(
  [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
  {duration:1700,easing:'ease-out'}
),()=>false);

function layout() {
  if(reading && hourTimer!==null){stopHours();hour.value=6;drawHours();}
  if(reading && trendFrame){yearSlider.value=2025;stopTrend();}
  mode.hidden=false;
  mode.textContent=reading?'Scroll story':(innerWidth<500?'Article':'Read as article');
  const animate=!reading && innerHeight>=605;
  for(const {wrap,scene,travel,reset} of reels) {
    reset();
    wrap.classList.toggle('playing',animate);
    wrap.style.setProperty('--travel',travel*innerHeight+'px');
    scene.classList.toggle('scene',animate);
  }
  // Restore normal flow if zoomed text or short windows need more room.
  for(const {scene,wrap} of reels) {
    if(!animate || (!scene.matches('.cover') && scene.scrollHeight>scene.clientHeight+3)) {
      wrap.classList.remove('playing');
      scene.classList.remove('scene');
      if(scene.matches('.cover')) {
        headline.inert=false;
        for(const el of [headline,one('.panorama')]) el.removeAttribute('style');
      }
      if(scene.id==='ch1') one('.plate img').removeAttribute('style');
    }
  }
  scrollStory();
}
function activeChapter(){
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-1) return chapters.length-1;
  return chapters.findLastIndex(el => (el.closest('.reel')||el).getBoundingClientRect().top <= innerHeight*.38);
}
function scrollStory() {
  const index=activeChapter();
  const title=index<0?'Visual essay':links[index].textContent;
  if(byId('current').textContent!==title) byId('current').textContent=title;
  byId('progress').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%';
  for(const {scene,wrap,update} of reels) {
    const box=wrap.getBoundingClientRect();
    if(!wrap.classList.contains('playing')) {
      if(scene.id==='ch1') {
        const active=Math.max(0,dates.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.62));
        byId('year').textContent=dates[active].dataset.year;
        one('.fog').style.opacity=1-active;
      }
      continue;
    }
    update(clamp((60-box.top)/(box.height-scene.offsetHeight)));
  }
}
mode.onclick=()=>{
  const target=chapters[activeChapter()];
  reading=!reading;
  layout();
  if(target) (target.closest('.reel')||target).scrollIntoView();
  else scrollTo(0,0);
};
for(const [i,link] of links.entries()){
  link.addEventListener('click',e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null,'',link.hash);
    (chapters[i].closest('.reel')||chapters[i]).scrollIntoView();
  });
}
document.addEventListener('toggle',scrollStory,true);
addEventListener('scroll',scrollStory,{passive:true});
addEventListener('resize',layout);
reduce.addEventListener('change',()=>{reading=reduce.matches;layout();});
layout();
document.fonts.ready.then(layout);
