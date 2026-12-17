const id=key=>document.getElementById(key);
const all=selector=>Array.from(document.querySelectorAll(selector));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>n.toLocaleString('en-US');
const links=all('nav a');
const chapters=links.map(a=>document.querySelector(a.hash));
function scrollStory(){
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-1;
  const index=bottom?chapters.length-1:chapters.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.38);
  const title=links[index]?.textContent||'Visual essay';
  if(id('current').textContent!==title) id('current').textContent=title;
  id('progress').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%';
}
document.addEventListener('click',e=>{if(!e.target.closest('#menu summary')) id('menu').open=false;});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && id('menu').open){
    id('menu').open=false;
    id('menu').querySelector('summary').focus();
  }
});
addEventListener('scroll',scrollStory,{passive:true});
addEventListener('resize',scrollStory);
document.addEventListener('toggle',scrollStory,true);
scrollStory();
// Table 1. Total, electricity, gas, fuel oil in lb CO2, then annual electricity use in MWh.
const cities={
  'Honolulu':[14240,14240,0,0,9.36],
  'Oxnard':[14670,8210,6190,270,10.26],
  'Riverside':[16370,9760,6330,270,12.21],
  'San Diego':[16710,9630,6750,330,12.04],
  'Los Angeles':[17140,10210,6730,200,12.76],
  'Sacramento':[17960,9780,7720,470,12.23],
  'Baton Rouge':[26560,21720,4410,430,20.98],
  'Birmingham':[26860,20860,5790,210,20.15],
  'Jacksonville':[26900,26220,620,60,25.92],
  'New Orleans':[27150,22130,4610,410,21.38],
  'Pittsburgh':[27410,12970,12020,2430,11.73],
  'Houston':[27510,23250,4120,130,22.92],
  'Tulsa':[40210,27460,12470,280,21.6],
  'Oklahoma City':[41590,29500,11810,270,23.21],
  'Indianapolis':[43670,20180,23200,300,18.26],
  'Memphis':[43810,33020,10560,230,31.89],
  'Omaha':[45490,27870,17310,310,22.84],
  'Milwaukee':[46190,24010,21840,340,21.72]
};
const pair=[id('city0'),id('city1')];
function duration(months){
  const years=Math.floor(months/12),left=months%12;
  return [years+' year'+(years>1?'s':''),left?left+' month'+(left>1?'s':''):''].filter(Boolean).join(' and ');
}
function compare(){
  const names=pair.map(el=>el.value);
  names.forEach((name,i)=>{
    const values=cities[name];
    id('total'+i).textContent=fmt(values[0]);
    id('name'+i).textContent=name;
    values.slice(1,4).forEach((value,k)=>id((i?'b':'a')+k).textContent=fmt(value));
  });
  const [higher,lower]=names.sort((a,b)=>cities[b][0]-cities[a][0]);
  const ratio=cities[higher][0]/cities[lower][0];
  const months=Math.round(12*ratio);
  const same=higher===lower;
  const close=ratio<1.1;
  id('ratio').textContent=same?'Same city':close?((ratio-1)*100).toFixed(1)+'% more':ratio.toFixed(1)+'×';
  id('difference').textContent=same?'Choose another city to compare footprints.':
    close?'A household in '+higher+' emits slightly more CO₂ each year than a comparable household in '+lower+'.':
    'One year of home energy use in '+higher+' produces about as much CO₂ as '+duration(months)+' in '+lower+'.';
  id('calendar').hidden=id('monthNote').hidden=same;
  const columns=close?Math.ceil(12*ratio):months;
  all('.monthRow').forEach((row,i)=>{
    const count=i?months:12;
    row.querySelector('span').textContent=i?lower:higher;
    row.querySelector('b').textContent=(i && close?(12*ratio).toFixed(2):count)+' months';
    const track=row.querySelector('.months');
    track.style.setProperty('--months',columns);
    track.innerHTML=Array.from({length:i && close?Math.ceil(12*ratio):count},(_,j)=>'<i style="--j:'+j+'"></i>').join('');
    if(i && close && !same) track.lastElementChild.style.width=(100*(12*ratio%1))+'%';
  });
}
pair.forEach((el,i)=>{
  Object.keys(cities).sort().forEach(name=>el.add(new Option(name)));
  el.value=i?'Los Angeles':'Oklahoma City';
  el.onchange=compare;
});
compare();

