// ---------- 직업 ----------
const ROLE={
 dog:{n:"탐정개",t:"A",d:"고기를 끊고 초식 편이 되었다. 회의 때 한 마리의 냄새를 맡아, 이번 턴 동안 다닌 길을 전부 본다."},
 owl:{n:"부엉이",t:"A",d:"고기를 끊고 초식 편이 되었다. 죽은 뒤 모두에게 한 번씩 보호막을 줄 수 있다. 보호막은 사냥을 한 번 막는다."},
 gir:{n:"기린",t:"A",d:"목이 길어 남들보다 멀리 보고, 벽 너머도 볼 수 있다."},
 bun:{n:"토끼",t:"A",d:"4초 동안 아주 빠르게 달린다.",sk:"질주",cd:18},
 she:{n:"양",t:"A",d:"두꺼운 털 덕분에 첫 사냥을 한 번 버틴다."},
 cap:{n:"카피바라",t:"A",d:"곁에 있으면 마음이 풀린다. 가까이 있는 육식동물은 사냥 대기 시간이 줄지 않는다."},
 slo:{n:"나무늘보",t:"A",d:"걸음은 느리지만, 나뭇잎에 숨어 6초 동안 아무에게도 보이지 않는다. 숨은 동안은 움직일 수 없다.",sk:"숨기",cd:22},
 cat:{n:"염소",t:"A",d:"밤눈이 밝다. 불이 꺼져도 시야가 좁아지지 않는다."},
 tur:{n:"거북이",t:"A",d:"등껍질에 숨어 4초 동안 사냥을 막는다. 그동안은 움직일 수 없다.",sk:"웅크리기",cd:25},
 mol:{n:"땅다람쥐",t:"A",d:"땅굴 옆에서 다른 땅굴로 순식간에 이동한다.",sk:"땅굴",cd:15},
 bea:{n:"황소",t:"A",d:"힘이 세서 농장 일을 절반만에 끝낸다."},
 wol:{n:"늑대",t:"W",kill:true,d:"원할 때 사냥한다. 우리 팀이 어디서 누구를 잡아먹었는지 바로 알 수 있다. 불을 꺼서 모두의 시야를 좁힌다.",sk:"불 끄기",cd:32},
 crc:{n:"악어",t:"W",kill:true,d:"원할 때 사냥한다. 5초 동안 몸을 숨겨 보이지 않게 다가간다. 사냥하면 모습이 드러난다.",sk:"잠복",cd:28},
 lio:{n:"사자",t:"W",kill:true,d:"원할 때 사냥한다. 포효하면 가까운 초식동물들이 2.5초 동안 굳는다.",sk:"포효",cd:32},
 chi:{n:"치타",t:"W",kill:true,d:"원할 때 사냥한다. 3.5초 동안 누구보다 빠르게 달린다.",sk:"질주",cd:18},
 grz:{n:"곰",t:"W",kill:true,d:"원할 때 사냥한다. 보호막, 양털, 등껍질을 모두 부수고 한 번에 쓰러뜨린다. 불도 끌 수 있다.",sk:"불 끄기",cd:45},
 eag:{n:"독수리",t:"W",kill:true,d:"원할 때 사냥한다. 5초 동안 날아올라 벽과 지붕을 넘는다. 나는 동안은 사냥할 수 없다. 가까운 시체를 물어 가 흔적 없이 치울 수도 있다.",sk:"비행",cd:26},
 sku:{n:"스컹크",t:"W",kill:true,d:"원할 때 사냥한다. 투표로 쫓겨나면 나에게 투표한 초식동물 하나를 데려간다. 불도 끌 수 있다.",sk:"불 끄기",cd:45},
 cro:{n:"까마귀",t:"W",d:"직접 사냥하지는 못하지만 네 번 울면 저주가 찾아온다. 초식동물 하나가 잡아먹히거나, 일이 늘거나, 회의 전까지 사냥 대기 시간이 절반이 된다. 울 때마다 그 자리에 깃털이 떨어진다.",sk:"울음",cd:15}};
