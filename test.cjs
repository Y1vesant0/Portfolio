const fs=require('fs'),vm=require('vm'),assert=require('assert')
const script=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
const el={classList:{remove(){}},children:Array.from({length:8},(_,i)=>({offsetLeft:i*370+15,offsetWidth:360,setAttribute(){}})),clientWidth:390,scrollTo(o){this.x=o.left}}
const main={},nav={children:el.children}
const ctx={requestAnimationFrame:fn=>fn(),document:{querySelectorAll:()=>[],querySelector:s=>s==='nav'?nav:s==='main'?main:el},window:{scrollTo(){}},location:{hash:''},matchMedia:()=>({matches:true})}
vm.runInNewContext(script,ctx)
for(const [i,id] of ['ai','metaverse','pace-lab','archive','about'].entries()){
 ctx.location.hash='#'+id;ctx.route();assert(!main.hidden&&main.innerHTML.includes('<article>'))
 ctx.location.hash='#home';ctx.route();assert(!el.hidden&&el.x===(i+1)*370)
}
console.log('5 routes and returns OK')

ctx.location.hash='#pace-lab';ctx.route();assert(main.innerHTML.includes('href="https://y1vesant0.github.io/Pacelab/"'));assert(!el.innerHTML.includes('https://y1vesant0.github.io/Pacelab/'));assert(el.innerHTML.includes('#pace-lab'));assert(el.innerHTML.includes('Personal Project'));assert(main.innerHTML.includes('DESIGN DECISIONS'));assert(!main.innerHTML.includes('<iframe'));ctx.location.hash='#home';ctx.route();console.log('Personal Project opens internal Pace Lab introduction with service links')
assert.equal(el.innerHTML.match(/<tspan/g).length,3);console.log('3 inline faces OK')
Object.assign(el,{scrollLeft:0,classList:{add(){},remove(){}},setPointerCapture(){},scrollTo(o){this.scrollLeft=o.left}})
function gesture(dx,ms=350,type='pointerup'){
 const event={pointerId:1,pointerType:'mouse',isPrimary:true,button:0,clientX:200,clientY:100,timeStamp:0}
 el.onpointerdown(event)
 event.clientX-=dx;event.timeStamp=ms
 el.onpointermove(event)
 // A capture event from a child must not end the gallery drag.
 el.onlostpointercapture({...event,type:'lostpointercapture',target:el.children[0]})
 event.type=type;el[type==='pointerup'?'onpointerup':'onpointercancel'](event)
 let blocked=false
 el.onclick({detail:1,preventDefault(){blocked=true}})
 return [el.scrollLeft,blocked]
}
for(const width of [320,360,390,430,768,1280]){
 el.clientWidth=width
 for(const [i,c] of el.children.entries()){c.offsetWidth=width-30;c.offsetLeft=i*(width-20)+15}
 ctx.go(0,true)
 const step=width-20
 assert.deepEqual(gesture(-140),[0,true])
 assert.deepEqual(gesture(120),[step,true])
 assert.deepEqual(gesture(2),[step,false])
 assert.deepEqual(gesture(20),[step,true])
 assert.deepEqual(gesture(28,40),[2*step,true])
 assert.deepEqual(gesture(180,100,'pointercancel'),[2*step,true])
 assert.deepEqual(gesture(-120),[step,true])
 ctx.go(5,true);assert.deepEqual(gesture(120),[5*step,true])
 console.log(width,'swipe checks passed')
}

// Touch movement belongs to the native scroll container, not the mouse handler.
ctx.go(0,true)
const touch={pointerType:'touch',pointerId:2,isPrimary:true,button:0,clientX:250,clientY:100}
el.onpointerdown(touch)
el.onpointermove({...touch,clientX:80})
el.onpointercancel({...touch,type:'pointercancel'})
assert.equal(el.scrollLeft,0)
el.scrollLeft=el.children[1].offsetLeft-el.children[0].offsetLeft
el.onscroll()
assert.equal(vm.runInNewContext('current',ctx),1)
console.log('Native touch scroll and index synchronization OK')

