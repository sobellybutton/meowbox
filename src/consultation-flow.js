/* Continuous reading flow; reuse existing rooms, chart engine and save keys. */
const pawStoryReading=(()=>{
 const topics=[
 {id:'life',name:['Personality and life path','性格与人生方向'],keys:[0]},
 {id:'career',name:['Career and wealth','事业与财帛'],keys:[8,4]},
 {id:'love',name:['Love and relationships','感情与缘分'],keys:[2]},
 {id:'family',name:['Family and friendships','亲情与交友'],keys:[11,7]},
 {id:'care',name:['What should I look out for?','有什么需要留意？'],keys:[10,6]}];
 const cities=['Asia/Singapore','Asia/Shanghai','Asia/Shanghai','Asia/Shanghai','Asia/Hong_Kong','Asia/Kuala_Lumpur','Asia/Taipei','Asia/Tokyo'];
 const farewell={destiny:[
 ['Come back whenever life feels tangled. My door is open.','日子若过得有些纠结，随时来坐坐。'],
 ['I can read your chart. Lottery numbers are beyond my abilities.','命可以算，彩票号码可算不出来。'],
 ['May good fortune find its way to your doorstep.','愿好运认得你家的门。'],
 ['Some answers take time. Come by again when you need a little clarity.','有些答案急不得。心里有事，改日再来聊。'],
 ['If luck is late, perhaps it took the scenic route.','好运迟到了？兴许是路上贪玩，耽搁了。']
 ],tarot:[
 ['Come back when life gives you another plot twist.','下次人生又出了新难题，记得来找我。'],
 ['May the next chapter be kinder than the last.','愿接下来的日子，比从前温柔一些。'],
 ['The cards offer perspective. They cannot read your crush’s mind.','牌我会看，心上人的心思可不好猜。'],
 ['Whenever your heart feels tangled, there is a seat here for you.','心里有解不开的结，就回来坐坐。'],
 ['Take what helps and leave the rest. See you another time.','有用的话就记下，其余的随风去吧。']]};
 function offset(date,time,zone){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!zone)return null;
  const wall=Date.parse(date+'T'+time+':00Z');if(!Number.isFinite(wall))return null;
  try{
   const f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
   function local(ms){const a=Object.fromEntries(f.formatToParts(new Date(ms)).map(v=>[v.type,v.value]));return Date.parse(a.year+'-'+a.month+'-'+a.day+'T'+a.hour+':'+a.minute+':'+a.second+'Z')}
   const candidates=new Set();
   for(let h=-36;h<=36;h+=6){const ms=wall+h*3600000,n=(local(ms)-ms)/3600000;if(Number.isFinite(n)&&local(wall-n*3600000)===wall)candidates.add(n)}
   const n=[...candidates][0];return candidates.size===1&&n>=-12&&n<=14&&Number.isInteger(n*4)?n:null
  }catch{return null}
 }
 function remaining(done){return topics.filter(v=>!done.has(v.id))}
 function mark(done,id){if(!topics.some(v=>v.id===id)||done.has(id))return false;done.add(id);return true}
 function goodbye(kind,roll){const lines=farewell[kind];return lines[Math.floor(Math.max(0,Math.min(.999999,roll))*lines.length)]}
 return Object.freeze({topics,cities,offset,remaining,mark,goodbye})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=pawStoryReading;
if(typeof document!=='undefined'){
 let chartWatch=null;
 const hide=node=>{if(node)node.hidden=true},host=()=>tr('Master Yue','月师傅'),paper=()=>$('page'),content=()=>$('content');
 function readSession(make=false){
  const visit=pawHostVisit,p=yueProfile(),c=p?.chart;
  if(room!=='destiny'||!visit||!c)return null;
  const key=[yueSubject,c.date,c.time,c.tz,c.lat,c.lon].join('|');
  if(visit.storyReading?.key===key&&visit.storyReading.profile===p)return visit.storyReading;
  if(!make)return null;
  const s={key,subject:yueSubject,profile:p,visit,done:new Set(),phase:'topics',tied:false,other:new Set(),z:ziChart(c.date,Number(c.time.slice(0,2)))};
  visit.storyReading=s;return s
 }
 function valid(s){return !!s&&s===readSession()&&s.visit===pawHostVisit&&!activity}
 function yueLine(s,words,choices){
  if(!valid(s))return;
  say(host(),words,choices.map(([label,fn])=>[label,()=>{if(valid(s))fn()}]));updateHUD()
 }
 const fallbackNames=[['Life','命宫'],['Siblings','兄弟'],['Relationships','夫妻'],['Children','子女'],['Wealth','财帛'],['Health','疾厄'],['Travel','迁移'],['Friends','交友'],['Career','官禄'],['Property','田宅'],['Fortune','福德'],['Parents','父母']];
 function readingData(s,key){
  const topic=chartConsultTopics.find(v=>v.k===key)||{k:key,name:fallbackNames[key],practice:['Notice what feels relevant in your own life.','想一想，哪些地方与你的生活有所呼应。']};
  const d=chartConsultData(s.z,topic),lines=[];
  if(d.stars.length){for(let i=0;i<d.stars.length;i++)lines.push(d.stars[i]+(d.themes[i]?' · '+d.themes[i]:''))}
  else{lines.push(tr('No main star here.','此宫无主星。'));if(d.opposite.length)lines.push(tr('The opposite palace offers context: ','可参考对宫：')+d.opposite.join('、'))}
  return {title:tr(...topic.name),lines,practice:tr(...topic.practice)}
 }
 function topicChoices(s){
  const next=pawStoryReading.remaining(s.done);
  return [...next.map(v=>[tr(...v.name),()=>topicReply(s,v)]),[tr('That’s enough for now','今天先聊到这儿'),()=>ending(s)]]
 }
 function nextTopics(s){
  if(!valid(s))return;s.phase='topics';
  if(!pawStoryReading.remaining(s.done).length)return ending(s);
  yueLine(s,tr('There is quite a story in these stars. What are you most curious about?','这张命盘颇有意思。你最想从哪方面聊起？'),topicChoices(s))
 }
 function topicReply(s,topic){
  if(!valid(s)||!pawStoryReading.mark(s.done,topic.id))return;
  const words=topic.keys.map(k=>readingData(s,k)).map(v=>v.title+'：'+v.lines.join(' / ')+'\n'+v.practice).join('\n\n');
  yueLine(s,words,topicChoices(s))
 }
 function ending(s){
  if(!valid(s))return;s.phase='ending';
  const options=[];
  if(!s.other.has('year'))options.push([tr('Chinese zodiac and Tai Sui','生肖流年与太岁'),()=>{s.other.add('year');pawYueDeskChoose('year')}]);
  if(!s.other.has('stars'))options.push([tr('Western zodiac signs','西洋十二星座'),()=>{s.other.add('stars');pawYueDeskChoose('stars')}]);
  options.push([s.tied?tr('That’s all for today','今天就到这儿'):tr('Tie and keep my scroll','系好卷轴，收入背包'),()=>finish(s)]);
  yueLine(s,tr('Before we finish, is there anything else you would like to explore?','今天聊了不少。临走前，还想看看别的吗？'),options)
 }
 function finish(s){
  if(!valid(s))return;s.phase='finished';
  if(!s.tied){s.tied=true;addItem('Observatory destiny scroll','星月命理卷轴');sound(660)}
  yueLine(s,tr(...pawStoryReading.goodbye('destiny',Math.random())),[[tr('Thank you, Master Yue','谢谢月师傅'),closeTalk]])
 }
 const oldHub=yueReadingHub;
 yueReadingHub=function(...args){
  if(room!=='destiny')return oldHub(...args);
  const s=readSession();if(!s)return oldHub(...args);
  pawCloseYueDesk();paper().style.display='none';closeTalk();
  if(s.phase==='ending')return ending(s);
  if(s.phase==='finished')return yueLine(s,tr('Welcome back. What brings you here?','又来啦，今天想聊些什么？'),[
   [tr('Open my scroll','再看看命盘'),()=>destinyPage()],
   [tr('Other readings','看看别的命理'),()=>ending(s)],
   [tr('Correct birth details','修改生辰资料'),()=>{delete s.visit.storyReading;destinyPage(true)}],
   [tr('Read for someone else','换个人看看'),()=>{delete s.visit.storyReading;pawYueChooseSubject()}]]);
  nextTopics(s)
 };
 const oldQuestions=pawYueDeskQuestions;
 pawYueDeskQuestions=function(kind){const qs=oldQuestions(kind);if(kind==='chart')qs[2]=['Where were you born?','你在哪里出生的？'];return qs};
 function simplifyQuestions(visit,kind){
  const form=visit.form;hide(visit.options);hide(visit.language);$('choices').replaceChildren();
  form.dataset.pawStoryQuestion='true';
  if(kind!=='chart')return;
  const place=form.querySelector('details select'),date=form.querySelector('input[type=date]'),time=form.querySelector('input[type=time]'),nums=[...form.querySelectorAll('input[type=number]')];
  if(!place||!date||!time||nums.length!==3)return;
  const detail=place.closest('details');detail.open=true;hide(detail.querySelector('summary'));place.querySelector('option[value=custom]')?.remove();
  if(!Object.hasOwn(pawStoryReading.cities,place.value))place.value='';
  for(const n of nums)hide(n.closest('label'));
  for(const n of form.querySelectorAll('.pawYueCoordinates,.yueSessionNote'))hide(n);
  const help=element('small','',detail,'pawStoryPlaceHelp');
  const sync=()=>{
   const id=place.value,zone=Object.hasOwn(pawStoryReading.cities,id)?pawStoryReading.cities[Number(id)]:null,off=pawStoryReading.offset(date.value,time.value,zone);
   if(zone&&off!==null){nums[0].value=String(off);place.setCustomValidity('');help.textContent=''}
   else{nums[0].value='';place.setCustomValidity(zone?tr('This birth time cannot be resolved reliably.','暂时无法准确确认此出生时间。'):'');
    help.textContent=zone?tr('I cannot resolve that local birth time reliably. Let us leave the chart for now.','这个出生时间暂时无法准确换算，咱们先不排盘。'):tr('Choose your birthplace. Other cities are not supported yet.','请选择出生城市，其他地点暂未收录。')}
  };
  place.addEventListener('change',sync);date.addEventListener('input',sync);time.addEventListener('input',sync);sync()
 }
 function showScroll(out,grid){
  const s=readSession(true);if(!s||grid.dataset.pawStoryScroll)return;
  grid.dataset.pawStoryScroll='true';paper().dataset.pawStoryScroll='true';grid.classList.remove('palaceListView');
  // The legacy grid may be nested in a report wrapper. The story scroll
  // hides those wrappers; make the actual interactive chart a direct child
  // before hiding them so no palace inherits display:none.
  if(grid.parentElement!==out)out.append(grid);
  const title=element('h2',tr('Destiny scroll','生辰命盘'),out,'pawStoryScrollTitle');grid.before(title);
  const note=element('small',tr('Traditional main-star symbolism, for reflection. Tap a palace to unfold its reading.','传统十四主星解读，仅供自我反思。点选宫位查看。'),out,'pawStoryScrollNote');title.after(note);
  const slip=element('section','',out,'pawYuePalaceSlip');slip.setAttribute('aria-live','polite');grid.after(slip);
  const cells=[...grid.querySelectorAll('article:not(.blank)')],indexes=[5,6,7,8,4,9,3,10,2,1,0,11];
  cells.forEach((cell,i)=>{
   const key=mod(s.z.life-indexes[i],12);
   function open(){
    if(!valid(s)||!grid.isConnected)return;
    cells.forEach(v=>v.setAttribute('aria-pressed',String(v===cell)));slip.replaceChildren();const d=readingData(s,key);
    element('strong',cell.querySelector('strong')?.textContent||d.title,slip);element('p',d.lines.join(' / '),slip);element('p',d.practice,slip)
   }
   cell.tabIndex=0;cell.setAttribute('role','button');cell.setAttribute('aria-pressed','false');cell.onclick=open;
   cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
  });
  element('p',tr('Choose any palace.','点选一宫，展开解读。'),slip);paper().scrollTop=0
 }
 const presentBefore=pawYueDeskPresent;
 pawYueDeskPresent=function(kind){
  const result=presentBefore(kind);if(room!=='destiny')return result;
  chartWatch?.disconnect();chartWatch=null;delete paper().dataset.pawStoryScroll;
  const q=content();hide(q.querySelector('.pawYueDeskOptions'));
  for(const button of q.querySelectorAll('button'))if([tr('Edit birth details','修改生辰资料'),tr('Change birth date','修改出生日期')].includes(button.textContent))hide(button);
  if(pawYueInline?.kind===kind)simplifyQuestions(pawYueInline,kind);
  if(kind==='chart'){
   const out=q.querySelector('.astroResult');
   if(out){const sync=()=>{const grid=out.querySelector('.ziGrid');if(grid&&grid.isConnected&&room==='destiny'&&paper().dataset.pawYueDesk==='true')showScroll(out,grid)};
    chartWatch=new MutationObserver(sync);chartWatch.observe(out,{childList:true,subtree:true});sync()}
  }
  return result
 };
 const closeDeskBefore=pawCloseYueDesk;
 pawCloseYueDesk=function(...args){chartWatch?.disconnect();chartWatch=null;delete paper().dataset.pawStoryScroll;return closeDeskBefore(...args)};
 const pageBefore=page;
 page=function(...args){chartWatch?.disconnect();chartWatch=null;delete paper().dataset.pawStoryScroll;return pageBefore(...args)};
 const tarotBefore=pawTarotWholeConversation;
 pawTarotWholeConversation=function(run){
  const result=tarotBefore(run);
  if(room==='tarot'&&state===run&&run.readFlip?.every(v=>v>=0&&t-v>=.72)&&$('dialogue').hasAttribute('data-paw-tarot-conversation')){
   b($('choices'),tr('That’s enough for today','今天先看到这儿'),()=>{
    if(room!=='tarot'||state!==run)return;
    say(tr('Fortune Teller','占卜师'),tr(...pawStoryReading.goodbye('tarot',Math.random())),[[tr('Thank you','谢谢'),closeTalk]]);
    $('dialogue').setAttribute('data-paw-tarot-conversation','true')
   })
  }return result
 };
 const css=document.createElement('style');css.textContent=
 'html #game [data-paw-story-question] .pawYueStepNav button:first-child:not([type=submit]),html #game [data-paw-story-question] label[hidden],html #game [data-paw-story-question] .pawYueCoordinates,html #game [data-paw-story-question] .yueSessionNote,html #game [data-paw-story-question] summary[hidden],html #game .pawYueDeskOptions[hidden],html #game .yueReadingLanguage[hidden]{display:none!important}'+
 'html #game #page[data-paw-story-scroll] #content>:not(.astroResult),html #game #page[data-paw-story-scroll] .astroResult>:not(.ziGrid):not(.pawYuePalaceSlip):not(.pawStoryScrollTitle):not(.pawStoryScrollNote){display:none!important}'+
 'html #game #page[data-paw-story-scroll] .astroResult{display:block!important;padding:12px 4px 8px!important;background:transparent!important;border:0!important}'+
 'html #game #page[data-paw-story-scroll] .pawStoryScrollTitle{text-align:center;margin:14px 0 4px!important;font-family:Georgia,"Songti SC",serif!important}'+
 'html #game #page[data-paw-story-scroll] .pawStoryScrollNote{display:block!important;text-align:center;font-size:12px;color:#725b42;margin:4px 0 12px}'+
 'html #game #page[data-paw-story-scroll] .ziGrid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:1px!important;margin:0 auto!important;max-width:600px!important;background:#b79a70!important;padding:2px!important}'+
 'html #game #page[data-paw-story-scroll] .ziGrid article:not(.blank){min-width:0!important;min-height:76px!important;padding:5px 3px!important;background:#f8eacb!important;border:0!important;overflow-wrap:anywhere!important;font-size:11px!important;line-height:1.25!important;cursor:pointer}'+
 'html #game #page[data-paw-story-scroll] .ziGrid article[aria-pressed=true]{background:#dfc38f!important;outline:2px solid #92754b!important;outline-offset:-2px}'+
 'html #game #page[data-paw-story-scroll] .ziGrid article strong{font-size:12px!important;line-height:1.25!important}'+
 'html #game #page[data-paw-story-scroll] .pawYuePalaceSlip{min-height:60px;margin:12px auto 0;padding:10px 14px;background:#f6e7c4 url("assets/visual/painted/recovered/ui/paper_texture.webp") center/220px;color:#59432e;border:1px solid #ae946e;max-width:600px;box-sizing:border-box;font-size:14px;line-height:1.4}'+
 'html #game #page[data-paw-story-scroll] .pawYuePalaceSlip p{margin:5px 0}';
 document.head.append(css)
}