const grids=[id('baseGrid'),id('otherGrid')];
// NOAA 1991–2020 normals. State, USW000 station suffix, monthly mean daily high (°F).
const weather={"Honolulu": ["HI", "22521", [80.5, 80.5, 81.2, 83.1, 84.8, 86.9, 88.1, 88.8, 88.4, 86.9, 84.1, 81.8]],
  "Oxnard": ["CA", "93110", [65.9, 65.4, 65.6, 66.6, 68.0, 69.5, 72.9, 73.5, 73.5, 73.5, 70.0, 65.9]],
  "Riverside": ["CA", "03171", [67.7, 67.9, 72.1, 75.9, 79.9, 86.7, 93.3, 94.9, 91.3, 82.7, 74.5, 66.8]],
  "San Diego": ["CA", "23188", [66.4, 66.2, 67.0, 68.8, 69.5, 71.7, 75.3, 77.3, 77.2, 74.6, 70.7, 66.0]],
  "Los Angeles": ["CA", "23174", [66.3, 65.6, 66.1, 68.1, 69.5, 72.0, 75.1, 76.7, 76.5, 74.4, 70.9, 66.1]],
  "Sacramento": ["CA", "23232", [56.0, 61.3, 66.3, 72.1, 80.3, 87.9, 92.6, 91.9, 88.5, 78.8, 65.0, 56.0]],
  "Baton Rouge": ["LA", "13970", [62.3, 66.6, 73.0, 79.1, 85.8, 90.5, 91.9, 92.2, 88.7, 80.9, 71.0, 64.3]],
  "Birmingham": ["AL", "13876", [54.5, 59.1, 67.1, 75.0, 82.0, 88.1, 91.0, 90.6, 85.9, 76.0, 65.0, 56.9]],
  "Jacksonville": ["FL", "13889", [65.5, 68.9, 74.3, 79.8, 85.9, 89.9, 91.9, 90.8, 87.2, 80.9, 73.2, 67.5]],
  "New Orleans": ["LA", "12916", [62.5, 66.4, 72.3, 78.5, 85.3, 90.0, 91.4, 91.3, 88.1, 80.6, 71.2, 64.8]],
  "Pittsburgh": ["PA", "94823", [36.3, 39.6, 49.1, 62.4, 71.9, 79.4, 82.9, 81.7, 75.1, 63.1, 50.9, 40.6]],
  "Houston": ["TX", "12960", [63.8, 67.8, 74.0, 80.1, 86.9, 92.3, 94.5, 94.9, 90.4, 82.8, 72.6, 65.3]],
  "Tulsa": ["OK", "13968", [48.9, 54.0, 63.3, 72.1, 79.7, 88.4, 93.6, 93.0, 84.8, 73.6, 61.4, 50.9]],
  "Oklahoma City": ["OK", "13967", [49.3, 53.8, 62.9, 71.1, 78.9, 87.5, 93.1, 92.2, 83.9, 72.8, 60.7, 50.4]],
  "Indianapolis": ["IN", "93819", [36.1, 40.8, 51.9, 63.9, 73.4, 82.0, 85.2, 84.3, 78.2, 65.6, 51.8, 40.4]],
  "Memphis": ["TN", "13893", [50.9, 55.5, 64.2, 73.4, 81.7, 89.4, 91.9, 91.5, 86.0, 75.1, 62.6, 53.4]],
  "Omaha": ["NE", "14942", [33.6, 38.6, 52.1, 64.1, 74.6, 84.4, 88.1, 85.8, 79.1, 65.5, 50.3, 37.7]],
  "Milwaukee": ["WI", "14839", [30.9, 34.2, 44.2, 54.7, 66.5, 76.8, 81.9, 80.3, 73.5, 61.3, 47.8, 36.1]]};