let cb
ctx.performance={now:()=>0}
ctx.requestAnimationFrame=fn=>{cb=fn;return 1}
ctx.cancelAnimationFrame=()=>{cb=null}
vm.runInNewContext('reduced.matches=false',ctx)
ctx.go(0,true)
ctx.go(1)
cb(100);assert(el.scrollLeft>0&&el.scrollLeft<1260)
cb(550);assert.equal(el.scrollLeft,1260)
ctx.go(4);cb(50);ctx.go(2);cb(550);assert.equal(el.scrollLeft,2520)
console.log('easing and rapid redirects OK')
vm.runInNewContext('reduced.matches=true',ctx);main.querySelector=undefined
ctx.location.hash='#ai';ctx.route()
assert.equal((main.innerHTML.match(/data-index=/g)||[]).length,8)
assert.equal((main.innerHTML.match(/data-cue=/g)||[]).length,0)
assert(main.innerHTML.includes('VIRTUAL TRY-ON'))

let all=main.innerHTML
for(let i=0;i<8;i++)all+=vm.runInNewContext('display12('+i+')',ctx)
const embedded=fs.readFileSync('portfolio-v21.html','utf8')
const files=JSON.parse(embedded.match(/const visuals=(.*)/)[1])
const visualPaths=JSON.parse(fs.readFileSync('dist/index.html','utf8').match(/const visuals=(.*)/)[1])
for(const i of Object.keys(files)){
 const file=visualPaths[i]
 assert((all+vm.runInNewContext('aboutCase()',ctx)+vm.runInNewContext('paceCase()',ctx)+vm.runInNewContext('metaverseCase()',ctx)+vm.runInNewContext('archiveCase()',ctx)).includes(file),file)
 assert.deepEqual(Buffer.from(files[i].split(',')[1],'base64'),fs.readFileSync('dist/'+file))
}
console.log('All visible sources match embedded bytes')
assert(!/time12|E-OT|brandGallery|BRAND VISUALS/.test(embedded))

assert(!/cue12|fix12|data-cue|cue16|테이크백이 길어요/.test(embedded));assert.equal((ctx.feedback12().match(/<img/g)||[]).length,1);assert(!ctx.feedback12().includes('<button'));
const order=['APP OVERVIEW','CAPTURE','02　/　ANALYSIS','SMART COACHING','VIRTUAL TRY-ON','YOLO · IMPACT','<footer>'].map(x=>main.innerHTML.indexOf(x))
assert(order.every((v,i)=>v>=0&&(!i||v>order[i-1])))
assert(main.innerHTML.includes('kinnex-11.png')&&main.innerHTML.includes('kinnex-12.png')&&!main.innerHTML.includes('data-color'))
console.log(order)
assert(main.innerHTML.includes('인하우스 코드'))
assert(main.innerHTML.includes('POC'))
assert(main.innerHTML.includes('KSPO'))
assert(main.innerHTML.includes('ASPN'))
assert(main.innerHTML.indexOf('PRODUCT STRATEGY')<main.innerHTML.indexOf('APP OVERVIEW'))
assert(main.innerHTML.indexOf('REVIEW & NEXT STEPS')>main.innerHTML.indexOf('YOLO · IMPACT'))
console.log('PM context, collaboration and external review present')

assert(main.innerHTML.includes('COCO'))
assert(main.innerHTML.includes('파인튜닝'))
assert(main.innerHTML.includes('수강생'))
console.log('Pose fine-tuning narrative and impact concept present')