const KILLERS=Object.keys(ROLE).filter(k=>ROLE[k].kill),GOOD=Object.keys(ROLE).filter(k=>ROLE[k].t==="A");
const NAMES=["나","감자","보리","단추","호두","수수","참깨","두부","장군","삼월"];
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c<0||c>11171?b:c%28?a:b)};
// ---------- 지도 ----------
const T=44,MW=64,MH=44,W=MW*T,HH=MH*T;
const solid=new Uint8Array(MW*MH),wall=new Uint8Array(MW*MH),corn=new Uint8Array(MW*MH),floor=new Uint8Array(MW*MH);
const at=(x,y)=>y*MW+x;
const ROOMS=[["헛간",3,3,12,9,1,[[9,11],[10,11],[14,7],[14,8]]],["닭장",20,2,10,7,2,[[24,8],[25,8]]],["온실",35,2,11,8,6,[[40,9],[41,9],[35,5],[35,6]]],["풍차",51,3,10,8,3,[[51,6],[51,7],[55,10],[56,10]]],["부엌",3,17,11,8,4,[[13,20],[13,21],[8,17],[9,17],[8,24],[9,24]]],["치즈 공방",51,16,10,8,7,[[51,19],[51,20],[55,16],[56,16],[55,23],[56,23]]],["외양간",18,33,12,8,8,[[23,33],[24,33],[29,37],[29,38]]],["냉동고",35,34,9,7,9,[[39,34],[40,34]]],["창고",51,30,10,8,5,[[51,33],[51,34],[55,30],[56,30]]]];
const PLACES=[...ROOMS.map(r=>({n:r[0],x:r[1],y:r[2],w:r[3],h:r[4]})),{n:"옥수수밭",x:3,y:29,w:13,h:13},{n:"연못",x:38,y:24,w:11,h:9},{n:"과수원",x:17,y:11,w:9,h:8},{n:"호박밭",x:41,y:12,w:9,h:8},{n:"광장",x:26,y:16,w:12,h:12}];
for(let x=0;x<MW;x++)for(let y=0;y<MH;y++)if(x<1||y<1||x>MW-2||y>MH-2)solid[at(x,y)]=1;
for(const [,x,y,w,h,f,doors] of ROOMS){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){floor[at(i,j)]=f;if(i===x||j===y||i===x+w-1||j===y+h-1)solid[at(i,j)]=wall[at(i,j)]=1}for(const [i,j] of doors)solid[at(i,j)]=wall[at(i,j)]=0}
for(let x=4;x<16;x++)for(let y=30;y<42;y++)if(!(x===9||y===35||y===39))corn[at(x,y)]=1;
const POND={x:43.5,y:27.5,rx:4.4,ry:2.6};for(let x=0;x<MW;x++)for(let y=0;y<MH;y++)if(((x+.5-POND.x)/POND.rx)**2+((y+.5-POND.y)/POND.ry)**2<1)solid[at(x,y)]=2;
// 소품: 종류, 타일 x, y (모두 막힘)
const PROPS=[["hay",5,5],["hay",6,5],["hay",12,4],["hay",4,10],["cart",11,9],["sheep",5,8],["nest",22,4],["nest",25,4],["nest",28,4],["fence",21,7],["plant",38,4],["plant",40,4],["plant",42,4],["plant",38,8],["plant",44,8],["gear",59,5],["sack",53,9],["sack",58,9],["millw",56,5],["stove",5,19],["table",10,21],["table",11,21],["pot",4,23],["cheese",53,17],["cheese",59,21],["table",55,19],["table",56,19],["cow",20,35],["cow",27,35],["hay",19,39],["hay",25,40],["hook",37,36],["hook",42,36],["box",36,39],["box",42,39],["box",53,32],["box",54,32],["box",59,32],["box",58,36],["barrel",53,36],["apple",18,12],["apple",21,12],["apple",24,12],["apple",18,16],["apple",24,16],["pump",42,13],["pump",45,13],["pump",48,13],["pump",43,18],["pump",47,18],["tree",31,11],["tree",48,8],["tree",16,27],["tree",24,30],["tree",33,31],["tree",47,33],["tree",1,14],["tree",62,13],["tree",62,27],["tree",17,30],["tree",47,41],["tree",32,41],["tree",32,1],["tree",48,1],["tree",17,1],["tree",49,23],["tree",19,24],["well",37,30],["bell",31,22]];
for(const [,x,y] of PROPS)solid[at(x,y)]=3;
const BELL={x:31.5*T,y:22.5*T};
const HOLES=[[16,9],[48,12],[17,25],[46,37],[32,13]].map(([x,y])=>({x:(x+.5)*T,y:(y+.5)*T}));
const ST=[["건초 나르기","헛간",6,6,"tap"],["수레 바퀴 맞추기","헛간",11,8,"time"],["양털 깎기","헛간",6,8,"shear"],["달걀 줍기","닭장",23,5,"tap"],["닭 세기","닭장",27,6,"order"],["물길 잇기","온실",39,6,"pipe"],["화분 짝 맞추기","온실",43,6,"pair"],["톱니 맞추기","풍차",58,6,"time"],["밀가루 담기","풍차",54,8,"hold"],["수프 만들기","부엌",5,20,"memo"],["채소 고르기","부엌",11,22,"sort"],["치즈 무게 재기","치즈 공방",54,18,"scale"],["치즈 썰기","치즈 공방",58,21,"time"],["우유 짜기","외양간",21,36,"milk"],["여물 주기","외양간",26,38,"hold"],["수상한 탈 찾기","외양간",21,39,"spot"],["냉동고 잠그기","냉동고",38,37,"lock"],["이름표 정리","냉동고",41,38,"order"],["상자 정리","창고",54,34,"memo"],["기름 따르기","창고",57,35,"hold"],["옥수수 따기","옥수수밭",9,33,"tap"],["까마귀 쫓기","옥수수밭",12,39,"crow"],["낚시하기","연못",43,31,"fish"],["물 긷기","연못",37,31,"hold"],["사과 받기","과수원",21,14,"catch"],["사과나무 짝 찾기","과수원",23,17,"pair"],["호박 고르기","호박밭",45,15,"sort"],["호박 무게 재기","호박밭",45,18,"scale"]].map(([n,p,x,y,k],i)=>({i,n,p,x:(x+.5)*T,y:(y+.5)*T,k}));
const cell=v=>Math.floor(v/T),blk=(x,y)=>{const i=cell(x),j=cell(y);return i<0||j<0||i>=MW||j>=MH||solid[at(i,j)]>0};
const hit=(x,y,r=14)=>blk(x-r,y-r)||blk(x+r,y-r)||blk(x-r,y+r)||blk(x+r,y+r);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function los(a,b){const d=dist(a,b),n=Math.ceil(d/14);for(let i=1;i<n;i++)if(wall[at(cell(a.x+(b.x-a.x)*i/n),cell(a.y+(b.y-a.y)*i/n))])return false;return true}
const placeOf=p=>{const x=p.x/T,y=p.y/T;return PLACES.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)?.n||"길"};
function path(a,b){const s=at(cell(a.x),cell(a.y)),e=at(cell(b.x),cell(b.y)),from=new Int16Array(MW*MH).fill(-1),q=[s];from[s]=s;
 for(let h=0;h<q.length;h++){const c=q[h];if(c===e)break;const x=c%MW,y=(c-x)/MW;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=at(x+i,y+j);if(from[n]>=0||solid[n])continue;if(i&&j&&(solid[at(x+i,y)]||solid[at(x,y+j)]))continue;from[n]=c;q.push(n)}}
 if(from[e]<0)return [];const r=[];for(let c=e;c!==s;c=from[c])r.push({x:(c%MW+.5)*T,y:(Math.floor(c/MW)+.5)*T});return r.reverse()}