// EIA generation_monthly.xlsx, 2017_Final. Monthly net MWh excluding pumped storage.
// January to December, each row in source order. Other includes nuclear and oil.
const generation={"HI": [[111583, 66069, 0, 622309], [112906, 92844, 0, 511904], [126845, 128392, 0, 581931], [123775, 107900, 0, 570482], [125263, 127511, 0, 568449], [111045, 112738, 0, 591232], [107304, 129743, 0, 603574], [107819, 129696, 0, 625266], [111080, 126249, 0, 623258], [122970, 119419, 0, 633476], [113105, 119051, 0, 555825], [114805, 116110, 0, 561036]],
  "CA": [[7014177, 26516, 7918942, 1791962], [6669823, 24752, 5754041, 1695595], [8947978, 27062, 4777680, 1759111], [9165964, 19338, 4232535, 1622001], [10791443, 14415, 5253456, 1048289], [10510812, 26829, 7155282, 1158471], [9972181, 23126, 9635918, 1842200], [9545050, 24787, 11040843, 1891197], [7907898, 25576, 9028849, 1828999], [6383505, 25834, 8436323, 1863863], [5036140, 25513, 7329766, 1820469], [4962094, 27344, 7786522, 1868592]],
  "LA": [[307752, 1389110, 4270851, 2170554], [271291, 1013776, 4073601, 1369343], [314728, 615551, 4578399, 1891077], [313919, 536419, 4915570, 1425858], [339092, 1209933, 5201821, 1402656], [312324, 1356511, 5368047, 1931876], [319926, 1338012, 5859557, 1873519], [313307, 1065840, 5526745, 2135431], [284957, 1147898, 5134710, 2133285], [281457, 803344, 5000960, 1978547], [284973, 787735, 4126882, 2210299], [303558, 1051797, 4943949, 2232469]],
  "AL": [[1158827, 2527289, 3562923, 3687508], [988668, 2520731, 3250106, 3161022], [1174563, 2470247, 4477866, 2992877], [1156297, 2190994, 4201715, 3656563], [1324786, 2529903, 4242368, 3791955], [1210010, 2891397, 4409435, 3624695], [1096656, 3649814, 5672936, 3746433], [972357, 3220927, 5460155, 3677013], [871824, 2164665, 4761151, 3663929], [847324, 2455850, 4271832, 3456662], [1004032, 2070116, 4347831, 3371786], [1038327, 2748469, 4325343, 3866070]],
  "FL": [[526053, 3284785, 11017613, 3129897], [472718, 2746337, 10329832, 2452277], [526035, 3120409, 11868268, 2195484], [549638, 3239924, 12343759, 2437563], [540981, 3221032, 14677236, 3093843], [464153, 3604450, 14512484, 3072703], [472841, 3866480, 16632140, 3094961], [471053, 3472987, 17225373, 3133499], [440470, 2796140, 14965185, 2708411], [494712, 3322241, 14519682, 2444413], [539420, 2392726, 11495554, 2767367], [605841, 2445250, 11517462, 3161748]],
  "PA": [[779702, 4395041, 5814376, 7762830], [760439, 3356983, 5458842, 6956076], [868353, 4370774, 5431746, 6827272], [797236, 3359029, 4471377, 6360747], [801599, 4054075, 4745513, 6285425], [753817, 4113358, 6029474, 7262062], [715418, 4876145, 7788294, 7501952], [674580, 4117508, 7486558, 7424042], [695175, 2953760, 6979077, 6865851], [780050, 2743884, 6868659, 6654631], [794782, 3789318, 5536774, 7159369], [800500, 5504395, 5892757, 7824965]],
  "TX": [[6183125, 11555577, 13501253, 4083320], [6131316, 8360471, 11951519, 3675536], [7526327, 8308653, 14143387, 3541023], [7369608, 9711861, 14099329, 2094241], [6789274, 11369751, 16118911, 3824485], [5323160, 12738322, 20904220, 3089330], [4974437, 13906266, 25948990, 3121827], [4122393, 13408321, 24326119, 3628814], [5129067, 12355073, 17806488, 3753479], [6403227, 10516261, 15725220, 3326494], [6245337, 10947720, 13064002, 3546627], [5691814, 11470083, 16922558, 4059751]],
  "OK": [[2158846, 1895225, 2040279, 3036], [2270343, 1289856, 1455038, 2787], [2685525, 1294529, 1704502, 4387], [2530798, 778098, 2282632, 2055], [2122601, 970422, 2400688, 5455], [2172370, 1562292, 3130324, 7913], [1669161, 1750233, 4467082, 6651], [1151904, 1926836, 3593539, 6577], [2003436, 1970609, 2671993, 4877], [2712255, 1397159, 2124720, 4236], [2200246, 1315827, 1849038, 8331], [2288879, 1216769, 2730735, 8164]],
  "IN": [[556363, 7278337, 1500242, 228897], [569031, 5548775, 1366354, 211396], [614353, 5429225, 1751078, 226294], [600729, 4700243, 1204805, 202273], [524591, 4846765, 879423, 187280], [447710, 6195822, 1390859, 181392], [276172, 7595100, 1726088, 185359], [265591, 6970501, 1578934, 223129], [317949, 5178047, 1521470, 192138], [604069, 5984317, 1435556, 211449], [665693, 5521296, 1534421, 175021], [704295, 7136528, 2086687, 197767]],
  "TN": [[880476, 2653216, 710119, 3073568], [795902, 1517576, 778687, 3176336], [988882, 1432719, 1182768, 2752523], [955819, 1773608, 917919, 1521372], [1012132, 2367145, 407523, 1432777], [990143, 2894911, 954730, 2246504], [830827, 3355302, 1099558, 2519457], [700344, 3091583, 983935, 3194205], [645836, 2295091, 846655, 3319020], [578468, 1843694, 775448, 3085316], [638670, 1550225, 694159, 2523116], [756975, 2940213, 916861, 3130061]],
  "NE": [[556897, 2087819, 26703, 600851], [580471, 1750832, 17276, 535976], [608154, 1549409, 33998, 594871], [591807, 1082639, 37869, 573453], [666535, 1272489, 29565, 549498], [513252, 1898675, 59821, 566773], [447478, 2382797, 162521, 575972], [361582, 2306057, 105972, 581633], [489619, 1829011, 54626, 569876], [641505, 1475792, 40357, 598881], [573149, 1671027, 28783, 568160], [655238, 1867016, 31865, 602434]],
  "WI": [[540719, 3443540, 948614, 908974], [516481, 2959751, 883206, 813461], [548817, 2484409, 1266983, 687876], [488448, 2191324, 577297, 608639], [448742, 2243340, 542607, 911237], [441819, 3260069, 1036866, 884313], [391653, 3815808, 1668446, 901696], [389027, 3209817, 1506018, 896910], [382729, 2777027, 1316987, 864129], [517038, 2921536, 1302870, 550461], [563508, 3114722, 1179201, 872685], [550312, 3430878, 1426591, 919750]]};