assert.equal((main.innerHTML.match(/class="pt-slide"/g)||[]).length,8)
assert(main.innerHTML.indexOf('PRODUCT PRESENTATION')>main.innerHTML.indexOf('REVIEW & NEXT STEPS'))
const modalImage={},modalPrev={},modalNext={},modalClose={},modalStage={}
const modalButtons=Array.from({length:8},()=>({focus(){this.focused=true}}))
const modalSlides=modalButtons.map((button,i)=>({offsetLeft:i*390,querySelector:s=>s==='button'?button:{src:'slide-'+i,alt:'Slide '+i}}))
const modalTrack={children:modalSlides,scrollLeft:0,clientWidth:390,scrollTo(o){this.scrollLeft=o.left}}
const modalDialog={showModal(){this.open=true},close(){this.open=false;this.onclose()}}
const modalNodes={'.pt-track':modalTrack,'.pt-modal':modalDialog,'.pt-modal-image':modalImage,'.pt-modal-prev':modalPrev,'.pt-modal-next':modalNext,'.pt-close':modalClose,'.pt-modal-stage':modalStage}
main.querySelector=s=>s==='[data-product-deck]'?{querySelector:k=>modalNodes[k]}:undefined
ctx.setupProductDeck()
modalButtons[2].onclick();assert(modalDialog.open);assert.equal(modalImage.src,'slide-2')
modalNext.onclick();assert.equal(modalImage.src,'slide-3')
modalPrev.onclick();assert.equal(modalImage.src,'slide-2')
modalDialog.onkeydown({key:'End',preventDefault(){},stopPropagation(){}});assert(modalNext.disabled);assert.equal(modalImage.src,'slide-7')
modalNext.onclick();assert.equal(modalImage.src,'slide-7')
modalDialog.onkeydown({key:'Home',preventDefault(){},stopPropagation(){}});assert(modalPrev.disabled)
modalStage.onpointerdown({isPrimary:true,button:0,pointerId:1,clientX:200,clientY:100})
modalStage.onpointerup({pointerId:1,clientX:80,clientY:103});assert.equal(modalImage.src,'slide-1')
modalClose.onclick();assert(!modalDialog.open);assert(modalButtons[2].focused)
assert(!main.innerHTML.includes('pt-controls'));assert(!main.innerHTML.includes('pt-hint'));assert(!main.innerHTML.includes('넘겨 확인하세요'))
console.log('PT modal: image selection, navigation, boundaries, keyboard, swipe, close and focus return OK')

assert(!Object.hasOwn(files,'14'))
assert(!fs.existsSync('dist/assets/kinnex-14.png'))
assert(!main.innerHTML.includes('kinnex-14.png'))
console.log('Removed image is absent from page, embedded HTML and output assets')

assert(!vm.runInNewContext('planningCase()',ctx).includes('case-evidence'))
assert(!main.innerHTML.includes('제품 추천과 수익 모델 기획 자료 보기'))
console.log('PT material appears only in the bottom slide deck')

for(const i of [3,4,5,6,7])assert(vm.runInNewContext('display12('+i+')',ctx).includes('analysis-crop'))
for(const i of [0,1,2])assert(!vm.runInNewContext('display12('+i+')',ctx).includes('analysis-crop'))
console.log('Five analysis screens start at their tabs; overview screens stay intact')
assert(!main.innerHTML.includes('id="scrub"'))
assert(main.innerHTML.includes('kinnex-27.png')&&main.innerHTML.includes('kinnex-29.jpg'))
assert(main.innerHTML.includes('YOLO Segmentation')&&main.innerHTML.includes('객체 검출'))
assert(!main.innerHTML.includes('타점 후보 확인'))
assert(!Object.hasOwn(files,'28'))
assert(!fs.existsSync('dist/assets/kinnex-28.png'))
console.log('Updated coaching screen and segmentation examples; candidate image removed')

let autoplayTick,clearedTimer
ctx.window.setInterval=(fn,ms)=>{assert.equal(ms,5000);autoplayTick=fn;return 77}
ctx.window.clearInterval=id=>{clearedTimer=id}
ctx.window.innerHeight=844
const autoPause={setAttribute(k,v){this[k]=v}}
modalNodes['.pt-autoplay']=autoPause
modalTrack.getBoundingClientRect=()=>({top:100,bottom:400})
const autoDeck={querySelector:k=>modalNodes[k],contains:()=>false}
main.querySelector=s=>s==='[data-product-deck]'?autoDeck:undefined
vm.runInNewContext('reduced.matches=false',ctx)
ctx.setupProductDeck()
modalTrack.scrollLeft=0;autoplayTick();assert.equal(modalTrack.scrollLeft,390)
modalTrack.scrollLeft=2730;autoplayTick();assert.equal(modalTrack.scrollLeft,0)
autoPause.onclick();autoplayTick();assert.equal(modalTrack.scrollLeft,0)
autoPause.onclick();modalDialog.open=true;autoplayTick();assert.equal(modalTrack.scrollLeft,0)
modalDialog.open=false;vm.runInNewContext('reduced.matches=true',ctx);autoplayTick();assert.equal(modalTrack.scrollLeft,0)
vm.runInNewContext('cleanupProductDeck()',ctx);assert.equal(clearedTimer,77)
console.log('PT autoplay: 5-second advance, loop, pause, modal stop, reduced motion and cleanup OK')