// ---------- 게임 ----------
let G=null,EV=()=>{};
const alive=()=>G.P.filter(p=>p.alive),SPEED=178,TURNLOCK=10;
function newGame(n,want,who){const evil=[...sh(KILLERS).slice(0,n<10?1:2),...(n<8?[]:["cro"])],good=sh(GOOD).slice(0,n-evil.length);
 let roles=sh([...evil,...good]);if(want&&want!=="any"){const ok=roles.findIndex(r=>want==="A"?ROLE[r].t==="A":want==="W"?ROLE[r].kill:r===want);if(ok>0)[roles[0],roles[ok]]=[roles[ok],roles[0]];else if(ok<0&&ROLE[want]){let k=roles.findIndex(r=>ROLE[r].t===ROLE[want].t&&!ROLE[r].kill===!ROLE[want].kill);if(k<0)k=roles.findIndex(r=>ROLE[r].t==="A");roles[k]=want;[roles[0],roles[k]]=[roles[k],roles[0]]}}
 G={t:0,day:1,tt:0,kcd:n<8?12:n<10?15:29,cry:0,dark:0,bodies:[],fx:[],over:"",M:null,P:roles.map((r,i)=>({id:i,n:who?who[i].n:NAMES[i],look:who?who[i].look:i,role:r,team:ROLE[r].t,killer:!!ROLE[r].kill,bot:i>0,alive:true,x:0,y:0,vx:0,vy:0,dir:1,mv:0,cd:0,sk:0,cnt:4,tasks:[],bell:1,shield:0,gave:{},hun:ROLE[r].kill?30:0,rb:ROLE[r].kill?6:60+Math.random()*140,ml:[],drn:{},cl:0,hide:0,fly:0,froz:0,curl:0,dash:0,work:0,goal:null,way:[],sus:roles.map(()=>Math.random()*.6),seen:{},known:-1,log:[],think:Math.random()*.3,stuck:0}))};
 for(const p of G.P)if(p.team==="A"){const ks={};p.tasks=sh(ST).filter(s=>!ks[s.k]&&(ks[s.k]=1)).slice(0,6).map(s=>({s:s.i,done:false}));if(p.role==="she")p.shield=1}spawn();return G}
function spawn(){G.tt=0;G.bodies=[];G.ate=[];G.fe=[];G.dark=0;G.P.forEach((p,i)=>{const a=i/G.P.length*6.283;p.x=BELL.x+Math.cos(a)*92;p.y=BELL.y+Math.sin(a)*92;p.goal=null;p.way=[];p.work=0;p.seen={};p.log=[{x:p.x,y:p.y}];p.cd=p.killer?Math.max(10,G.kcd*.6):0;p.sk=p.role==="cro"?8:p.killer?15:3;p.curl=p.dash=p.hide=p.fly=p.froz=0;p.cl=8;p.stv=STARVE;p.fnote=null;p.ml=[];p.drn={};G.slips={};p.vx=p.vy=0})}
const total=()=>G.P.filter(p=>p.team==="A").reduce((a,p)=>a+p.tasks.length,0),done=()=>G.P.filter(p=>p.team==="A").reduce((a,p)=>a+p.tasks.filter(t=>t.done).length,0);
const vis=p=>!p.alive?9999:(p.team==="W"?360:p.role==="cat"?360:p.role==="gir"?460:Math.max(230,330-(G.day-1)*22))*(G.dark>0&&p.team==="A"&&p.role!=="cat"?.45:1);
const sees=(a,b)=>{const d=dist(a,b);if(b.hide>0&&a.alive&&a!==b&&!(a.team==="W"&&b.team==="W"))return false;return d<vis(a)&&(!a.alive||(a.role==="gir"||b.fly>0||los(a,b))&&!(corn[at(cell(b.x),cell(b.y))]&&d>105))};
function win(){if(G.over)return;const a=alive();if(!a.some(p=>p.killer))G.over="A";else if(done()>=total())G.over="A2";else if(!a.some(p=>p.team==="A"))G.over="W";if(G.over)EV("over")}
function die(v,by){v.alive=false;v.ate=by===-2?"h":by>=0;v.work=0;v.goal=null;const o={id:v.id,x:v.x,y:v.y,t:G.t,by};G.bodies.push(o);G.ate.push(o);EV("die",v,by)}
function kill(k,r=72){const v=alive().filter(p=>p.team==="A"&&p.hide<=0&&dist(p,k)<r&&los(p,k)).sort((a,b)=>dist(a,k)-dist(b,k))[0];if(!v||k.cd>0||!k.alive||k.fly>0)return false;k.cd=G.kcd;k.hide=0;
 for(const b of alive())if(b.bot&&b.team==="A"&&b!==v&&sees(b,k)){b.known=k.id;b.sus[k.id]+=100}
 if((v.curl>0||v.shield)&&k.role!=="grz"){if(v.curl<=0)v.shield=0;if(v.bot){v.known=k.id;v.sus[k.id]+=100}EV("block",v,k);return true}
 k.x=v.x;k.y=v.y;k.hun=0;k.stv=STARVE;k.rb=12;die(v,k.id);win();return true}