const months='January February March April May June July August September October November December'.split(' ');
const sources=['Renewables','Coal','Gas','Other'];
const lines=['#8cddc8','#ffbd56'];
const x=i=>25+50*i;
const y=t=>10+(100-t)*2;
let month=6;
function showMonth(i){
  month=i;
  id('monthTitle').textContent=months[i]+' · Average daily high';
  all('#weatherMonths button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  let marks='<path d="M'+x(i)+' 0v180" stroke="#ffffff88" stroke-dasharray="3 5"/>';
  grids.forEach((el,k)=>{
    const t=weather[el.value][2][i];
    all('#readings strong')[k].textContent=t.toFixed(1)+'°F';
    marks+='<circle cx="'+x(i)+'" cy="'+y(t)+'" r="'+(k?6:9)+'" fill="'+lines[k]+'" stroke="#12323c" stroke-width="2"/>';
  });
  id('markers').innerHTML=marks;
}
months.forEach((name,i)=>{
  const button=document.createElement('button');
  button.textContent=name.slice(0,3);
  button.setAttribute('aria-label',name);
  button.onclick=()=>showMonth(i);
  button.onpointerenter=e=>{if(e.pointerType==='mouse')showMonth(i);};
  id('weatherMonths').append(button);
});
function scrub(e){
  const box=id('seasons').getBoundingClientRect();
  const i=Math.max(0,Math.min(11,Math.floor((648*(e.clientX-box.left)/box.width-48)/50)));
  if(i!==month)showMonth(i);
}
id('seasons').onpointermove=scrub;
id('seasons').onpointerdown=scrub;
id('temperatures').innerHTML=[30,60,90].map(t=>'<path d="M0 '+y(t)+'h600" stroke="#ffffff30" stroke-dasharray="3 5"/><text x="-6" y="'+(y(t)+6)+'" text-anchor="end" fill="#cedfd7" font-size="20">'+t+'°</text>').join('');
function drawWeather(names){
  id('curves').innerHTML=names.map((name,k)=>{
    const points=weather[name][2].map((t,i)=>x(i)+','+y(t)).join(' ');
    return '<polyline points="'+points+'" fill="none" stroke="'+lines[k]+'" stroke-linejoin="round" stroke-width="5" '+(k?'':'stroke-dasharray="10 6"')+'/>';
  }).join('');
  id('seasons').setAttribute('aria-label',names.map(name=>name+' monthly average highs in °F, January to December, '+weather[name][2].join(', ')).join('. '));
  id('stations').innerHTML=names.map(name=>'<a href="https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/USW000'+weather[name][1]+'.csv">'+name+' (CSV)</a>').join(' · ');
  showMonth(month);
}
const wideStory=matchMedia('(min-width: 901px) and (min-height: 720px)');
const story=id('part4');
function followStory(){
  const split=id('gridStory').getBoundingClientRect().top;
  const mix=wideStory.matches && split<innerHeight*.57;
  story.classList.toggle('showMix',mix);
  id('weatherView').inert=mix;
  id('mixView').inert=wideStory.matches && !mix;
}
addEventListener('scroll',followStory,{passive:true});
addEventListener('resize',followStory);
addEventListener('load',followStory);
followStory();

const mixColors=['#72c7a8','#de794e','#ffc65e','#8394ab'];
const stateNames={HI:'Hawaii',CA:'California',LA:'Louisiana',AL:'Alabama',FL:'Florida',PA:'Pennsylvania',TX:'Texas',OK:'Oklahoma',IN:'Indiana',TN:'Tennessee',NE:'Nebraska',WI:'Wisconsin'};
const monthlyShares={};
for(const [st,rows] of Object.entries(generation)){
  monthlyShares[st]=rows.map(row=>{
    const total=row.reduce((sum,v)=>sum+v,0);
    return row.map(value=>value/total*100);
  });
}
id('mixKey').innerHTML=sources.map((label,i)=>'<span><i style="background:'+mixColors[i]+'"></i>'+label+'</span>').join('');
let mixMonth=null;
function inspectMix(i){
  mixMonth=i;
  all('#mixMonths button').forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
  all('.areaMarker').forEach(marker=>marker.setAttribute('x',i===null?-10:x(i)-1.5));
  const states=grids.map(el=>weather[el.value][0]);
  const pct=v=>v>0 && v<1?'<1%':Math.round(v)+'%';
  all('.mixValues').forEach((line,k)=>{
    line.setAttribute('aria-label',i===null?'':months[i]+', '+sources.map((s,j)=>s+' '+pct(monthlyShares[states[k]][i][j])).join(', '));
    line.textContent=i===null?'':months[i].slice(0,3);
    if(i!==null)monthlyShares[states[k]][i].forEach((v,j)=>{
      const value=document.createElement('span');
      value.style.color=mixColors[j];
      value.textContent=pct(v);
      value.setAttribute('aria-label',sources[j]+' '+pct(v));
      line.append(value);
    });
  });
  id('mixNote').textContent=states[0]===states[1]?'Both cities share the same statewide generation data.':
    i===null?'Select a month to compare both states.':months[i]+' 2017 · Share of generation in each state';
}
months.forEach((name,i)=>{
  const b=document.createElement('button');
  b.textContent=name.slice(0,3);
  b.setAttribute('aria-label',name);
  b.onclick=()=>inspectMix(i);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')inspectMix(i);};
  id('mixMonths').append(b);
});
function inspectPointer(e){
  const box=e.currentTarget.getBoundingClientRect();
  const i=Math.max(0,Math.min(11,Math.floor(12*(e.clientX-box.left)/box.width)));
  if(i!==mixMonth)inspectMix(i);
}
function drawMix(names){
  id('mix').innerHTML=names.map(name=>{
    const state=weather[name][0];
    const rows=monthlyShares[state];
    const boundary=Array(12).fill(132);
    function edge(points){
      return ['0,'+points[0],...points.map((v,i)=>x(i)+','+v),'600,'+points[11]];
    }
    const areas=sources.map((label,j)=>{
      const lower=edge(boundary);
      rows.forEach((values,i)=>boundary[i]-=1.32*values[j]);
      const shape=lower.concat(edge(boundary).reverse()).join(' ');
      return '<polygon points="'+shape+'" fill="'+mixColors[j]+'"/>';
    });
    return '<div class="mixState"><div class="line"><b>'+stateNames[state]+'</b><div class="mixValues" role="group"></div></div>'+
      '<svg viewBox="0 0 600 132" preserveAspectRatio="none" aria-hidden="true">'+areas.join('')+
      '<path d="M0 66H600" stroke="#12323c" stroke-opacity=".4" stroke-dasharray="4 6"/>'+
      '<rect class="areaMarker" y="0" width="3" height="132" fill="#12323c"/></svg></div>';
  }).join('');
  all('.mixState svg').forEach(plot=>{
    plot.onpointermove=inspectPointer;
    plot.onpointerdown=inspectPointer;
  });
  inspectMix(mixMonth);
}
function drawPower(){
  const [base,other]=grids.map(el=>el.value);
  const a=cities[base], b=cities[other];
  drawWeather([base,other]);
  drawMix([base,other]);
  const intensity=100*((b[1]/b[4])/(a[1]/a[4])-1);
  id('gridNote').textContent=Math.abs(intensity)<0.5?
    'Generating a megawatt-hour of electricity released about the same amount of CO₂ in both cities.':
    'For each megawatt-hour of electricity, the grid serving '+other+' emitted about '+Math.round(Math.abs(intensity))+'% '+(intensity>0?'more':'less')+' CO₂ than the grid serving '+base+'.';
  id('gridData').innerHTML=[base,other].map(name=>'<tr><th scope="row">'+name+'</th><td>'+cities[name][4].toFixed(2)+'</td><td>'+fmt(cities[name][1])+'</td></tr>').join('');
}
grids.forEach((el,i)=>{
  Object.keys(cities).sort().forEach(name=>el.add(new Option(name)));
  el.value=i?'Oklahoma City':'Los Angeles';
  el.onchange=()=>{
    if(grids[0].value===grids[1].value) grids[1-i].value=el.dataset.last;
    updateGrids();
  };
});
function updateGrids(){
  grids.forEach(el=>el.dataset.last=el.value);
  drawPower();
}
updateGrids();
id('houstonPair').onclick=()=>{
  month=6;
  grids[0].value='Houston';
  grids[1].value='Oklahoma City';
  updateGrids();
  if(!wideStory.matches) id('mixView').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
};
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting) continue;
    observer.unobserve(target);
    target.classList.add('seen');
  }
},{threshold:.3});
all('.portraits,.bill').forEach(el=>observer.observe(el));