const aboutHtml=vm.runInNewContext('aboutCase()',ctx)
for(const name of ['신사유람단','벌스워크','애드니즈컴퍼니','케이패밀리 코퍼레이션','주식회사 가자트립','SHARYSHA','바다숲그룹','래피드corp.','RMP스포츠 / 바자VAZA'])assert(aboutHtml.includes(name))
assert.equal((aboutHtml.match(/<details /g)||[]).length,4)
for(const label of ['첨부 자료','구직 조건','인재 배지','적극 구직','다음 팀에서 기대하는 것'])assert(!aboutHtml.includes(label))
assert(aboutHtml.includes('2015년 중퇴')&&aboutHtml.includes('보유 스킬'))
console.log('About: 9 career entries, 4 disclosures, concise skills and requested exclusions OK')


assert(aboutHtml.includes('kinnex-30.png'))
assert(!aboutHtml.includes('프로필 사진을 추가할 공간'))
console.log('About profile photo included')

assert(vm.runInNewContext('paceCase()',ctx).includes('kinnex-31.png'))
console.log('Pace Lab uses supplied logo')

const designedPace=vm.runInNewContext('paceCase()',ctx)
for(const i of [31,33,34,35,74,75,76,77,78])assert(designedPace.includes('kinnex-'+i+'.png'))
assert(designedPace.includes('BRAND EXPERIENCE')&&designedPace.includes('instagram.com/pacelabofficial/'))
console.log('Pace Lab editorial: supplied logo, UI capture and all 3 running visuals included')
const paceHero=designedPace.split('<section class="pace-context">')[0]
assert.equal((paceHero.match(/class="hero-phone"/g)||[]).length,3)
assert.deepEqual([...paceHero.matchAll(/data-slot="([^"]+)" data-screen="([^"]+)"/g)].map(m=>m.slice(1)),[
 ['left','러닝 기록'],['center','홈'],['right','훈련 분석']
])
assert.deepEqual([...paceHero.matchAll(/src="assets\/kinnex-(\d+)\.png"/g)].map(m=>+m[1]),[31,76,74,77])
assert(!Object.hasOwn(files,32)&&!designedPace.includes('kinnex-32.png'))
assert(vm.runInNewContext('archiveCase()',ctx).includes('kinnex-78.png'))
assert(designedPace.includes('페이스와 심박 비교')&&designedPace.includes('러닝 기록 가져오기'))
assert(!paceHero.includes('kinnex-35.png')&&designedPace.split('BRAND EXPERIENCE')[1].includes('kinnex-35.png'))
assert.equal((designedPace.match(/href="https:\/\/y1vesant0.github.io\/Pacelab\/" target="_blank" rel="noopener"/g)||[]).length,2)
console.log('Pace Lab: five original captures, home centred, updated archive and service links OK')
{
 const log=designedPace.split('<section class="pace-log"')[1].split('</section>')[0]
 const steps=['THE STARTING POINT','바이브 코딩','DESIGN DECISIONS','페이스 계산과 저장','MY RUNNING LOG','BRAND EXPERIENCE']
 const pos=steps.map(step=>designedPace.indexOf(step))
 assert(pos.every((n,i)=>n>=0&&(!i||n>pos[i-1])))
 assert(designedPace.includes('혼자 기획')&&log.includes('직접 입력'))
 const runs=[...log.matchAll(/<th scope="row">(\d+월 \d+일)<\/th><td>(\d+)′(\d+)″ .*?<td>(\d+) /g)]
   .map(([,date,min,sec,hr])=>[date,+min*60 + +sec,+hr])
 assert.deepEqual(runs,[['11월 30일',322,176],['12월 15일',353,177]])
 assert(log.includes((runs[1][1]-runs[0][1])+'초 빠르게')&&log.includes((runs[1][2]-runs[0][2])+'bpm 낮았습니다'))
 assert(log.includes('<details><summary>러닝 기록 원본 보기</summary>')&&log.includes('kinnex-76.png'))
 console.log('Pace Lab: solo development, both 3 km runs, pace and heart-rate differences and original screenshot OK')
}

