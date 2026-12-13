// 옥외소화전 펌프 용량 계산서 매뉴얼 화면 캡처 — usage: node capture_odh.js <repoDir> <outDir>
// 규격: 1440×900 · DSF 1.25 (영상용 좁은 화면: MM_VW=720 MM_VH=1280 MM_DSF=2) · serviceWorkers block · _marks.json · _example.json(앱 엔진 결과)
// 입력은 앱의 캡처용 창구 window.__mmHyd(setSys · setSegs · setProj · setTab · setShowFormula)로 넣고, 결과는 window.HYDENG.calc(엔진)로 읽는다.
const {chromium}=require(process.env.MM_PW||'playwright');const fs=require('fs');const path=require('path');const {setup,server}=require('./serve');
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const VW=+(process.env.MM_VW||1440),VH=+(process.env.MM_VH||900),DSF=+(process.env.MM_DSF||1.25),PORT=8904;
const Z={e90:0,e45:0,teeB:0,teeS:0,gate:0,ball:0,angle:0,check:0};
const sg=(o)=>Object.assign({},Z,o);
/* 예제 A = 익산 ○○ 공장(지상 2층) — 옥외소화전 3개 설치 → 2개 · 실양정 8 m · 65 mm 고무내장호스 30 m(2본) · KS D 3507 · 최저 호스접결구 펌프 기준 6 m
   예제 B = ○○ 물류창고 — 6개 설치 → 2개 · 실양정 12 m · 65 mm 아마호스 45 m(3본) · 단지 순환 배관 길이 큼 · 125A
   예제 C = 경사지 연수원 — 4개 설치 → 2개 · 실양정 55 m(최고 소화전) · 최저 소화전 펌프보다 5 m 아래 → 감압장치 판정 */
const EX={
 A:{proj:{name:'익산시 ○○동 공장 신축공사',designer:'김만민',date:'2026-10-15'},sys:{hydrants:3,actualHead:8,hoseLen:30,hoseType:2,transType:1,pumpDia:100,pumpEff:60,pipeType:'SCH10',lowHead:6},
    segs:[sg({flow:700,dia:100,len:30,e90:4,teeS:2,gate:2,check:1}),sg({flow:350,dia:80,len:60,e90:3,teeS:2}),sg({flow:350,dia:65,len:5,e90:1,teeB:1,angle:1})]},
 B:{proj:{name:'○○ 물류센터 신축공사',designer:'김만민',date:'2026-10-15'},sys:{hydrants:6,actualHead:12,hoseLen:45,hoseType:1,transType:1,pumpDia:125,pumpEff:65,pipeType:'SCH10',lowHead:8},
    segs:[sg({flow:700,dia:125,len:40,e90:4,teeS:2,gate:2,check:1}),sg({flow:700,dia:100,len:220,e90:6,teeS:5,gate:2}),sg({flow:350,dia:80,len:40,e90:2,teeB:1,angle:1})]},
 C:{proj:{name:'○○ 연수원(경사지) 신축공사',designer:'김만민',date:'2026-10-15'},sys:{hydrants:4,actualHead:55,hoseLen:30,hoseType:2,transType:1,pumpDia:100,pumpEff:60,pipeType:'SCH10',lowHead:-5},
    segs:[sg({flow:700,dia:100,len:150,e90:6,teeS:3,gate:2,check:1}),sg({flow:350,dia:80,len:30,e90:2,teeB:1,angle:1})]},
};
const FREEZE=`(()=>{const T=new Date(2026,9,15,10,0,0).getTime();const D=Date;class F extends D{constructor(...a){if(a.length)super(...a);else super(T);}static now(){return T;}}window.Date=F;window.alert=()=>{};window.confirm=()=>true;try{localStorage.clear();localStorage.setItem('pwa-dismissed','1');}catch(e){}})()`;
const HIDE='#toast,.toast,#pwa-banner,#pwa-install-bar,#ios-guide-modal,.pwa-banner{display:none!important} .mm-hdr{position:static!important}';   /* 머리 고정(MM-HEADER)이 잘라 찍는 그림 윗부분을 가리므로 캡처 때만 푼다(2026-12-13) */
const HELP=`window.__vis=e=>e&&e.getClientRects().length>0;
window.__box=t=>{const h=[...document.querySelectorAll('.box-header,.box-hd')].find(x=>x.textContent.includes(t)&&__vis(x));return h?h.parentElement:null;};
window.__lab=t=>{const l=[...document.querySelectorAll('label')].find(x=>x.textContent.trim().startsWith(t)&&__vis(x));return l?l.parentElement:null;};
window.__card=t=>{const sp=[...document.querySelectorAll('span')].find(x=>x.textContent.trim().startsWith(t)&&__vis(x));return sp?sp.parentElement.parentElement:null;};
window.__row=t=>{const td=[...document.querySelectorAll('#report-zone td')].find(x=>x.textContent.trim()===t&&__vis(x));return td?td.parentElement:null;};
window.__find=sel=>{if(sel.startsWith('box:'))return __box(sel.slice(4));if(sel.startsWith('lab:'))return __lab(sel.slice(4));if(sel.startsWith('card:'))return __card(sel.slice(5));if(sel.startsWith('row:'))return __row(sel.slice(4));
 if(sel.startsWith('nth:')){const [q,i]=sel.slice(4).split('|');return [...document.querySelectorAll(q)].filter(__vis)[+i]||null;}
 for(const s of sel.split(',')){const e=[...document.querySelectorAll(s)].find(__vis);if(e)return e;}return null;};
window.__EX=${JSON.stringify(EX)};
window.__run=(k,tab)=>{const e=__EX[k];__mmHyd.setShowFormula(false);__mmHyd.setProj(e.proj);__mmHyd.setSys(e.sys);__mmHyd.setSegs(e.segs);__mmHyd.setTab(tab||0);window.scrollTo(0,0);};
window.__ex=k=>{const e=__EX[k];const c=HYDENG.calc(e.sys,e.segs);const r={};['A','Clpm','D','E','F','G','I','Jraw','J','M','N','O','Pkw','Php','waterTime','maxN','Pdis','Pshut','shutUser','hiPress','pipePressOK','hL','Plow','needPRV','hStar'].forEach(x=>r[x]=c[x]);
 r.seg=c.sdets.map(d=>({fric:d.fric,tl:d.tl,hl:d.hl}));r.vel=e.segs.map(s=>calcVelocity(s.flow,s.dia,e.sys.pipeType));return {in:e,R:r};};`;
