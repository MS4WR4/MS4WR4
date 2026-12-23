// Run "node build.mjs" to regenerate the README graphics and linked layout.
// The text version in README.md remains editable.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('art', { recursive: true });

const red = '#ff4447', white = '#faf8f8', gray = '#c5bec1', pink = '#ff7778';
const escape = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const group = (x,y,body,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const moving = (effect,body,delay=0) => `<g class="${effect}" style="animation-delay:${delay}s">${body}</g>`;
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const line = (d,color=red,weight=2,extra='') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const box = (x,y,w,h,color,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const dot = (x,y,r,color=red) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const ring = (x,y,r,color=red,weight=1,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="${weight}" fill="none" ${extra}/>`;
const text = (x,y,str,size=17,fill=white,weight=400,align='start',mono=false) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${align}"${mono?' font-family="Consolas, Courier New, monospace"':''}>${escape(str)}</text>`;
const code = (x,y,str,size=14,fill=pink,align='start') => text(x,y,str,size,fill,700,align,true);
const lines = (x,y,strs,size=17,gap=24,fill=gray) => strs.map((s,i)=>text(x,y+i*gap,s,size,fill)).join('');
const arrow = (x,y,k=1) => group(x,y,moving('lift',line('M-6 6 6-6M-5-6H6V5',red,2.4)),k);
const star = (x,y,s,delay=0) => group(x,y,moving('spark','<path d="M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z" fill="#ffb0a0"/>',delay),s);
const rule = (x,y,w) => box(x,y,w,1,'#393030');
const styles = {
  score: ['6s ease-in-out infinite','0%,32%,100%{fill:#ff7778}14%{fill:#fff0dc}'],
  rise: ['.8s ease-out both','from{opacity:.92;transform:translateY(5px)}'],
  pulse: ['2.6s ease-in-out infinite','0%,100%{opacity:.45}50%{opacity:1}'],
  lift: ['4.6s ease-in-out infinite','62%,91%{transform:translate(0,0)}76%{transform:translate(3px,-3px)}'],
  blink: ['1.2s steps(1) infinite','55%{opacity:0}'],
  spin: ['9s linear infinite','to{transform:rotate(360deg)}'],
  orbit: ['6s linear infinite','to{transform:rotate(-360deg)}'],
  hover: ['4.8s ease-in-out infinite','0%,100%{transform:translateY(3px)}50%{transform:translateY(-3px)}'],
  spark: ['3.5s ease-in-out infinite','0%,30%,100%{transform:scale(.35);opacity:.3}48%{transform:scale(1.12);opacity:1}'],
  sweep: ['5s ease-in-out infinite','0%,20%{transform:translateX(-100%)}80%,100%{transform:translateX(100%)}'],
  wave: ['3s ease-in-out infinite alternate','from{transform:skewY(-6deg)}to{transform:skewY(6deg)}'],
  meter: ['1.6s cubic-bezier(.22,.7,.22,1) both','from{transform:scaleX(.04)}'],
  tick: ['1.8s ease-in-out infinite alternate','from{transform:scaleY(.27)}to{transform:scaleY(1)}'],
  draw: ['5s ease-in-out infinite','0%,8%{stroke-dashoffset:1;opacity:0}12%{opacity:1}60%,82%{stroke-dashoffset:0;opacity:1}98%,100%{stroke-dashoffset:0;opacity:0}'],
  send: ['3.8s ease-in-out infinite','0%,65%{transform:translate(0,0)}78%{transform:translate(6px,-6px)}92%,100%{transform:translate(0,0)}'],
  scan: ['3.6s ease-in-out infinite alternate','from{transform:translateY(-37px)}to{transform:translateY(37px)}'],
  ripple: ['3s ease-out infinite','0%{transform:scale(.45);opacity:1}92%,100%{transform:scale(1.6);opacity:0}']
};

function render(w,h,body,label,shade,still){
  let css='';
  if(!still) {
    for(const [name,[timing,frames]] of Object.entries(styles)) {
      if(body.includes('class="'+name+'"')) css+=`.${name}{animation:${name} ${timing}}@keyframes ${name}{${frames}}\n`;
    }
  }
  const defs=`<defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#ffffff" stroke-opacity=".043" fill="none"/></pattern>
    <radialGradient id="glow"><stop stop-color="#73151b" stop-opacity=".53"/><stop offset="1" stop-color="#2d080a" stop-opacity="0"/></radialGradient>
    <linearGradient id="fade"><stop stop-color="#ff383b" stop-opacity="0"/><stop offset=".5" stop-color="#ffd3bb"/><stop offset="1" stop-color="#ff383b" stop-opacity="0"/></linearGradient>
    <clipPath id="bounds">${box(0,0,w,h,'white',11)}</clipPath>
  </defs>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif">
  <title>${escape(label)}</title>
  ${css?'<style>@media(prefers-reduced-motion:no-preference){'+css+'}</style>':''}
  ${defs}
  <g clip-path="url(#bounds)">
    ${box(0,0,w,h,'#0c0b0c')}${dot(Math.round(shade*w),h/2,Math.min(238,w*.85),'url(#glow)')}${box(0,0,w,h,'url(#grid)')}
    ${body}
    <rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="11" stroke="#54252a" stroke-opacity=".86" fill="none"/>
  </g>
</svg>\n`;
  return still?svg.replace(/^ +$/gm,"").replace(/ class="\w+" style="animation-delay:[^"]*"/g,''):svg;
}

const portfolio='https://ms4wr4.github.io/';
const htb='https://profile.hackthebox.com/profile/019d89ac-f08b-728e-8f57-9774a509e934';
const email='mailto:yassinemsawra30@gmail.com';
const linkedin='https://www.linkedin.com/in/yassine-msaoura-803566351/';
const museum='https://cyber-escape-ochre.vercel.app/';
const github='https://github.com/';
const sections=[];
function panel(name,label,url,draw,width=100,shade=.87){
  const src='./art/'+name;
  const make=(mobile,still=false)=>{
    const [w,h,body]=draw(mobile);
    const file=src+(mobile?'-narrow':'')+(still?'-still':'')+'.svg';
    writeFileSync(file,render(w,h,body,label,shade,still));
    return file;
  };
  // The GitHub sidebar also narrows the README just above the phone breakpoint.
  const small='(max-width: 645px), (min-width: 768px) and (max-width: 1010px)';
  const low='(prefers-reduced-motion: reduce)';
  const sources=draw.length?[
    [small.split(', ').map(condition=>condition+' and '+low).join(', '), make(true,true)],
    [small,make(true)]
  ]:[];
  sources.push([low,make(false,true)]);
  const picture='<picture>'+sources.map(([media,file])=>`<source media="${media}" srcset="${file}">`).join('')+
    `<img src="${make(false)}" alt="${escape(label)}" width="${width}%"></picture>`;
  return url?`<a href="${url}">${picture}</a>`:picture;
}
const row=(...images)=>sections.push('<p align="center">\n'+images.join('\n')+'\n</p>');

function radar(){
  const dish=repeat(3,i=>ring(0,0,21*(i+1),'#803139'))+
    line('M-68 0H68M0-68V68','#803139',1)+
    repeat(36,i=>`<g transform="rotate(${i*10})">${line('M0-70v'+(i%3?2:5),i%3?'#a43b42':pink,1.5)}</g>`);
  const sweep=repeat(25,i=>`<path d="M0 0V-63L3-63Z" transform="rotate(${-i*2.5})" fill="#ff3339" opacity="${(0.5-i*.02).toFixed(2)}"/>`)+line('M0 0V-63',pink,2);
  return dish+moving('spin',sweep)+dot(0,0,3,white)+[[26,-32],[-19,15],[-40,-12],[30,27]].map(([x,y],i)=>
    group(x,y,dot(0,0,3,pink)+moving('ripple',ring(0,0,8,red,1.5),-i*.65))).join('');
}

row(panel('profile','About Yassine · Tech Leader at Securinets EPS · Sousse, Tunisia · Hack The Box investigations',portfolio+'#htb', m=>{
  const x=m?19:32;
  const body=code(x,34,'> whoami',16)+moving('blink',box(x+83,20,9,17,red))+
    moving('rise',text(x,70,'Tech Leader at Securinets EPS',m?19:27,white,700))+
    code(x,96,'Sousse, Tunisia',m?14:15)+
    group(m?331:729,m?50:105,radar(),m?.46:1.1)+
    moving('rise',m?lines(x,131,['I study computer engineering at École','Polytechnique de Sousse. I trace intrusions','through Windows logs and packet captures,','then turn those clues into CTF challenges.'],16,23):
      lines(x,132,['I study computer engineering at École Polytechnique de Sousse.','I trace intrusions through Windows logs and packet captures,','then turn those clues into CTF challenges.'],18,25),.14)+
    code(x,m?242:217,'Hack The Box investigations',m?14:15)+arrow(x+(m?247:265),m?237:212,.82);
  return m?[380,264,body]:[840,244,body];
}));
function button(name,label,url,path){
  return panel(name,label,url,m=>{
    const w=m?100:196;
    return [w,m?56:54,group(m?50:28,m?17:27,moving('hover',line(path,pink,2)),m?.74:1)+
      text(50,m?45:33,label,m?13.5:17,white,700,m?'middle':'start')+
      moving('sweep',box(0,m?53:51,w,2,'url(#fade)'))];
  },23.5,.22);
}
row(button('web','Portfolio',portfolio,'M-11-10H11V10H-11ZM-11-5H11M-6 0l4 3-4 3M1 6H6'),
  button('linkedin','LinkedIn',linkedin,'M-11-11H11V11H-11ZM-6-6v1M-6-1v7M-1-1v7M-1 2C-1-3 6-3 6 2V6'),
  button('htb','Hack The Box',htb,'M0-12 11-6V6L0 12-11 6V-6ZM-11-6 0 0 11-6M0 0V12'),
  button('email','Email',email,'M-12-8H12V8H-12ZM-12-8 0 2 12-8'));


// Event totals and results are fixed values. Only the accents loop.
const flag = line('M-11-15V15',pink,2.8)+group(-10,-12,moving('wave','<path d="M0 0C8-6 17 5 25-1V14C16 20 10 9 0 15Z" fill="#ff494c"/>'));
const cup = moving('hover',line('M-10-12H10V-5C10 11-10 11-10-5ZM-10-9H-16Q-16 1-8 1M10-9H16Q16 1 8 1M0 7V13M-7 14H7',pink,2.6)+star(14,-14,.67));
function heading(m,title,icon,width,linked=true){
  return group(m?31:48,m?34:43,icon,m?.84:1)+text(m?57:82,m?41:52,title,m?21:28,white,700)+(linked?arrow(width-(m?25:34),m?33:42):"");
}
function progress(x,y,w,n,total,delay){
  const length=Math.round(w*n/total);
  return group(x,y,box(0,0,w,6,'#382023',3)+moving('meter',box(0,0,length,6,red,3)+
    moving('pulse',dot(length-2,3,4,'#ffada5'),delay),delay));
}
row(panel('events','51 challenges authored · Konoha CTF and Click2Trace CTF · Event details',portfolio+'#events',m=>{
  const w=m?380:840,x=m?20:32;
  let body=heading(m,'CTFs I organized',flag,w)+
    code(x,m?77:94,'51 CHALLENGES  /  2026',m?14:15);
  const events=[
    ['Konoha CTF',15,['I led the event, set up the server and','firewall, and wrote 15 of the 75 challenges,','all in digital forensics.']],
    ['Click2Trace CTF',36,['I led a 12-hour CTF for 100+ teams.','NANDOS, a reverse engineering challenge,','was one of my 36 puzzles.']]
  ];
  for(const [i,[title,count,copy]] of events.entries()){
    const col=m?x:32+i*407, top=m?119+i*147:143, len=m?340:367;
    body+=group(col,top,moving('rise',
      text(0,0,title,m?20:21,white,700)+code(len,0,count+' / 51',15,pink,'end')+
      progress(0,16,len,count,51,i*.23)+lines(0,53,copy,16,22),i*.18));
  }
  body+=m?rule(20,233,340):line('M418 123V248','#39292b',1);
  if(!m){
    // One illuminated mark per authored challenge.
    body+=group(438,82,repeat(51,i=>moving('pulse',box(i*6.4,0,4,13,i<15?'#ff9898':red,1),-i*.057)));
  }
  return [w,m?392:272,body];
}));

row(panel('results','Team 0TR4C3 · Four first-place finishes · Competition results',portfolio+'#competitions',m=>{
  const w=m?380:840,x=m?20:32;
  let body=heading(m,'Competing with 0TR4C3',cup,w)+code(x,m?76:94,'4 FIRST-PLACE FINISHES',m?14:15);
  const results=[
    ['ATAST CTF','13/13', 'We solved all 13 challenges in 62 minutes.'],
    ['Securinets ISITCom','40,401','First on the advanced leaderboard.'],
    ['Securinets CTF Friendly','187/187','I scored 22,919 points and cleared both mobile security and forensics.']
  ];
  results.forEach(([title,value,desc],i)=>{
    const top=m?94+i*106:111+i*74;
    let entry=rule(0,0,w-x*2);
    if(m){
      entry+=text(0,34,title,18,white,700)+code(340,34,value,20,pink,'end').replace('<text ', `<text class="score" style="animation-delay:${-i*2}s" `)+
        lines(0,63,i===2?['I scored 22,919 points and cleared both','mobile security and forensics.']:i===1?['Friendly Beginner CTF · team score','First on the advanced leaderboard.']:[desc],16,21);
    }else{
      entry+=code(0,45,value,26,pink).replace('<text ', `<text class="score" style="animation-delay:${-i*2}s" `)+text(153,30,i===1?title+' Friendly Beginner CTF':title,19,white,700)+text(153,55,i===1?'Team score on the advanced leaderboard, where we placed first.':desc,16,gray);
    }
    body+=group(x,top,moving('rise',entry,i*.15));
  });
  const bars=m?14:32;
  body+=group(m?260:591,m?76:94,repeat(bars,i=>group(i*7,0,moving('tick',box(0,-(6+(i*13)%17),4,6+(i*13)%17,i%4===0?pink:red,1),-i*.37))));
  return [w,m?409:350,body];
}));

function projectTitle(m){
  const w=m?380:840;
  return [w,m?58:72,heading(m,'Selected projects',line('M-16-9V10H16V-6H0L-4-11H-16Z',pink,2)+moving('pulse',line('M-11 4H11',red,2)),w,false)+
    group(w-(m?80:172),m?29:36,repeat(m?8:18,i=>moving('pulse',line('M'+i*7+' 6l4-12',red,2.5),-i*.12)))];
}
row(panel('projects','Selected projects',null,projectTitle));

function vault(){
  let graphic=box(-37,-33,74,68,'#180d10',5)+line('M-36 34V-32H36V34ZM-41 39H41M-47 44H47','#9e3a43',2)+
    ring(0,0,27,pink,2)+ring(0,0,24,'#943238',1)+
    moving('orbit',ring(0,0,20,red,3,'stroke-dasharray="8 7.7"'))+
    line('M-6-2V-6A6 6 0 0 1 6-6V-2',white,2.6)+box(-10,-2,20,14,red,3)+dot(0,4,2,white)+
    repeat(4,i=>box(-44+i%2*82,i<2?-26:14,6,12,'#ce4a4d',1));
  return graphic+moving('scan',box(-55,-5,110,10,'url(#fade)').replace('<rect ','<rect opacity=".18" ')+box(-55,-1,110,2,'url(#fade)'));
}
function atlas(){
  const meridians=repeat(5,i=>`<ellipse rx="${6+i*6.6}" ry="39" fill="none" stroke="#ff5e61" stroke-width="1" opacity=".66"/>`);
  const globe=ring(0,0,39,pink,1.6)+meridians+
    repeat(5,i=>`<ellipse cy="${i*12-24}" rx="${[30,37,39,37,30][i]}" ry="${i===2?.5:4}" fill="none" stroke="#fa4949" stroke-width="1"/>`);
  return '<g transform="rotate(-24)">'+moving('hover',globe)+
    '<g transform="scale(1 .32)">'+ring(0,0,59,'#eb4348',2)+
      moving('orbit','<ellipse cx="59" rx="4" ry="12" fill="#fff2d7"/>')+'</g></g>'+
      star(-37,-34,.9)+star(32,38,.65,-1.3);
}
function chip(){
  let tracks='';
  for(let i=0;i<4;i++){
    tracks+=`<g transform="rotate(${90*i})">`;
    for(let j=-1;j<2;j++){
      const d=`M${13*j} -22v-10l${8*j} -8v-8`;
      tracks+=line(d,'#9b373f',2)+dot(21*j,-48,2,pink)+moving('draw',line(d,white,2,'pathLength="1" stroke-dasharray="1"'),-(i+j)*.67);
    }
    tracks+='</g>';
  }
  return tracks+box(-24,-24,48,48,red,7)+box(-22,-22,44,44,'#210f15',5)+
    repeat(5,i=>group((i-2)*6,0,moving('tick',box(-1.8,-[7,12,15,12,7][i],3.6,[14,24,30,24,14][i],pink,1.8),-i*.6)));
}

function project(name,title,description,tags,icon,url,play=false){
  const card=panel(name,title+' · View source on GitHub',url,m=>{
    const w=m?(play?301:380):(play?670:840);
    const left=m?18:154;
    const headingY=m?36:42;
    const art=group(m?w-45:77,m?44:74,icon(),m?.55:1);
    const body=art+moving('rise',text(left,headingY,title,m?(play?18:20):24,white,700)+
      code(left,headingY+(m?26:27),tags,m?12:14)+
      lines(left,m?100:101,description[m?0:1],m?15.6:17,m?21:23,gray))+
      arrow(m?w-23:w-32,m?127:38,m?.68:.9);
    return [w,m?153:150,body];
  },play?79:100,.1);
  if(!play) return row(card);
  const demo=panel('play','Play The Museum Breach',museum,m=>{
    const w=m?73:161;
    return [w,m?153:150,group(w/2,62,moving('ripple',ring(0,0,22,red,1.4))+ring(0,0,21,pink,2)+
      '<path d="M-6-10 10 0-6 10Z" fill="#ff5658"/>')+code(w/2,113,'PLAY',m?14:17,white,'middle')];
  },19,.5);
  row(card,demo);
}

project('breach','The Museum Breach',[
  ['Our team built a 3D escape game','about investigating an intrusion.'],
  ['Our Nuit de l’Info team built a 3D escape game. Follow','clues in network traffic, logs, malware and memory.']
],'Nuit de l’Info · Source',vault,github+'Mariem-werghemmi/Escape-room',true);
project('atlas','2046 — L’Atlas des possibles',[
  ['Explore a 3D observatory and travel through','a timeline spanning 2006 to 2046.'],
  ['Explore an interactive museum with a 3D observatory and a timeline','of human achievements spanning 2006 to 2046.']
],'Interactive museum · Source',atlas,github+'MS4WR4/nuit');
project('muse','MUSE AI',[
  ['An offline React guide for museum visitors','in Arabic, French and English.'],
  ['An offline React guide that helps museum visitors find and explore','exhibits in Arabic, French and English.']
],'Offline guide · Source',chip,github+'MS4WR4/-Frugal-AI-Challenge-2026');


sections.push(`<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="./divider.svg">
  <img src="./signal.svg" alt="" width="100%">
</picture>`);
const badge = line('M-26 8A13 13 0 0 1-21-17A21 21 0 0 1 19-20A15 15 0 0 1 27 8H19M-19 8H-26',pink,3)+
  line('M0-10 15-4V7Q15 22 0 28Q-15 22-15 7V-4Z',red,3)+
  line('M-7 7 -2 12 7 2','#9c3939',3)+moving('draw',line('M-7 7 -2 12 7 2',white,3,'pathLength="1" stroke-dasharray="1"'));
const cube = moving('hover',line('M0-28 25-14V14L0 28-25 14V-14ZM-25-14 0 0 25-14M0 0V28',red,3)+
  moving('draw',line('M0 28-25 14V-14L0-28 25-14V14L0 28',white,3,'pathLength="1" stroke-dasharray="1"')));
function credential(name,label,url,icon,title,issuer){
  return panel(name,label,url,m=>{
    const w=m?184:411;
    return [w,m?158:122,group(m?w/2:56,m?40:61,icon,m?.77:1)+
      title.map((t,i)=>text(m?w/2:109,(m?94:46)+i*(m?19:23),t,m?15:19,white,700,m?'middle':'start')).join('')+
      code(m?w/2:109,m?138:96,issuer,m?12.5:14,pink,m?'middle':'start')+arrow(w-21,22,.68)];
  },49,.15);
}
row(credential('cloud','Certified Cloud Security Fundamentals · CyberWarfare Labs',portfolio+'#education',badge,['Certified Cloud','Security Fundamentals'],'CyberWarfare Labs'),
  credential('hacker','Hack The Box · Hacker rank',htb,cube,['Hacker rank','Hack The Box'],'View profile'));

row(panel('contact','Open to internships and CTF collaborations · Email Yassine',email,m=>{
  const w=m?380:840,x=m?20:32;
  return [w,m?138:126,group(x+6,30,dot(0,0,5,'#5cde99')+moving('ripple',ring(0,0,9,'#5cde99')))+
    code(x+23,35,'OPEN TO INTERNSHIPS',14,'#77e6ab')+
    text(x,m?72:73,'Let’s build the next CTF.',m?22:28,white,700)+
    code(x,m?111:102,'yassinemsawra30@gmail.com',m?16:17)+
    group(w-(m?47:79),m?66:62,moving('send',line('M-28-2 25-24 8 27-3 6-28-2ZM-3 6 25-24M-3 6-8 21 3 17',pink,3)),m?.72:1)];
}));

const old=readFileSync('README.md','utf8').replaceAll('\r','');
const header=old.slice(0,old.indexOf('</picture>')+10);
const summary='<summary>Text version and links</summary>';
const transcript=old.includes(summary)?old.split(summary)[1].split('</details>')[0].trim():
  old.slice(header.length).replace(/<picture>[\s\S]*?<\/picture>/,'---').trim();
writeFileSync('README.md',[header,...sections,'<details>\n'+summary,transcript,'</details>\n'].join('\n\n'));