const metaHtml=vm.runInNewContext('metaverseCase()',ctx)
for(const label of ['NMIXX Adventure World','K-POP Rhythm Game','고양이천국','업업업','15%','20%','99.8만','69.7만'])assert(metaHtml.includes(label))
assert(metaHtml.includes('Unity')&&metaHtml.includes('Roblox Studio')&&metaHtml.includes('Lua'))
console.log('Metaverse case: role, implementation, 4 projects and UI library outcomes present')

for(const label of ['PLATFORM UX STRATEGY','ZEPETO · NMIXX','ROBLOX · YOUTUBE','12.2만 회','35,212회','포토카드','CAT HOLIC'])assert(vm.runInNewContext('metaverseCase()',ctx).includes(label))
console.log('Metaverse source-based narrative: NMIXX design process, Roblox contribution and dated outcomes')

const visualMeta=vm.runInNewContext('metaverseCase()',ctx)
assert(!visualMeta.includes('05 / UI SYSTEM')&&!visualMeta.includes('벌스워크 게임 소개'))
for(const i of [36,40])assert(visualMeta.includes('kinnex-'+i+'.png'))
console.log('Metaverse: section 05 and company link removed; 2 original PDF visuals integrated')

const graphicMeta=vm.runInNewContext('metaverseCase()',ctx)
assert(graphicMeta.includes('kinnex-41.jpg')&&graphicMeta.includes('kinnex-42.jpg'))
for(const i of [43,44,45])assert(graphicMeta.includes('kinnex-'+i+'.png'))
assert(graphicMeta.includes('PLATFORM VISUAL')&&graphicMeta.includes('IN-GAME UI'))
console.log('Metaverse graphics: supplied platform art and 3 original game interactions integrated')

const robloxVisuals=vm.runInNewContext('metaverseCase()',ctx)
for(const [i,ext] of [[48,'jpg'],[47,'png'],[59,'png']])assert(robloxVisuals.includes('kinnex-'+i+'.'+ext))
assert(robloxVisuals.includes('LIVE PLAY / 업업업')&&robloxVisuals.includes('플랫폼 브랜드 비주얼'))
console.log('Roblox visuals: actual live capture, project logo and event image included')

const rollingMeta=vm.runInNewContext('metaverseCase()',ctx)
assert(rollingMeta.indexOf('data-more-games')>rollingMeta.indexOf('04 / OTHER PROJECTS'))
assert(rollingMeta.indexOf('data-more-games')<rollingMeta.indexOf('<footer>'))
assert.equal((vm.runInNewContext('moreGames()',ctx).match(/class="more-game-card"/g)||[]).length,14)
assert(rollingMeta.includes('aria-hidden="true" inert'))
console.log('More Games: bottom placement, 7 confirmed thumbnails, seamless loop and accessible clone')

assert(vm.runInNewContext('poster(0)',ctx).includes('UX/UI designer'))
assert(vm.runInNewContext('poster(0)',ctx).includes('is a PM and'))
assert(vm.runInNewContext('metaverseMetricSources()',ctx).includes('인게임 마케팅 퍼포먼스 그래프'))
assert(vm.runInNewContext('aboutCase()',ctx).includes('Google Analytics(GA)'))
console.log('PM/UX identity and separate game vs app/web measurement sources verified')

// Shared detail motion includes visual and resume blocks, avoids nested motion,
// respects reduced motion, and remains usable without IntersectionObserver.
{
 const detailSource=script.slice(script.indexOf('function showDetail(){'),script.indexOf('let current=0,lastWheel=0'));
 for(const className of ['kx','pace-page','meta-page','about-page','']){
  const heading={tagName:'H2',contains:()=>false};
  const article={tagName:'ARTICLE',contains:el=>el===heading};
  const figure={tagName:'FIGURE',contains:()=>false};
  const details={tagName:'DETAILS',contains:()=>false};
  const dl={tagName:'DL',contains:()=>false};
  const section={tagName:'SECTION',children:[article,figure],contains:()=>false};
  const blocks=className==='kx'?[section]:[article,heading,figure,details,dl];
  const observed=[],unobserved=[],animated=[];
  let callback,selected='';
  const motion={reduced:{matches:false},m:{className,hidden:false,querySelector:()=>null,querySelectorAll:s=>{selected=s;return blocks}},window:{IntersectionObserver:true},reveal:el=>{if(el)animated.push(el)},IntersectionObserver:function(cb){callback=cb;this.observe=el=>observed.push(el);this.unobserve=el=>unobserved.push(el)}};
  vm.runInNewContext(detailSource+';showDetail()',motion);
  assert.equal(observed.length,className==='kx'?1:4);
  if(className!=='kx')for(const type of ['figure','details','dl'])assert(selected.includes(type));
  callback(observed.map(target=>({target,isIntersecting:false})));assert.equal(animated.length,0);
  callback(observed.map(target=>({target,isIntersecting:true})));assert.equal(unobserved.length,observed.length);
  assert(!animated.includes(heading));assert(animated.includes(figure));
  animated.length=0;motion.reduced.matches=true;vm.runInNewContext('showDetail()',motion);assert.equal(animated.length,0);
  motion.reduced.matches=false;motion.window.IntersectionObserver=false;vm.runInNewContext('showDetail()',motion);assert.equal(animated.length,observed.length);
 }
 console.log('All detail pages: image/resume motion coverage, nesting, reduced motion and observer fallback OK');
}