function curse(){G.cry=0;const a=alive().filter(p=>p.team==="A"),r=rnd(3);if(r===0&&a.length>1){const v=pick(a);EV("curse",`저주가 ${josa(v.n,"을","를")} 데려갔다.`);die(v,-1);win()}
 else if(r===1||r===0){for(const p of a){const left=ST.filter(s=>!p.tasks.some(t=>t.s===s.i&&!t.done));if(left.length)p.tasks.push({s:pick(left).i,done:false})}EV("curse","저주가 내려 모두의 일이 하나씩 늘었다.")}
 else{G.kbase=G.kbase||G.kcd;G.kcd=Math.max(7,G.kbase*.5);for(const p of alive())if(p.killer)p.cd=Math.min(p.cd,G.kcd);EV("curse","저주가 내렸다. 다음 회의 전까지 사냥 대기 시간이 절반이 된다.")}}
function skill(p){const R=ROLE[p.role];if(!p.alive){if(p.role==="owl"&&p.sk<=0){const v=owlTarget(p);if(v){v.shield=1;p.gave[v.id]=1;p.sk=8;EV("shield",v,p);return true}}return false}
 if(!R.sk||p.sk>0||p.froz>0)return false;
 if(p.role==="bun")p.dash=4;else if(p.role==="tur"){p.curl=4;p.way=[];p.goal=null}
 else if(p.role==="mol"){const i=HOLES.findIndex(h=>dist(h,p)<75);if(i<0)return false;const h=HOLES[(i+1)%HOLES.length];p.x=h.x;p.y=h.y}
 else if(p.role==="slo"){p.hide=6;p.still=1;p.way=[];p.goal=null}
 else if(p.role==="crc"){p.hide=5;EV("hide",p)}
 else if(p.role==="chi")p.dash=3.5;
 else if(p.role==="eag"){p.fly=5;caught(p,300);EV("fly",p)}
 else if(p.role==="lio"){for(const v of alive())if(v.team==="A"&&dist(v,p)<250){v.froz=2.5;v.vx=v.vy=0}caught(p,330);EV("roar",p)}
 else if(p.killer){G.dark=12;EV("dark",p)}
 else if(p.role==="cro"){G.cry++;const id=G.t;for(let i=0,n=0;n<4&&i<60;i++){const a=Math.random()*6.283,r=20+Math.random()*62,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(!hit(x,y,6)){G.fe.push({x,y,a:Math.random()*6.283,t:G.t,id,p:placeOf(p)});n++}}for(const b of alive())if(b.bot&&b.team==="A"&&sees(b,p)&&dist(b,p)<200)b.sus[p.id]+=3;EV("cry",p);if(G.cry>=4)curse()}
 p.sk=R.cd;return true}