const SHOTS=[
 {id:'s01_overview',pre:"__run('A',0)",clip:'viewport',m:[['.tab-bar-wrap','작업 탭 · 매뉴얼'],['.sum-bar','요약 바'],['box:Ⅰ-0','프로젝트 정보'],['box:Ⅰ-1','시스템 파라미터'],['box:Ⅰ-2','배관 구간 입력'],['.fml-fab','계산식 안내']]},
 {id:'s02_header',clip:'nth:.no-print|0',m:[['nth:.tab-bar-wrap button|0','① 데이터 입력'],['nth:.tab-bar-wrap button|1','② 계산 결과'],['nth:.tab-bar-wrap button|2','③ 계산서 출력'],['.tb-manual','📘 매뉴얼'],['.hdr-right','근거 · 공고 · 시행일']]},
 {id:'s03_project',clip:'box:Ⅰ-0',m:[['lab:공사명','공사명'],['lab:설계자','설계자'],['lab:작성일','작성일']]},
 {id:'s04_params',clip:'box:Ⅰ-1',m:[['lab:A. 설치 소화전','A. 설치 소화전 수 — 2개 이상이면 2개 적용'],['lab:F. 실양정','실양정'],['lab:F-1. 최저 소화전','최저 소화전 높이 — 감압 판정'],['lab:G. 호스 길이','호스 길이 15 · 30 · 45 m'],['lab:G-1. 호스 타입','65 mm 호스 종류'],['lab:K. 펌프 토출구경','펌프 구경'],['lab:K-1. 펌프 효율','펌프 효율'],['lab:L. 동력 전달방식','전달방식'],['lab:배관 종류','배관 종류(C값)'],['lab:S-1. 펌프 체절압력','S-1 체절압력(선택) — 배관 사용압력']]},
 {id:'s05_segments',clip:'box:Ⅰ-2',crop:1100,m:[['nth:#root table tbody tr|0','1구간 — 펌프 토출 100A'],['nth:#root table tbody tr|1','2구간 — 옥외 매설 80A'],['nth:#root table tbody tr|2','3구간 — 소화전 분기 65A'],['nth:button|__ADD__','＋ 구간 추가']]},
 {id:'s06_source',pre:"__mmHyd.setTab(1)",wait:800,clip:'box:Ⅱ-1',m:[['card:A. 동시사용','A. 소화전 수 — 2개'],['card:B. 개당 방수량','B. 350 L/min 이상'],['card:C. 펌프 토출량','C. 펌프 토출량'],['card:D. 수원 용량','D. 수원 2 × 7 m³'],['.mm-joint-note','겸용 시 각 설비 합산 안내(제11조)']]},
 {id:'s07_head',clip:'box:Ⅱ-2',m:[['card:E. 실양정','h₁ 실양정'],['card:F. 배관 마찰손실','h₂ 배관 마찰손실'],['card:G. 호스 마찰손실','h₃ 호스 마찰손실'],['card:H. 노즐 환산수두','h₄ 노즐 25 m'],['nth:.g-2 > div|1','소계 · 안전율 · 전양정'],['card:S. 배관 사용압력','S 배관 사용압력 — 체절압력'],['card:T. 최저 소화전','T 최저 소화전 방수압 — 감압'],['.mm-prv-note','0.7 MPa 이하(정격점 추정) — 성능곡선 확인']]},
 {id:'s08_power',clip:'box:Ⅱ-3',m:[['card:M. 토출량','Q 토출량'],['card:J. 전양정','H 전양정'],['card:O. 전달계수','K 전달계수'],['card:N. 펌프 효율','η 펌프 효율'],['card:P. 이론 출력','P 이론 출력']]},
 {id:'s09_b_head',pre:"__run('B',1)",wait:900,clip:'box:Ⅱ-2',m:[['card:F. 배관 마찰손실','긴 단지 배관 — h₂'],['card:G. 호스 마찰손실','65 mm 아마호스 45 m'],['nth:.g-2 > div|1','전양정']]},
 {id:'s10_b_power',clip:'box:Ⅱ-3',m:[['card:P. 이론 출력','P 이론 출력'],['card:Q. 선정 출력','표준 HP']]},
 {id:'s11_c_head',pre:"__run('C',1)",wait:900,clip:'box:Ⅱ-2',m:[['nth:.g-2 > div|1','전양정'],['card:S. 배관 사용압력','S 체절압력 1.2 MPa 이상 — 배관 부적합'],['card:T. 최저 소화전','감압장치 필요'],['.mm-prv-note','감압 검토 높이']]},
 {id:'s12_formula',pre:"__run('A',0);setTimeout(()=>__mmHyd.setShowFormula(true),50)",wait:900,fixed:true,clip:'.fml-box',m:[]},
 {id:'s13_formula_src',pre:"[...document.querySelectorAll('.fml-tab')][1].click()",wait:500,fixed:true,clip:'.fml-box',m:[]},
 {id:'s14_formula_head',pre:"[...document.querySelectorAll('.fml-tab')][2].click()",wait:500,fixed:true,clip:'.fml-box',post:"__mmHyd.setShowFormula(false)",m:[]},
 {id:'s15_a4',pre:"__run('A',2)",wait:1500,clip:'viewport',m:[['#btn-jpg','JPG 저장'],['.mm-btn-pdf','인쇄 · PDF'],['#report-zone','A4 계산서']]},
 {id:'s16_a4page',clip:'#report-zone',crop:2600,m:[['row:A','Ⅱ-1 수원 — A ~ D'],['row:E','Ⅱ-2 양정 — E ~ J'],['row:K','Ⅱ-3 동력 — K ~ Q'],['row:S','S · T 압력 판정']]},
 {id:"s20_proj_menu",pre:"__run('A',0);localStorage.setItem('MANMIN_PROJECT_V1',JSON.stringify({\"사업명\": \"○○ 지식산업센터 신축공사\", \"작성자\": \"김만민 건축사\", \"updated\": \"2026-11-09 10:00\", \"from\": \"제연설비\"}));window.scrollTo(0,0);document.querySelector('.mm-proj-btn').click()",wait:700,clip:'viewport',post:"document.querySelectorAll('.mm-proj-menu').forEach(e=>e.remove())",m:[[".mm-proj-btn", "「🏢 건물개요」 단추(오른쪽 아래)"], [".mm-proj-menu button[data-a=\"save\"]", "저장 — 지금 값 담기"], [".mm-proj-menu button[data-a=\"load\"]", "불러오기"], [".mm-proj-menu button[data-a=\"exp\"]", "파일로 내보내기(.json)"], [".mm-proj-menu button[data-a=\"imp\"]", "파일 가져오기"]]},
 {id:"s21_proj_load",pre:"(()=>{window.__mmK=MMProject.keys;window.__mmB=__mmK.map(k=>MMProject.fields(k).map(e=>e.value));const __sv=(e,v)=>{const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};const e=MMProject.fields('사업명')[0];if(e)__sv(e,'');localStorage.setItem('MANMIN_PROJECT_V1',JSON.stringify({\"사업명\": \"○○ 지식산업센터 신축공사\", \"작성자\": \"김만민 건축사\", \"updated\": \"2026-11-09 10:00\", \"from\": \"제연설비\"}));MMProject.load();})()",wait:900,fixed:true,clip:'.mm-proj-dlg',post:"(()=>{document.querySelectorAll('.mm-proj-back').forEach(e=>e.remove());const __sv=(e,v)=>{const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};__mmK.forEach((k,i)=>MMProject.fields(k).forEach((e,j)=>{if(e.value!==__mmB[i][j])__sv(e,__mmB[i][j]);}));localStorage.removeItem('MANMIN_PROJECT_V1');})()",m:[[".mm-proj-dlg input[type=checkbox]", "체크한 항목만 채움(빈 칸은 체크된 채로)"], [".mm-proj-dlg .mm-proj-warn", "이미 입력된 칸 — 직접 체크해야 덮어씀"], [".mm-proj-dlg .mm-proj-ok", "채우기"]]},
];
(async()=>{
 const s=await server(repo,PORT);const b=await chromium.launch({args:['--lang=ko-KR'],env:{...process.env,LANG:'ko_KR.UTF-8',LANGUAGE:'ko',LC_ALL:'ko_KR.UTF-8'}});
 const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:DSF,serviceWorkers:'block',locale:'ko-KR'});await setup(ctx);
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(FREEZE);
 await pg.goto(`http://127.0.0.1:${PORT}/index.html`);await pg.waitForFunction(()=>window.__mmHyd&&window.HYDENG,null,{timeout:20000});await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(1500);
 await pg.addStyleTag({content:HIDE});await pg.evaluate(HELP);
 const addIdx=await pg.evaluate(()=>[...document.querySelectorAll('button')].filter(__vis).findIndex(x=>x.textContent.includes('구간 추가')));
 SHOTS.forEach(S=>S.m.forEach(m=>{m[0]=m[0].replace('__ADD__',addIdx);}));
 const ex={};const meta={};
 for(const S of SHOTS){
  if(S.pre){try{await pg.evaluate(S.pre);}catch(e){errs.push(S.id+' pre '+e.message);}}
  await pg.waitForTimeout(S.wait||700);
  if(S.clip!=='viewport'&&!S.fixed){await pg.evaluate(c=>{const e=__find(c);if(e){window.scrollTo(0,e.getBoundingClientRect().top+scrollY-40);}},S.clip);await pg.waitForTimeout(500);}
  if(S.id==='s01_overview')ex.A=await pg.evaluate("__ex('A')");
  if(S.id==='s09_b_head')ex.B=await pg.evaluate("__ex('B')");
  if(S.id==='s11_c_head')ex.C=await pg.evaluate("__ex('C')");
  if(S.id==='s16_a4page')ex.A_a4=await pg.evaluate(()=>document.getElementById('report-zone').innerText.replace(/\s+/g,' '));
  if(S.id==='s06_source')ex.A_ui=await pg.evaluate(()=>document.querySelector('.sum-bar').innerText.replace(/\s+/g,' '));
  const info=await pg.evaluate(({S,VW,VH})=>{
   const abs=e=>{const r=e.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};};
   let clip;
   if(S.clip==='viewport'){clip={x:0,y:scrollY,width:VW,height:VH};}
   else{const el=__find(S.clip);if(!el)return {err:'clip '+S.clip};const a=abs(el);clip={x:a.x,y:a.y,width:a.w,height:a.h};
     const P=12;clip={x:Math.max(0,clip.x-P),y:Math.max(0,clip.y-P),width:clip.width+2*P,height:clip.height+2*P};
     if(S.crop&&clip.height>S.crop)clip.height=S.crop;}
   const marks=[];(S.m||[]).forEach(([sel,label],i)=>{const e=__find(sel);if(!e){marks.push({n:i+1,label,miss:sel});return;}const a=abs(e);
     marks.push({n:i+1,label,x:+((a.x-clip.x)/clip.width*100).toFixed(2),y:+((a.y-clip.y)/clip.height*100).toFixed(2),w:+(Math.min(a.w,clip.x+clip.width-a.x)/clip.width*100).toFixed(2),h:+(Math.min(a.h,clip.y+clip.height-a.y)/clip.height*100).toFixed(2)});});
   return {clip,marks};},{S,VW,VH});
  if(info.err){errs.push(S.id+' '+info.err);continue;}
  const c=info.clip;const cl={x:Math.max(0,c.x),y:Math.max(0,c.y),width:Math.min(c.width,VW-Math.max(0,c.x)),height:c.height};
  if(S.clip==='viewport'){await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:0,y:0,width:VW,height:VH}});}
  else if(S.fixed){const sx=await pg.evaluate(()=>scrollX),sy=await pg.evaluate(()=>scrollY);await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:Math.max(0,c.x-sx),y:Math.max(0,c.y-sy),width:Math.min(c.width,VW),height:Math.min(c.height,VH-Math.max(0,c.y-sy))}});}
  else{try{await pg.screenshot({path:path.join(out,S.id+'.png'),clip:cl,fullPage:true});}catch(e){errs.push(S.id+' shot '+JSON.stringify(cl));continue;}}
  meta[S.id]={w:Math.round(cl.width),h:Math.round(Math.min(cl.height,S.fixed?VH:1e9)),marks:info.marks};
  if(S.post){try{await pg.evaluate(S.post);}catch(e){errs.push(S.id+' post '+e.message);}await pg.waitForTimeout(400);}
 }
 const mctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'ko-KR'});await setup(mctx);
 const mp=await mctx.newPage();await mp.addInitScript(FREEZE);
 await mp.goto(`http://127.0.0.1:${PORT}/index.html`);await mp.waitForFunction(()=>window.__mmHyd,null,{timeout:20000});await mp.waitForTimeout(1500);
 await mp.addStyleTag({content:HIDE});await mp.evaluate(HELP);await mp.evaluate("__run('A',0)");await mp.waitForTimeout(800);
 await mp.evaluate(()=>{const e=__box('Ⅰ-1');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-12);});await mp.waitForTimeout(600);
 await mp.screenshot({path:path.join(out,'s17_mobile_main.png')});meta['s17_mobile_main']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{__mmHyd.setTab(1);window.scrollTo(0,0);});await mp.waitForTimeout(900);
 await mp.screenshot({path:path.join(out,'s18_mobile_result.png')});meta['s18_mobile_result']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{__mmHyd.setTab(2);window.scrollTo(0,0);});await mp.waitForTimeout(1500);
 await mp.screenshot({path:path.join(out,'s19_mobile_a4.png')});meta['s19_mobile_a4']={w:390,h:844,marks:[]};
 ex.mobile=await mp.evaluate(()=>({page:document.documentElement.scrollWidth,vw:innerWidth}));
 fs.writeFileSync(path.join(out,'_marks.json'),JSON.stringify(meta,null,1));fs.writeFileSync(path.join(out,'_example.json'),JSON.stringify(ex,null,1));
 const miss=[];Object.entries(meta).forEach(([k,v])=>v.marks.forEach(m=>{if(m.miss)miss.push(k+':'+m.miss);else if(m.x<0||m.y<0||m.x+m.w>100.5||m.y+m.h>100.5||m.w<=0||m.h<=0)miss.push(k+':OUT '+m.label+' '+m.x+','+m.y+','+m.w+','+m.h);}));
 const sh=o=>o&&{A:o.R.A,Q:o.R.Clpm,D:o.R.D,F:o.R.F,G:o.R.G,J:o.R.J,P:o.R.Pkw,HP:o.R.Php,S:o.R.Pdis,Sh:o.R.Pshut,ok:o.R.pipePressOK,T:o.R.Plow,PRV:o.R.needPRV,hs:o.R.hStar,vel:o.R.vel};
 console.log(JSON.stringify({A:sh(ex.A),B:sh(ex.B),C:sh(ex.C),mobile:ex.mobile,sizes:Object.fromEntries(Object.entries(meta).map(([k,v])=>[k,v.w+'x'+v.h])),miss,errs:errs.slice(0,15)},null,1));
 await b.close();s.close();
})();