{
 const archiveSource=script.slice(script.indexOf('const archiveWorks='),script.indexOf('function aboutCase(){'));
 const filters=['All','Brand','Product'].map(value=>({dataset:{vaFilter:value},setAttribute(name,value){this[name]=value}}));
 const archiveItems=vm.runInNewContext(archiveSource+';archiveWorks', {visuals:visualPaths});
 const cards=Array.from(archiveItems,work=>({dataset:{vaCategory:work.category}}));
 const openers=cards.map((_,i)=>({dataset:{vaIndex:String(i)},focus(){this.focused=true}}));
 const fields={img:{},h2:{},small:{},p:{},'.va-close':{}};
 const total={};let opened=0,closed=0;
 const modal={querySelector:key=>fields[key],showModal(){opened++},close(){closed++;this.onclose?.()},getBoundingClientRect:()=>({left:10,right:100,top:10,bottom:100})};
 const scope={visuals:visualPaths,reveal(){},m:{querySelector:key=>key==='.va-modal'?modal:total,querySelectorAll:key=>key==='.va-item'?cards:key==='[data-va-filter]'?filters:openers}};
 vm.runInNewContext(archiveSource+';setupArchive()',scope);
 const markup=vm.runInNewContext('archiveCase()',scope);
 assert.equal((markup.match(/class="va-item"/g)||[]).length,12);
 assert(markup.includes('aria-haspopup="dialog"')&&markup.includes('aria-labelledby="va-modal-title"'));
 filters[1].onclick();assert.equal(cards.filter(card=>!card.hidden).length,9);assert.equal(total.textContent,'9 works');assert.equal(filters[1]['aria-pressed'],'true');
 filters[2].onclick();assert.equal(cards.filter(card=>!card.hidden).length,3);assert(cards.every(card=>card.hidden===(card.dataset.vaCategory!=='Product')));
 filters[0].onclick();assert(cards.every(card=>!card.hidden));assert.equal(total.textContent,'12 works');
 for(const opener of openers){opener.onclick();assert(fields.img.src&&fields.img.alt&&fields.h2.textContent&&fields.small.textContent&&fields.p.textContent)}
 assert.equal(opened,12);fields['.va-close'].onclick();assert.equal(closed,1);assert(openers.at(-1).focused);
 modal.onclick({target:modal,clientX:50,clientY:50});assert.equal(closed,1);
 modal.onclick({target:modal,clientX:0,clientY:0});assert.equal(closed,2);
 console.log('Visual Archive: 12 supplied artworks, filters, modal content, close and focus restoration OK');
}