// 정체가 드러나는 능력을 본 초식동물은 범인을 안다
const caught=(p,r)=>{for(const b of alive())if(b.bot&&b.team==="A"&&dist(b,p)<r&&sees(b,p)){b.known=p.id;b.sus[p.id]+=100}};
function land(p){if(!hit(p.x,p.y))return;let m=1e9,q=null;for(let x=1;x<MW-1;x++)for(let y=1;y<MH-1;y++)if(!solid[at(x,y)]){const o={x:(x+.5)*T,y:(y+.5)*T},d=dist(o,p);if(d<m){m=d;q=o}}p.x=q.x;p.y=q.y}
const owlTarget=p=>alive().filter(v=>!p.gave[v.id]&&dist(v,p)<95).sort((a,b)=>dist(a,p)-dist(b,p))[0];
// 배고픔: 60부터 꼬르륵, 85부터 침을 흘린다. 초식동물도 가끔은 꼬르륵거린다
function rumble(p){p.ruT=G.t+1.7;for(const b of alive())if(b.bot&&b.team==="A"&&b!==p&&dist(b,p)<190){const q=alive().filter(o=>o!==b&&dist(o,p)<85);if(q.length)b.sus[pick(q).id]+=.7}EV("rumble",p)}
// 배고픔이 100이 된 뒤 STARVE초 안에 사냥하지 못하면 굶어 죽는다. 새 날이 오면 다시 센다
const STARVE=30;
function hunger(p,dt){if(!p.alive)return;if(p.killer){const o=p.hun;p.hun=Math.min(100,p.hun+dt*.8);for(const s of [60,85,100])if(o<s&&p.hun>=s)EV("hungry",p,s);if(p.hun>=100){const q=p.stv;p.stv-=dt;if(q>10&&p.stv<=10)EV("hungry",p,110);if(p.stv<=0){p.stv=0;p.fly=0;land(p);die(p,-2);win();return}}}p.rb-=dt;if(p.rb<=0){if(p.killer){p.rb=(p.hun>=85?7:11)+Math.random()*4;if(p.hun>=60)rumble(p)}else{p.rb=90+Math.random()*140;rumble(p)}}}
// 급식 시간: 실수하면 표정이 찡그려진다. 배고픈 육식동물은 이빨이 보이기도 한다
function slip(p){const teeth=p.killer&&p.hun>=60&&Math.random()<.35,s=G.slips[p.id]??={n:0,t:0};s.n++;if(teeth)s.t++;for(const b of alive())if(b.bot&&b.team==="A"&&b!==p&&Math.random()<(teeth?.5:.3)){b.sus[p.id]+=teeth?4:.7;b.ml.push({j:p.id,t:teeth})}EV("slip",p,teeth);return teeth}
const slipP=p=>p.killer?.07+.2*p.hun/100:p.role==="cro"?.14:.06;
function autoMeal(n=10){for(let i=0;i<n;i++)for(const p of alive())if(Math.random()<slipP(p))slip(p)}
// 독수리: 가까운 시체를 물어 가 치운다
const CLEAN=30,scrap=p=>G.bodies.filter(b=>dist(b,p)<85&&los(b,p)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
function clean(p){const b=p.alive&&p.role==="eag"&&p.cl<=0&&p.fly<=0&&scrap(p);if(!b)return false;G.bodies.splice(G.bodies.indexOf(b),1);p.cl=CLEAN;caught(p,300);EV("clean",p,b);return true}
const taskAt=p=>p.team==="A"&&p.tasks.find(t=>!t.done&&dist(ST[t.s],p)<58);
function finish(p,t){if(t.done)return;t.done=true;EV("task",p);win()}
const bodyAt=p=>G.bodies.find(b=>dist(b,p)<105&&los(b,p));
function move(p,dt){const sp=SPEED*(p.dash>0?p.role==="chi"?1.9:1.65:1)*(p.alive?p.role==="slo"?.82:1:1.25)*(p.fly>0?1.45:1)*(p.curl>0||p.froz>0||p.role==="slo"&&p.hide>0?0:1),l=Math.hypot(p.vx,p.vy)||1,m=Math.min(1,l),dx=p.vx/l*m*sp*dt,dy=p.vy/l*m*sp*dt;p.mv=Math.hypot(dx,dy)>.2?p.mv+dt:0;if(Math.abs(dx)>.1)p.dir=dx<0?-1:1;
 if(!p.alive||p.fly>0){p.x=Math.max(20,Math.min(W-20,p.x+dx));p.y=Math.max(20,Math.min(HH-20,p.y+dy));return}
 if(!hit(p.x+dx,p.y))p.x+=dx;if(!hit(p.x,p.y+dy))p.y+=dy}
function goTo(p,g){p.goal=g;p.way=p.alive?path(p,g):[{x:g.x,y:g.y}];p.stuck=0}
function follow(p,dt){const w=p.way[0];if(!w){p.vx=p.vy=0;return}const d=dist(w,p);if(d<8||p.way.length===1&&d<26){p.way.shift();return}p.vx=(w.x-p.x)/d;p.vy=(w.y-p.y)/d;p.stuck+=dt;if(p.stuck>30){p.goal=null;p.way=[]}}
function think(p){
 if(p.alive){for(const o of alive())if(o!==p&&sees(p,o)){p.seen[o.id]={t:G.t,p:placeOf(o),d:dist(p,o)};if(o.hun>=85&&p.team==="A"&&!p.drn[o.id]&&dist(p,o)<140){p.drn[o.id]=1;p.sus[o.id]+=1.3}};
  if(p.team==="A"){const f=G.fe.find(f=>dist(f,p)<130&&los(f,p));if(f&&p.fnote?.id!==f.id){const s=Object.entries(p.seen).filter(([j,x])=>G.P[j].alive&&Math.abs(x.t-f.t)<9&&x.p===f.p&&f.p!=="길").sort((a,b)=>a[1].d-b[1].d)[0];p.fnote={id:f.id,p:f.p,s:s?+s[0]:-1};if(s)p.sus[s[0]]+=1.3}
   const b=bodyAt(p);if(b){meet(p,b);return}const far=G.bodies.find(b=>sees(p,b));if(far&&p.goal?.k!=="body"){goTo(p,{x:far.x,y:far.y,k:"body"});p.work=0}
   if(p.known>=0&&G.P[p.known].alive&&p.bell&&G.tt>TURNLOCK){if(dist(p,BELL)<95){p.bell=0;meet(p,null);return}if(p.goal?.k!=="bell"){p.work=0;goTo(p,{x:BELL.x,y:BELL.y+T,k:"bell"})}}
   if(p.role==="bun"&&p.goal?.k==="bell")skill(p);if((p.role==="tur"||p.role==="slo")&&p.known>=0&&dist(p,G.P[p.known])<150)skill(p)}
  if(p.killer){const near=alive().filter(o=>o.team==="A"&&o.hide<=0&&dist(o,p)<70&&los(o,p)),R=ROLE[p.role];
   if(p.sk<=0&&p.fly<=0){const c=alive().filter(o=>o.team==="A"&&dist(o,p)<260&&los(o,p));if(p.role==="lio"){if(p.cd<=0&&c.length===1&&dist(c[0],p)>70&&dist(c[0],p)<200)skill(p)}else if(p.role==="crc"||p.role==="chi"){if(p.cd<=1&&c.length===1&&dist(c[0],p)>90)skill(p)}else if(p.role==="eag"&&p.goal&&dist(p.goal,p)>420&&!c.length&&Math.random()<.05){skill(p);p.way=[{x:p.goal.x,y:p.goal.y}]}}if(p.cd<=0&&near.length&&p.fly<=0){const w=alive().filter(o=>o.team==="A"&&o!==near[0]&&sees(o,p)).length;if(!w&&near.length===1||Math.random()<(w>1?.004:.025)*(p.hun>=100?10:p.hun>=85?3:1)){const v=near[0];if(kill(p)){if(p.role==="eag"&&!w&&!G.over)clean(p);p.work=0;const f=ST.filter(s=>s.p!==placeOf(p));goTo(p,{...pick(f),k:"fake"})}return}}
   if(p.sk<=0&&p.cd<4&&R.sk==="불 끄기"&&Math.random()<.03)skill(p);const b=bodyAt(p);if(b&&G.t-b.t>6&&Math.random()<.02&&alive().some(o=>o!==p&&o.team==="A"&&dist(o,p)<300)){meet(p,b);return}}
  if(p.role==="cro"&&p.sk<=0&&!alive().some(o=>o.team==="A"&&dist(o,p)<200&&los(o,p)))skill(p)}
 else{if(p.role==="owl"&&p.sk<=0){if(owlTarget(p))skill(p);else if(p.goal?.k!=="owl"){const v=alive().filter(o=>!p.gave[o.id]&&o.id!==p.known);if(v.length){const o=pick(v);goTo(p,{x:o.x,y:o.y,k:"owl"})}}}}
 if(p.work>0||p.curl>0||p.froz>0||p.role==="slo"&&p.hide>0)return;
 if(p.goal&&!p.way.length){const g=p.goal;p.goal=null;if(g.k==="task"){p.work=(p.role==="bea"?6:12)+Math.random()*7;p.wt=g.t;return}if(g.k==="fake"){p.work=3+Math.random()*4;p.wt=null;return}}
 if(p.killer&&p.hun>=85&&p.cd<4&&p.goal&&p.goal.k!=="hunt"){p.goal=null;p.way=[]}
 if(!p.goal){if(p.killer&&p.cd<5&&(p.hun>=85||Math.random()<.7)){const c=alive().filter(o=>o.team==="A").map(o=>[o,alive().filter(q=>q!==o&&dist(q,o)<220).length+dist(o,p)/600]).sort((a,b)=>a[1]-b[1])[0];if(c){goTo(p,{x:cell(c[0].x)*T+T/2,y:cell(c[0].y)*T+T/2,k:"hunt"});if(p.way.length)return}}
  const t=p.team==="A"&&p.tasks.filter(t=>!t.done).sort((a,b)=>dist(ST[a.s],p)-dist(ST[b.s],p)+(Math.random()-.5)*1800)[0];
  if(t)goTo(p,{...ST[t.s],k:"task",t});else goTo(p,{...pick(ST),k:"fake"})}}
function step(dt){if(!G||G.over||G.M)return;G.t+=dt;G.tt+=dt;G.dark=Math.max(0,G.dark-dt);
 for(const p of G.P){hunger(p,dt);if(G.over)return;const calm=p.killer&&p.alive&&G.P.some(o=>o.role==="cap"&&o.alive&&dist(o,p)<150),fl=p.fly;for(const k of ["cd","sk","dash","curl","hide","fly","froz","cl"])if(!(k==="cd"&&calm))p[k]=Math.max(0,p[k]-dt);if(fl>0&&!p.fly){land(p);p.goal=null;p.way=[];p.x=p.x}
  if(p.bot){if(p.work>0){p.vx=p.vy=0;p.work-=dt;if(p.work<=0){p.work=0;if(p.wt&&p.team==="A"){finish(p,p.wt);p.wt=null;if(G.over)return}}}else follow(p,dt);p.think-=dt;if(p.think<=0){p.think=.25;think(p);if(G.M||G.over)return}}
  move(p,dt);const l=p.log[p.log.length-1];if(p.alive&&dist(l,p)>24)p.log.push({x:Math.round(p.x),y:Math.round(p.y),t:G.tt})}}
// ---------- 회의 ----------
function meet(by,body){if(G.M||G.over)return;if(G.kbase){G.kcd=G.kbase;G.kbase=undefined}const M=G.M={by:by.id,body,place:body?placeOf(body):"",chat:[],votes:{},t:0,len:75,q:[],sniff:{},acc:{}};G.P.forEach(p=>p.vx=p.vy=0);
 const say=(at,i,x,f)=>M.q.push({at,i,x,f});let at=1.2;const v=body&&G.P[body.id].n,A=alive().filter(p=>p.bot);
 const nd=d=>d+1.6+Math.random();
 if(by.bot)say(.6,by.id,body?`${M.place}에서 ${josa(v,"을","를")} 발견했어!`:by.known>=0?"급해! 내가 봤어!":"다들 모여 봐.");
 const sway=(j,x,from)=>{for(const b of alive())if(b.bot&&b.id!==j&&b.id!==from&&b.team==="A")b.sus[j]+=x*(from!==undefined&&b.sus[from]>4?.25:1)};M.sway=sway;
 for(const p of sh(A).sort((a,b)=>(b.known>=0)-(a.known>=0))){at=nd(at);
  if(p.team==="A"){const K=p.known>=0&&G.P[p.known].alive?G.P[p.known]:null;
   if(K){say(at,p.id,pick([`${josa(K.n,"이","가")} 잡아먹는 걸 내 눈으로 봤어!`,`${K.n}! 네가 육식동물이잖아!`]),()=>sway(K.id,6,p.id));if(K.bot){at=nd(at);say(at,K.id,pick([`거짓말! ${josa(p.n,"이","가")} 육식동물이야!`,"나 아니야. 왜 나한테 그래?"]),()=>sway(p.id,1.6,K.id))}continue}
   if(p.role==="dog"){const t=alive().filter(o=>o!==p).sort((a,b)=>p.sus[b.id]-p.sus[a.id])[0],near=body&&t.log.some(l=>dist(l,body)<75);if(near){p.sus[t.id]+=3;say(at,p.id,`냄새를 맡았어. ${josa(t.n,"은","는")} ${M.place}의 뼈 바로 옆을 지나갔어.`,()=>sway(t.id,2.6,p.id));continue}p.sus[t.id]-=2;say(at,p.id,`${t.n}의 냄새를 따라가 봤는데 수상한 곳은 없었어.`,()=>sway(t.id,-1.5,p.id));continue}
   const mz=p.ml.filter(x=>G.P[x.j].alive&&!M.ml?.[x.j]).sort((a,b)=>b.t-a.t)[0];
   if(mz&&(mz.t||Math.random()<.5)){(M.ml??={})[mz.j]=1;const nm=G.P[mz.j].n;say(at,p.id,mz.t?`급식 때 ${nm} 입에서 이빨이 번쩍였어! 분명히 봤어.`:pick([`급식 때 ${nm} 표정이 이상했어. 풀을 싫어하는 것 같던데?`,`${josa(nm,"이","가")} 아까 풀을 먹다가 찡그렸어.`]),()=>sway(mz.j,mz.t?3.2:1,p.id));continue}
   if(p.fnote&&!M.fe?.[p.fnote.id]){const f=p.fnote;(M.fe??={})[f.id]=1;say(at,p.id,`${f.p==='길'?'길가':f.p}에 까마귀 깃털이 떨어져 있었어.${f.s>=0&&G.P[f.s].alive?` ${josa(G.P[f.s].n,"이","가")} 그 근처에 있었고.`:""}`,()=>{if(f.s>=0)sway(f.s,1.1,p.id)});continue}
   const s=body&&Object.entries(p.seen).filter(([j,x])=>x.p===M.place&&x.p!=="길"&&+j!==body.id&&G.P[j].alive&&Math.abs(x.t-body.t)<18).sort((a,b)=>b[1].t-a[1].t)[0];
   if(s){p.sus[s[0]]+=1.6;say(at,p.id,`아까 ${M.place} 쪽에서 ${josa(G.P[s[0]].n,"을","를")} 봤어.`,()=>sway(+s[0],1.2,p.id));continue}
   const w=Object.entries(p.seen).filter(([j,x])=>G.P[j].alive&&G.t-x.t<9&&x.d<200).map(([j])=>+j)[0];
   if(w!==undefined&&body){p.sus[w]-=1;say(at,p.id,`나는 ${placeOf(p)}에 있었어. ${G.P[w].n}도 근처에 있었고.`,()=>sway(w,-.5,p.id));continue}
   if(Math.random()<.6)say(at,p.id,pick([`나는 ${placeOf(p)}에서 일하고 있었어.`,"아무것도 못 봤어…","무서워. 빨리 찾자.","누가 혼자 다녔는지 말해 봐."]))}
  else{const o=alive().filter(x=>x.team==="A"),t=o.sort((a,b)=>heat(b.id)-heat(a.id))[0];if(Math.random()<.65&&t)say(at,p.id,pick([`${josa(t.n,"이","가")} 혼자 다니던데? 수상해.`,`아까 ${josa(t.n,"이","가")} 도망치듯 뛰어갔어.`]),()=>sway(t.id,.9,p.id));else say(at,p.id,`나는 ${pick(p.role==="wol"?ST.filter(s=>s.p!==M.place):ST).p}에서 일했어.`)}}
 M.talk=at;const quick=!alive().some(p=>!p.bot);if(quick)M.len=at+9;for(const p of A)M.q.push({at:Math.min(M.len-2,at+2+Math.random()*(quick?5:16)),i:p.id,vote:true});M.q.sort((a,b)=>a.at-b.at);EV("meet")}
const heat=j=>alive().reduce((m,b)=>m+(b.bot&&b.id!==j&&b.team==="A"?Math.min(8,b.sus[j]):0),0);
function botVote(p){const c=alive().filter(o=>o!==p&&!(p.team==="W"&&o.team==="W")),f=o=>p.team==="W"?heat(o.id):p.sus[o.id]+Math.random()*.5,t=c.sort((a,b)=>f(b)-f(a))[0];return t&&(p.team==="W"?f(t)>4:p.sus[t.id]>2.6)?t.id:-1}
function meetStep(dt){const M=G.M;if(!M||M.res)return;M.t+=dt;while(M.q.length&&M.q[0].at<=M.t){const q=M.q.shift();if(q.vote){if(M.votes[q.i]===undefined&&G.P[q.i].alive)M.votes[q.i]=botVote(G.P[q.i])}else{M.chat.push({i:q.i,x:q.x});q.f?.()}EV("chat")}
 if(M.t>=M.len||alive().every(p=>M.votes[p.id]!==undefined))endMeet()}
function endMeet(){const M=G.M,c={};for(const p of alive()){const v=M.votes[p.id]??-1;c[v]=(c[v]||0)+1}const m=Math.max(...Object.values(c)),tp=Object.keys(c).filter(k=>c[k]===m),out=tp.length===1&&+tp[0]>=0?+tp[0]:-1;let drag=-1;
 if(out>=0){const o=G.P[out];o.alive=false;if(o.role==="sku"){const q=alive().filter(p=>p.team==="A"&&M.votes[p.id]===out);if(q.length){drag=pick(q).id;G.P[drag].alive=false}}
  }
 M.res={c,out,drag};EV("result")}
function nextTurn(){G.M=null;G.day++;for(const p of G.P){p.sus=p.sus.map(x=>x>50?x:x*.8);if(p.known>=0&&!G.P[p.known].alive)p.known=-1}spawn();win()}
// 사람의 말
function speak(x,o={},w=0){const M=G.M,me=G.P[w];if(!M||M.res||!me.alive)return;M.chat.push({i:w,x});const t=o.t;const R=(i,y,f)=>{M.q.push({at:M.t+1+Math.random()*.6,i,x:y,f});M.q.sort((a,b)=>a.at-b.at)};
 if(o.k==="saw"&&!M.saw){M.saw=1;M.acc[w]=t;M.sway(t,me.saw?1.5:4.5,w);me.saw=1;if(G.P[t].bot)R(t,pick(["뭐? 나 아니야! 네가 육식동물이지?","잘못 본 거야. 나는 일하고 있었어."]),()=>M.sway(w,.8,t))}
 else if(o.k==="sus"){if(!M["s"+t]){M["s"+t]=1;M.acc[w]=t;M.sway(t,1.3,w)}if(G.P[t].bot)R(t,pick([`나는 ${G.P[t].team==="A"?placeOf(G.P[t]):pick(ST).p}에 있었어.`,"왜 나야? 증거 있어?","괜히 나한테 덮어씌우지 마."]))}
 else if(o.k==="meal"){if(!M["m"+t]){M["m"+t]=1;M.acc[w]=t;const s=G.slips[t];M.sway(t,s?s.t?2.8:1.7:.6,w)}if(G.P[t].bot)R(t,pick(["풀이 좀 질겨서 그랬어!","아니야, 맛있게 먹었다고.","목에 걸린 거야. 다들 그럴 때 있잖아."]))}
 else if(o.k==="ok"){if(!M["o"+t]){M["o"+t]=1;M.sway(t,-1.2,w)}}
 else if(o.k==="where"&&G.P[t].bot){const p=G.P[t],s=Object.entries(p.seen).filter(([j,z])=>G.P[j].alive&&+j!==t).sort((a,b)=>b[1].t-a[1].t)[0];R(t,p.team==="A"?`${placeOf(p)}에 있었어.${s?` 마지막에 ${josa(G.P[s[0]].n,"을","를")} 봤어.`:" 아무도 못 봤어."}`:`${pick(ST).p}에서 일했어. 혼자였어.`)}
 else{const b=alive().filter(p=>p.bot),n=b.find(p=>x.includes(p.n));if(n&&/봤|죽였|습격|먹|사냥/.test(x)&&!/[?？]/.test(x)){M.chat.pop();return speak(x,{k:"saw",t:n.id},w)}if(n&&/급식|풀|표정|이빨/.test(x)){M.chat.pop();return speak(x,{k:"meal",t:n.id},w)}if(n&&/수상|의심|육식|습격자|늑대|범인/.test(x)){M.chat.pop();return speak(x,{k:"sus",t:n.id},w)}if(n&&/[?？]|어디/.test(x)){M.chat.pop();return speak(x,{k:"where",t:n.id},w)}
  if(b.length)R(pick(b).id,/[?？]/.test(x)?pick(["잘 모르겠어…","나도 그게 궁금해."]):pick(["그럴 수도 있겠다.","음… 누구한테 투표할 거야?","일단 조금 더 들어 보자."]))}}
/*END*/