{
 const demoSource=script.slice(script.indexOf('const demoClips='),script.indexOf('function planningCase(){'));
 const buttons=[0,1].map((i)=>({dataset:{demoIndex:String(i)},pressed:String(i===0),getAttribute(){return this.pressed},setAttribute(name,value){this.pressed=value}}));
 let pauses=0,loads=0,portrait=false;
 const player={pause(){pauses++},load(){loads++},setAttribute(){}};
 const caption={};const summary={};const duration={};
 const stage={classList:{toggle(name,value){portrait=value}}};
 const parts={'#kinnex-demo-player':player,'.demo-stage':stage,'.demo-caption h3':caption,'.demo-caption p':summary,'.demo-duration':duration};
 const scope={m:{querySelector:selector=>parts[selector],querySelectorAll:()=>buttons}};
 vm.runInNewContext(demoSource+';setupDemo()',scope);
 const markup=vm.runInNewContext('demoCase()',scope);
 assert(markup.includes('controls playsinline preload="none"'));
 assert(!markup.includes('autoplay'));
 buttons[0].onclick();assert.equal(pauses,0);
 buttons[1].onclick();assert.equal(pauses,1);assert.equal(loads,1);assert(portrait);assert.equal(player.src,'assets/videos/b2b.mp4');assert.equal(buttons[1].pressed,'true');assert.equal(duration.textContent,'3:59');assert(caption.textContent.includes('B2B'));
 buttons[0].onclick();assert.equal(pauses,2);assert(!portrait);assert.equal(player.src,'assets/videos/app.mp4');assert.equal(duration.textContent,'3:15');
 const sports=vm.runInNewContext('sportsCase()',ctx);
 assert(sports.indexOf('case-hero')<sports.indexOf('case-demo')&&sports.indexOf('case-demo')<sports.indexOf('case-context'));
 for(const file of ['app.mp4','b2b.mp4','app.jpg','b2b.jpg'])assert.deepEqual(fs.readFileSync('assets/videos/'+file),fs.readFileSync('dist/assets/videos/'+file));
 console.log('KINNEX demos: hero placement, app/B2B switching, pause, no autoplay, deferred loading and deployed media OK');
}

{
 const fitting=vm.runInNewContext('fittingCase()',ctx);
 for(const text of ['Aleph 2.0','YOLO 스켈레톤','백엔드','제품 썸네일','GAN','검수·데이터 선별','재학습','확산 모델'])assert(fitting.includes(text));
 assert.equal((fitting.match(/<li>/g)||[]).length,4);
 assert(fitting.includes(visualPaths[67])&&fitting.includes(visualPaths[68]));
 console.log('Fitting: body mapping, product data, Aleph editing, reviewed GAN retraining and two reference diagrams OK');
}

{
 const poc=vm.runInNewContext('analysisPocCase()',ctx);
 for(const text of ['474','60 fps','7.9초','4건','YOLOv8n-pose','pose·impacts','px/frame'])assert(poc.includes(text));
 assert.equal((poc.match(/<tr>/g)||[]).length,4);
 const sports=vm.runInNewContext('sportsCase()',ctx);assert(sports.indexOf('02　/　ANALYSIS')<sports.indexOf('analysis-poc'));assert(sports.indexOf('analysis-poc')<sports.indexOf('SMART COACHING'));
 assert(!sports.includes('운동 데이터를 개인화 제품 추천에 활용하는 사업 모델을 검토했습니다.'));
 for(const file of ['analysis-poc.mp4','analysis-poc.jpg'])assert.deepEqual(fs.readFileSync('assets/videos/'+file),fs.readFileSync('dist/assets/videos/'+file));
 console.log('Analysis PoC: source-backed 474-frame log, video, sample table, evidence scope and fitting paragraph removal OK');
}

{
 const poc=vm.runInNewContext('analysisPocCase()',ctx);
 const checks=poc.split('<div class="poc-checks">')[1].split('</div>')[0];
 assert.equal((checks.match(/<details /g)||[]).length,3);assert(!checks.includes(' open'));
 const fitting=vm.runInNewContext('fittingCase()',ctx);
 assert.equal((fitting.match(/<figure class="fitting-example">/g)||[]).length,4);
 assert.equal((fitting.match(/<details class="tech-disclosure/g)||[]).length,3);
 assert(!fitting.includes('<details class="tech-disclosure" open'));
 const sports=vm.runInNewContext('sportsCase()',ctx);
 assert.equal((sports.match(/BEHIND THE ANALYSIS/g)||[]).length,1);
 assert(sports.indexOf('APP OVERVIEW')<sports.indexOf('BEHIND THE ANALYSIS')&&sports.indexOf('BEHIND THE ANALYSIS')<sports.indexOf('02　/　ANALYSIS'));
 const rolling=vm.runInNewContext('moreGames()',ctx);
 assert(!rolling.includes('<h3>'));assert.equal((rolling.match(/class="more-game-card"/g)||[]).length,14);
 console.log('Refined layouts: closed PoC/GAN disclosures, four fitting examples, capture after app preview, thumbnail-only marquee OK');
}

{
 const responsibilities=ctx.planningCase()
 assert.equal((responsibilities.match(/<li>/g)||[]).length,4)
 for(const term of ['PMF','실사용자','개발팀과 함께 동작 분석 PoC를 제작','개발 작업 요청과 일정 관리','지원사업 관리','정보 구조']){
  assert(responsibilities.includes(term),term)
  assert(aboutHtml.includes(term),term)
 }
 assert(Object.hasOwn(files,4),'Keep the original KINNEX artwork in Visual Archive')
 const rendered=ctx.sportsCase()
 assert(!rendered.includes('kinnex-4.png'))
 const graphs=ctx.swingSignals()
 assert(rendered.indexOf(graphs)>rendered.indexOf('YOLO · IMPACT'))
 assert(rendered.indexOf(graphs)<rendered.indexOf('REVIEW & NEXT STEPS'))
 assert.equal((graphs.match(/<figcaption>/g)||[]).length,5)
 assert.deepEqual([...graphs.matchAll(/src="assets\/kinnex-(\d+)\.png"/g)].map(m=>+m[1]),[69,70,71,72,73])
 assert(graphs.includes('손목 속도')&&!graphs.includes('헤드 속도'))
 vm.runInNewContext('reduced.matches=true',ctx)
 const hero=ctx.sportsHero()
 assert(rendered.includes(hero)&&rendered.indexOf(hero)<rendered.indexOf('PRODUCT STRATEGY'))
 assert(hero.includes('내 스윙을 읽는<br> AI 테니스 코치.'))
 assert.deepEqual([...hero.matchAll(/src="assets\/kinnex-(\d+)\.png"/g)].map(m=>+m[1]),[3,0,7])
 let animations=0
 const phones=[...hero.matchAll(/data-slot="([^"]+)" data-screen="([^"]+)"/g)].map(([,slot,screen])=>({
  dataset:{slot,screen},firstElementChild:{animate(){animations++}},setAttribute(k,v){this[k]=v}
 }))
 main.querySelector=s=>s==='.hero-fan'?{children:phones}:undefined
 ctx.setupHero()
 function checkFan(slots){
  assert.deepEqual(phones.map(p=>p.dataset.slot),slots)
  assert.deepEqual(phones.map(p=>p['aria-pressed']),slots.map(s=>String(s==='center')))
 }
 checkFan(['left','center','right'])
 phones[1].onclick()
 phones[2].onclick()
 checkFan(['left','right','center'])
 phones[0].onclick()
 checkFan(['center','right','left'])
 assert.equal(animations,0)
 vm.runInNewContext('reduced.matches=false',ctx)
 phones[0].onclick()
 assert.equal(animations,2)
 checkFan(['center','right','left'])
 console.log('KINNEX hero: screen order, selection, replay and reduced motion OK')
}

for(const term of ['렌터카·카셰어링','구매전환율 200% 증가','당일 시청자 수 1위','판매율이 800% 증가']) assert(aboutHtml.includes(term),term)

for(const term of ['99.8만','69.7만','12.2만','2024.09']) assert(metaHtml.includes(term)&&aboutHtml.includes(term),term)
for(const term of ['약 10명','30~50명','Smart Venue','RAG','7년 이상']) assert(aboutHtml.includes(term),term)
assert(!/82,800회|3만 명|2024.08/.test(metaHtml))

assert(aboutHtml.includes('경복고등학교'))
for(const term of ['바이브 코딩','기초 코딩','Python·PyTorch']) assert(aboutHtml.includes(term)&&all.includes(term),term)

for(const item of ['사진측량(Photogrammetry) 세미나','생성형 AI 아트 개요','유튜브 숏폼 컨퍼런스']) assert.equal(aboutHtml.split(item).length,2)

assert.equal((aboutHtml.match(/class="career-result"/g)||[]).length,3)
for(const metric of ['KSPO 지원사업 2건','99.8만 플레이','구매전환율 200%']) assert(aboutHtml.split('</summary>').some(part=>part.split('<summary>').pop().includes(metric)&&part.includes('<summary>')),metric)
