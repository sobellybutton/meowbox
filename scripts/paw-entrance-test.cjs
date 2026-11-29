const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.PAW_TEST_URL||'http://127.0.0.1:8772/index.html';
const engine=process.env.PAW_BROWSER==='webkit'?webkit:chromium;
const sizes=process.env.PAW_VIEWPORT?[process.env.PAW_VIEWPORT.split('x').map(Number)]:[[320,568],[360,640],[390,844],[768,1024],[844,390],[1280,720],[1440,900],[1792,864]];
const languages=process.env.PAW_LANGUAGE?[process.env.PAW_LANGUAGE]:['EN','中文'],motions=process.env.PAW_MOTION?[process.env.PAW_MOTION]:['reduce','no-preference'];
fs.mkdirSync('test-results/entrance',{recursive:true});
(async()=>{
 const browser=await engine.launch();
 const failures=[];
 for(const [width,height] of sizes)for(const language of languages)for(const motion of motions){
  const name=width+'x'+height+'-'+(language==='EN'?'en':'zh')+'-'+motion;
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<900,reducedMotion:motion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=async stage=>{
   if(process.env.PAW_CHINESE_BRAND==='1'&&!stage.includes('FAIL')){
    const expected=language==='中文'?'摸鱼小镇':'Pawradise';
    assert.equal(await page.evaluate(()=>pawBrand()),expected,'Wrong active brand at '+stage);
    assert((await page.title()).startsWith(expected),'Wrong browser title at '+stage);
    assert.equal(await page.locator('html').getAttribute('lang'),language==='中文'?'zh':'en');
    if(await page.locator('#proposal').isVisible()){
     const brand=await page.locator('#proposal header>span').innerText();
     assert(brand.includes(expected),'Wrong entrance wordmark at '+stage+': '+brand);
     if(language==='中文')assert(!brand.includes('Pawradise'),'English brand in Chinese entrance');
    }
   }
   if(process.env.PAW_OPENING_EXPERIENCE==='1'&&stage!=='FAIL'){
    if(stage==='station'){
     const intro=await page.evaluate(()=>{
      const hero=proposal.querySelector('.hero'),art=hero.querySelector('.pawFirstRailPainting img'),brand=proposal.querySelector('.pawOpeningWordmark'),button=proposal.querySelector('footer .next');
      const r=hero.getBoundingClientRect(),b=button.getBoundingClientRect(),at=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
      return {hero:[r.width,r.height],screen:[innerWidth,innerHeight],brand:brand?.textContent,brandFont:brand&&getComputedStyle(brand).fontFamily,displayFont:getComputedStyle(document.documentElement).getPropertyValue('--paw-display').trim(),fit:getComputedStyle(art).objectFit,button:b.height,hit:button.contains(at),image:art.complete&&art.naturalWidth>0};
     });
     assert(intro.hero[0]>=width-2&&intro.hero[1]>=height-2,'Opening art not full screen: '+JSON.stringify(intro));
     assert.equal(intro.brand,language==='中文'?'摸鱼小镇':'Pawradise');
     assert(intro.brandFont.includes(intro.displayFont.split(',')[0].replace(/"/g,'')),'Wordmark must use display font: '+JSON.stringify(intro));
     assert(intro.fit==='cover'&&intro.image&&intro.button>=44&&intro.hit,'Opening not readable or reachable');
     if(process.env.PAW_RECOVERED_BOOK==='1'&&height>width)assert((await page.locator('.pawFirstRailPainting img').evaluate(im=>im.currentSrc)).includes('entrance-title-portrait.webp'),'Recovered entrance painting not selected');
    }
    if(stage==='ticket'||stage.startsWith('avatar-')||stage==='persona'){
     assert.equal(await page.locator('#proposal .pawOpeningWordmark').innerText(),language==='中文'?'摸鱼小镇':'Pawradise');
    }
   }
   if(process.env.PAW_FOUNDATION==='1'){
    const words=await page.locator('body').innerText();
    assert(!/\bNPCs?\b|non.player character|fictional (?:residents?|guests?|visitors?|characters?)|虚构(?:居民|来客|角色|客串角色)|非玩家角色|电脑对手/i.test(words),'Out-of-world wording visible at '+stage);
   }
   if(process.env.PAW_SHARED_JOURNAL==='1'&&!stage.includes('FAIL'))await page.locator('.pawPassportMotion').waitFor({state:'detached',timeout:2500});
   await page.screenshot({path:'test-results/entrance/'+name+'-'+stage+'.png'});
  };
  async function reachable(locator,label){
   await locator.scrollIntoViewIfNeeded();
   const result=await locator.evaluate(el=>{
    const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {width:r.width,height:r.height,hit:el.contains(at),inView:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}
   });
   assert(result.width>=44&&result.height>=44&&result.hit&&result.inView,label+' obstructed: '+JSON.stringify(result));
  }
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});
   const proposal=page.locator('#proposal'),next=proposal.locator('footer button.next');
   await next.waitFor({timeout:45000});
   await proposal.locator('.languageChoice').getByRole('button',{name:language,exact:true}).click();
   await proposal.locator('.pawFirstRailPainting img').evaluate(im=>im.decode());assert.equal(await proposal.locator('.cinema-world').isVisible(),false,'Passport backdrop still visible');await shot('station');await next.click();
   const ticket=proposal.locator('.rail-ticket'),input=ticket.locator('input'),go=ticket.locator('.ticket-confirm');
   await ticket.waitFor();
   assert.equal(await proposal.locator('.rail-platform-coach').count(),0,'Legacy coach present');
   assert.equal(await proposal.locator('.cinema-world').isVisible(),false,'Map art visible behind ticket');
   await reachable(input,'Ticket signature');await input.fill('Traveller 旅人');
   await reachable(go,'Collect ticket');
   assert(await proposal.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Horizontal overflow');
   await shot('ticket');await go.click();
   await proposal.locator('.pawAvatarGallery').waitFor();
   const choices=proposal.locator('.pawAvatarOption');assert.equal(await choices.count(),4);
   const chosenFamily=await proposal.locator('.pawEntranceAvatar').getAttribute('data-paw-crop-family');
   assert.equal(chosenFamily,'painted','Use current painted family from first frame');
   for(let i=0;i<4;i++){
    const choice=choices.nth(i);await reachable(choice,'Avatar '+i);await choice.click();
    assert.equal(await choice.getAttribute('aria-pressed'),'true');
    assert(await page.evaluate(i=>proAvatar===i,i),'Wrong selected avatar');
    const image=proposal.locator('.pawEntranceAvatar');
    await image.evaluate(im=>im.decode());
    await image.evaluate(im=>im.decode());await page.waitForFunction(()=>document.querySelector('.pawEntranceAvatar')?.dataset.pawArtReady==='true');const bounds=await image.boundingBox();assert(bounds&&bounds.width>40&&bounds.height>=(width>=850?180:115),'Avatar not fully sized');const thumb=choice.locator('img');await thumb.evaluate(im=>im.decode());await page.waitForFunction(i=>document.querySelector('.pawAvatarOption[data-avatar="'+i+'"] img')?.dataset.pawArtReady==='true',i);const tb=await thumb.boundingBox();assert(tb&&tb.height>=48,'Avatar thumbnail undersized');
    assert(await proposal.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Character screen horizontal overflow');
    assert.equal(await image.getAttribute('data-paw-crop-family'),chosenFamily,'Family changed during selection');
    assert.equal(await thumb.getAttribute('data-paw-crop-family'),chosenFamily,'Thumbnail family differs');
    const source=await image.getAttribute('src');
    assert(/^assets\/visual\/painted\/player-[0-3]\/walk\//.test(source),'Legacy avatar source');
    await page.evaluate(async()=>{if(pawEntranceWarmJob)await pawEntranceWarmJob});
    assert.equal(await image.getAttribute('src'),source,'Displayed avatar was replaced by late crop');
    await shot('avatar-'+i);
   }
   const backTicket=proposal.locator('.pawEntranceBack');await reachable(backTicket,'Back to ticket');await backTicket.click();assert.equal(await input.inputValue(),'Traveller 旅人','Ticket signature lost');await go.click();await choices.nth(3).waitFor();assert.equal(await choices.nth(3).getAttribute('aria-pressed'),'true','Avatar lost on back');
   const turn=proposal.locator('.pawAvatarTurn button');await reachable(turn,'Turn around');await turn.click();
   assert(await page.evaluate(()=>proDir===1),'Turn did not change view');
   const turned=proposal.locator('.pawEntranceAvatar');
   await turned.evaluate(im=>im.decode());
   const turnFamily=await turned.getAttribute('data-paw-crop-family');
   assert.equal(await proposal.locator('.pawAvatarOption[data-avatar="3"] img').getAttribute('data-paw-crop-family'),turnFamily,'Turn changed artwork family');

   await reachable(next,'Confirm avatar');await next.click();
   const persona=proposal.locator('.pawPersonaChoices button').first();await reachable(persona,'Persona');await shot('persona');if(motion==='no-preference'){const skip=proposal.locator('.pawIntentSkip');await reachable(skip,'Optional travel intention');await skip.click()}else await persona.click();
   const arrive=proposal.locator('.rail-arrive');await arrive.waitFor({timeout:20000});await reachable(arrive,'Arrive');
   await shot('train');
   const pause=proposal.locator('.pawFirstRailPause');await reachable(pause,'Pause journey');await pause.click();
   assert.equal(await pause.getAttribute('aria-pressed'),'true');const elapsed=await page.evaluate(()=>pawFirstRailState.elapsed);
   await page.waitForTimeout(800);assert(await page.evaluate(before=>pawFirstRailState.paused&&Math.abs(pawFirstRailState.elapsed-before)<1,elapsed),'Paused train clock advanced');
   await shot('train-paused');await pause.click();assert.equal(await pause.getAttribute('aria-pressed'),'false');
   if(motion==='no-preference'){await page.waitForTimeout(600);await shot('train-moving');await proposal.locator('.shrine-enter').waitFor({timeout:30000})}else await arrive.click();
   const gate=proposal.locator('.shrine-enter');await gate.waitFor({timeout:20000});await reachable(gate,'Enter valley');await proposal.locator('.mbGatePainting').evaluate(im=>im.decode());assert.equal(await proposal.locator('.cinema-world').isVisible(),false,'Old entrance artwork still visible');assert.equal(await proposal.locator('.rail-revisit,.shrine-speaker').count(),0,'Redundant gate content');const sceneBounds=await proposal.locator('.hero').boundingBox();assert(sceneBounds&&sceneBounds.height>=height*.28,'Gate illustration too small');assert(await proposal.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Gate horizontal overflow');await shot('gate');
   assert(/^assets\/visual\/painted\/player-[0-3]\/walk\/up-0\.webp$/.test(await proposal.locator('.gate-traveller').getAttribute('src')),'Gate shows current sprite');
   await gate.click();if(motion==='no-preference'){await page.waitForTimeout(450);await shot('gate-walk')}await proposal.waitFor({state:'hidden',timeout:30000});
   assert(await page.evaluate(()=>avatar===3&&playerName==='Traveller 旅人'),'Player identity not preserved');
   await page.locator('#dock').waitFor({state:'visible'});await shot('first-walk');const dock=await page.locator('#dock').boundingBox();assert(dock&&dock.y>=0&&dock.y+dock.height<=height+1,'Dock clipped');assert.deepEqual(errors,[],'Page errors');
   if(process.env.PAW_FOUNDATION==='1'){
    await page.waitForFunction(()=>!transitioning&&valleyRevealAt<0&&!signRoot.hidden,null,{timeout:30000});
    const dockRoot=page.locator('#dock'),buttons=dockRoot.locator('button:visible');
    assert.equal(await buttons.count(),4,'Exactly four dock choices');
    const ids=['dockTravel','dockScoop','dockValley','dockOwnHome'];
    assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(n=>n.id)),ids);
    const dimensions=await buttons.evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,label:n.getAttribute('aria-label')})));
    assert(dimensions.every(v=>v.w>=44&&v.h>=50&&v.label),'Dock buttons clipped or unlabelled');
    assert(Math.max(...dimensions.map(v=>v.w))-Math.min(...dimensions.map(v=>v.w))<2,'Uneven dock widths');
    await page.waitForFunction(()=>[...document.querySelectorAll('#worldSigns .worldSign[data-door]')].some(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0&&getComputedStyle(e).visibility!=='hidden'}),null,{timeout:15000});
    assert.equal(await page.locator('.pawRailEdge:visible,button[data-door="station"]:visible').count(),0,'Station appears before traveller approaches');
    await shot('mobile-foundation-map');
    if(process.env.PAW_BOOKLETS==='1'){
     const tap=async locator=>{await reachable(locator,'Booklet action');await (width<900?locator.tap():locator.click())};
     const origin=await page.evaluate(()=>({scene,x:p.x,y:p.y}));
     const gear=page.locator('#townSettingsToggle');
     await page.waitForFunction(()=>document.querySelector('#townSettingsToggle svg[data-paw-painted-cog] .pawSettingsPaintedCog'));
     assert.equal(await gear.locator('svg').count(),1,'Duplicate settings icon');
     assert.equal(await gear.locator('.pawSettingsFallbackCog:visible').count(),0,'Vector fallback overlaps painted cog');
     await tap(gear);await page.locator('#townSettingsPanel').waitFor({state:'visible'});
     await shot('painted-settings');await tap(gear);
     await page.locator('#townSettingsPanel').waitFor({state:'hidden'});
     await tap(page.locator('#dockTravel'));
     const cover=page.locator('.pawBookletClose img');
     await cover.evaluate(im=>im.decode());
     assert((await cover.getAttribute('src')).endsWith('/journal-cover.webp'),'Existing painted journal asset not used');
     const places=page.locator('.pawBookFold').filter({has:page.locator('.pawSketchPlaces')});
     assert.equal(await places.count(),1);assert.equal(await places.evaluate(el=>el.open),false);
     await shot('booklet-explore-folded');
     await tap(places.locator('summary'));assert.equal(await places.evaluate(el=>el.open),true);
     await shot('booklet-explore-unfolded');
     await tap(places.locator('summary'));assert.equal(await places.evaluate(el=>el.open),false);
     await tap(page.locator('.pawBookletClose'));await page.waitForFunction(()=>$('page').style.display!=='block');
     await tap(page.locator('#dockScoop'));
     const lunar=page.locator('.pawDiaryFold').filter({has:page.locator('.pawDiaryLunar')});
     assert.equal(await lunar.count(),1);assert.equal(await lunar.evaluate(el=>el.open),false);
     assert.equal(await page.locator('.pawIllustratedHeading').count(),0,'Redundant daily hero');
     await tap(lunar.locator('summary'));assert.equal(await lunar.evaluate(el=>el.open),true);
     assert(await lunar.locator('.pawDiaryLunar strong').isVisible());
     await shot('booklet-today-calendar');
     await tap(lunar.locator('summary'));assert.equal(await lunar.evaluate(el=>el.open),false);
     await tap(page.locator('.pawBookletClose'));await page.waitForFunction(()=>$('page').style.display!=='block');
     const end=await page.evaluate(()=>({scene,x:p.x,y:p.y}));assert.equal(end.scene,origin.scene);assert(Math.hypot(end.x-origin.x,end.y-origin.y)<3,'Booklet close displaced traveller');
    }
    // Start each root through real dock input on the first map. The explicit
    // page close control must return to the same scene and player position.
    for(const id of ids){
     const before=await page.evaluate(()=>({scene,x:p.x,y:p.y}));
     const nav=page.locator('#'+id);await reachable(nav,id);await (width<900?nav.tap():nav.click());
     await page.waitForFunction(()=>$('page').style.display==='block',null,{timeout:15000});
     await page.waitForFunction(id=>document.getElementById(id)?.getAttribute('aria-current')==='page',id,{timeout:8000});
     assert.equal(await dockRoot.locator('button[aria-current="page"]').count(),1,'Only the current destination is selected');
     if(process.env.PAW_FULL_BOOK==='1'){
      const book=page.locator('#page[data-paw-full-book]');await book.waitFor({state:'visible'});
      const bounds=await book.boundingBox();assert(bounds.x<=1&&bounds.y<=1&&bounds.width>=width-2&&bounds.height>=height-2,'Book does not fill viewport');
      const directHome=id==='dockOwnHome'&&await book.locator('.hideoutScene').count()>0;
      assert.equal(await page.locator('#game').getAttribute('data-paw-book-last-motion'),directHome?'direct':'open','Incorrect dock opening for '+id);
      if(directHome)assert.equal(await page.locator('.pawPassportMotion').count(),0,'Direct room entry must not have a cover obstruction');
      assert(await book.evaluate(n=>{const s=getComputedStyle(n);return s.backgroundImage.includes('journal-page-portrait.webp')||s.backgroundImage.includes('journal-open-landscape.webp')||parseFloat(s.borderLeftWidth)>=6&&parseFloat(s.borderRightWidth)>=4}),'Bound book spine and page edge missing');
      if(process.env.PAW_RECOVERED_BOOK==='1'&&height>width){
       const bg=await book.evaluate(n=>getComputedStyle(n).backgroundImage);assert(bg.includes('journal-page-portrait.webp'),'Recovered portrait journal not active');
       await book.evaluate(async n=>{const bg=getComputedStyle(n).backgroundImage;const start=bg.indexOf('url("')+5,end=bg.indexOf('")',start);if(start<5||end<start)throw Error('No recovered art URL');const im=new Image();im.src=bg.slice(start,end);await im.decode();if(im.naturalWidth!==1024||im.naturalHeight!==1536)throw Error('Wrong journal image');});
      }
      if(process.env.PAW_SHARED_JOURNAL==='1'&&width>=780&&width>height&&id!=='dockOwnHome'){
       const bg=await book.evaluate(n=>getComputedStyle(n).backgroundImage);
       assert(bg.includes('journal-open-landscape.webp'),'Recovered landscape spread must be used in dock chapter '+id);
       const area=await book.locator('#content').evaluate(n=>{const r=n.getBoundingClientRect(),p=n.parentElement.getBoundingClientRect();return {top:r.top-p.top,bottom:p.bottom-r.bottom,height:p.height,overflow:getComputedStyle(n).overflowY}});
       assert(area.top>=area.height*.1&&area.bottom>=area.height*.1&&area.overflow==='auto','Reading area must stay within illustrated desktop pages: '+JSON.stringify(area));
       await book.evaluate(async n=>{const bg=getComputedStyle(n).backgroundImage,start=bg.indexOf('url("')+5,end=bg.indexOf('")',start);const im=new Image();im.src=bg.slice(start,end);await im.decode();if(im.naturalWidth<=im.naturalHeight)throw Error('Landscape journal artwork missing');});
      }
      assert.equal(await page.locator('.pawPassportImprint').count(),1,'One physical journal chapter imprint');
      await page.locator('.pawPassportMotion').waitFor({state:'detached',timeout:2500});
      assert(await book.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Book has horizontal overflow');
      assert(await book.evaluate(n=>{const style=getComputedStyle(n);return style.backgroundImage.includes('/ui/paper_texture.webp')&&!style.backgroundImage.includes('/worlds/')&&!style.backgroundImage.includes('/town-hall/')&&style.backgroundColor!=='rgba(0, 0, 0, 0)'}),'Book background must be opaque paper, not underlying map artwork');
      const close=page.locator('.pawFullBookClose');await close.waitFor({state:'visible'});
      assert(await page.locator('.pawPassportHeader').evaluate(n=>{const s=getComputedStyle(n,'::before');return s.content!=='none'&&s.backgroundImage.includes('paper_texture.webp')&&parseFloat(s.height)>=28&&s.pointerEvents==='none'}),'Sticky header must mask content above it without blocking taps');
      assert(await close.locator('img').evaluate(async im=>{await im.decode();return im.naturalWidth>0}),'Original illustrated cover did not decode');
      const label=close.locator('span');assert.equal(await label.innerText(),language==='中文'?'合上':'Close');
      assert(await label.evaluate(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>8&&r.height>8&&s.clipPath==='none'}),'Close action must have a visible label');
      if(id==='dockTravel'){
       await close.locator('img').evaluate(im=>im.dispatchEvent(new Event('error')));
       assert.equal(await close.locator('img').count(),0,'Broken image should be removed');
       await reachable(close,'Close book without cover image');
      }
      assert.equal(await dockRoot.locator('.dockIcon:visible').count(),0,'Dock should be bookmarks inside book');
      if(id==='dockTravel'){
       const previousMotion=Number(await page.locator('#game').getAttribute('data-paw-book-motion-serial'));
       const tabs=page.locator('.pawSketchTabs button');
       await (width<900?tabs.nth(1).tap():tabs.nth(1).click());
       await page.waitForFunction(n=>Number($('game').dataset.pawBookMotionSerial)>n,previousMotion);
       assert.equal(await page.locator('#game').getAttribute('data-paw-book-last-motion'),'turn','Same chapter should visibly turn a page');
       assert(await page.evaluate(()=>{const leaf=document.querySelector('.pawPassportMotion[data-motion="turn"] .pawPassportMovingLeaf');return !leaf||parseFloat(leaf.style.width)<=30}),'Turning paper must not cover the destination chapter');
       await (width<900?tabs.nth(0).tap():tabs.nth(0).click());
       await page.locator('.pawPassportMotion').waitFor({state:'detached',timeout:2500});
       const fold=page.locator('.pawBookFold').filter({has:page.locator('.pawSketchPlaces')});const foldSerial=await page.locator('#game').getAttribute('data-paw-book-motion-serial');await fold.locator('summary').click();assert(await fold.evaluate(n=>n.open),'Places fold did not open');await fold.locator('summary').click();assert.equal(await page.locator('#game').getAttribute('data-paw-book-motion-serial'),foldSerial,'Folding content should not replay a page turn');
      }
      if(id==='dockScoop')assert.equal(await page.locator('.pawDiaryLunar').count(),1,'Existing calendar is missing');
     }
     if(id==='dockTravel'){
      assert.equal(await page.locator('.pawJournalDeparture .pawJournalStation').count(),1,'One station departure');
      assert.equal(await page.locator('.pawRailWayfinding').count(),0,'Duplicate station action');
     }
     if(id==='dockValley'){
      assert.equal(await page.locator('.pawPavilionScene .pawTownHotspot').count(),3,'Town Hall offers three in-scene destinations');
      assert.equal(await page.locator('.pawPavilionTray').count(),0,'No foreground menu covering hall');
      assert(await page.locator('.pawPavilionScene .pawTownFrontPhoto img').isVisible(),'Pavilion artwork is visible');
      const board=page.locator('.pawTownHotspot').first();
      await (width<900?board.tap():board.click());
      await page.locator('.townWall').waitFor({state:'visible',timeout:8000});
      if(process.env.PAW_FULL_BOOK==='1'){
       assert.equal(await page.locator('#page').getAttribute('data-paw-full-book'),'town','Noticeboard left book presentation');
       if(process.env.PAW_SHARED_JOURNAL==='1'&&width>=780&&width>height)assert(await page.locator('#page').evaluate(n=>getComputedStyle(n).backgroundImage.includes('journal-page-portrait.webp')),'Nested Town Hall should retain a physical leaf');
       assert(await page.locator('#page').evaluate(n=>getComputedStyle(n).backgroundImage.includes('/ui/paper_texture.webp')&&!getComputedStyle(n).backgroundImage.includes('/town-hall/')),'Nested noticeboard background must be paper');
      }
      const notices=page.locator('.townResidentNote');
      assert.equal(await notices.count(),10,'Only ten resident notices are shown');
      assert.equal(await page.locator('.townPostNav button').count(),0,'No archive pagination or invisible older notices button');
      const ids=await notices.evaluateAll(nodes=>nodes.map(n=>n.dataset.noticeId));
      assert.equal(new Set(ids).size,10,'No duplicate notices');
      const reply=page.locator('.wallReplies .wallReplyToggle, .wallReplies summary').first();
      if(await reply.count()){await (width<900?reply.tap():reply.click());assert.equal(await page.locator('.wallReplies[open]').count(),1,'Notice replies open normally');}
      await shot('town-noticeboard');
      const returnHall=page.locator('#content > .row button').first();
      await (width<900?returnHall.tap():returnHall.click());
      await page.locator('.pawTownHotspot').first().waitFor({state:'visible',timeout:8000});
      for(const [index,target] of [[1,'.townChatTranscript'],[2,'.pawJoyWall']]){
       const spot=page.locator('.pawTownHotspot').nth(index);
       await (width<900?spot.tap():spot.click());
       await page.locator(target).waitFor({state:'visible',timeout:8000});
       if(process.env.PAW_FULL_BOOK==='1')assert(await page.locator('#page').evaluate(n=>getComputedStyle(n).backgroundImage.includes('/ui/paper_texture.webp')&&!getComputedStyle(n).backgroundImage.includes('/rooms/tea/')),'Nested book must not restore full scene wallpaper');
       await shot(index===1?'town-tea-chat':'town-little-joys');
       const contextualBack=page.locator('#content > .row button').first();
       await (width<900?contextualBack.tap():contextualBack.click());
       await page.locator('.pawTownHotspot').first().waitFor({state:'visible',timeout:8000});
       if(process.env.PAW_FULL_BOOK==='1'){
        await page.locator('.pawPassportMotion').waitFor({state:'detached',timeout:2500});
        assert(await page.locator('#page').evaluate(n=>n.scrollTop<=2),'Return to Town Hall must reveal top of the new page');
        assert(await page.locator('.pawPavilionScene .pawTownFrontPhoto img').evaluate(im=>{const r=im.getBoundingClientRect();return im.naturalWidth>0&&r.top<innerHeight&&r.bottom>0}),'Town Hall illustration must be visible after returning');
       }
      }
     }
     if(id==='dockOwnHome'){
      const structure=await page.evaluate(()=>{const q=$('content'),room=q.querySelector('.hideoutScene'),actions=q.querySelector('.hideoutPrimary'),expansion=q.querySelector('.pawRoomExpansionFold');return {first:!!room&&!!actions&&!!(room.compareDocumentPosition(actions)&Node.DOCUMENT_POSITION_FOLLOWING),folded:!!expansion&&!expansion.open,top:room?.getBoundingClientRect().top,visible:room?.getBoundingClientRect().height}});
      assert(structure.first&&structure.folded&&structure.visible>0&&structure.top<height*.5,'Room should appear before administration: '+JSON.stringify(structure));
      const actor=await page.evaluate(()=>{const s=document.querySelector('.hideoutScene'),a=s?.querySelector('.hideoutPlayer'),shadow=s?.querySelector('.pawHomeContactShadow');return {ratio:a?.getBoundingClientRect().height/s?.getBoundingClientRect().height,foot:a?.style.top,shadow:shadow?.style.top,illustrated:s?.dataset.pawHomeIllustrated==='true'}});
      assert(actor.ratio>=(actor.illustrated?.19:.22)&&actor.ratio<=(actor.illustrated?.26:.31)&&actor.foot===actor.shadow,'Room traveller scale and contact shadow: '+JSON.stringify(actor));
      if(process.env.PAW_HOME_ILLUSTRATED==='1'){
       await page.waitForFunction(()=>document.querySelector('.pawHomeShell')?.naturalWidth>0);
       assert(actor.illustrated,'Actual default room must use painted floor plate');
       assert(await page.evaluate(()=>{const stage=document.querySelector('.hideoutScene');return [...stage.querySelectorAll('.hideoutPlaced,.hideoutPlayer')].every(el=>!!el.style.getPropertyValue('--paw-home-x')&&!!el.style.getPropertyValue('--paw-home-y'))}),'All furniture and traveller use shared projection');
       if(process.env.PAW_HOME_DIRECT==='1'){
        assert.equal(await page.locator('.pawPassportMotion').count(),0,'No cover blocking actual room');
        const traveller=page.locator('.hideoutPlayer');
        await traveller.evaluate(im=>im.decode());
        assert(await traveller.evaluate(im=>im.naturalWidth>0&&im.getAttribute('src').includes('/painted/player-')&&parseFloat(im.style.getPropertyValue('--paw-home-foot'))>=90),'Painted standing traveller and grounded foot');
       }
       if(process.env.PAW_HOME_COMPOSITION==='1'){
        const fold=page.locator('.pawRoomBelongings');
        assert.equal(await fold.count(),1,'Only one secondary household control group');
        assert(!(await fold.evaluate(n=>n.open)),'Household controls remain folded on arrival');
        assert.equal(await page.locator('.hideoutPrimary > button').count(),2,'Only decorating and collections on the room leaf');
        assert.equal(await fold.locator('.pawRoomExpansionFold').count(),1);
        assert.equal(await fold.locator('.pawPersonalShelf').count(),1);
        assert.equal(await fold.locator('.pawRoomSecondary button:visible').count(),0);
        await fold.locator(':scope > summary').click();
        assert(await fold.locator('.pawRoomSecondary button:visible').count()>=2,'Original secondary actions remain reachable');
        await shot('room-belongings-open');
        await fold.locator(':scope > summary').click();
        assert(!(await fold.evaluate(n=>n.open)));
       }
       await shot('room-illustrated-starter');
       if(process.env.PAW_HOME_PAINTED_FLOOR==='1'){
        const original=await page.evaluate(()=>({legacy:load('komorebiLegacyOwnedV1',[]),finishes:JSON.parse(JSON.stringify(hideoutPrefs.finishes||{})),furniture:JSON.stringify(hideoutFurniture)}));
        try{
         await page.evaluate(()=>{save('komorebiLegacyOwnedV1',[...new Set([...load('komorebiLegacyOwnedV1',[]),'floorTatami','floorChecker'])]);hideoutEditing=true;hideoutPage()});
         if(process.env.PAW_HOME_JOURNAL==='1'){
          const tabs=page.locator('.pawRoomLeafTabs');assert.equal(await tabs.count(),1);
          assert(await page.locator('.pawRoomLeaf[data-leaf="furnish"]').isVisible());
          await tabs.locator('[data-leaf="finish"]').click();
          assert(await page.locator('.pawRoomLeaf[data-leaf="finish"]').isVisible()&&!await page.locator('.pawRoomLeaf[data-leaf="furnish"]').isVisible());
          await shot('room-journal-renovation');
         }
         for(const [id,en,zh] of [['floorTatami','Tatami flooring','榻榻米地板'],['floorChecker','Cream checker tiles','奶油棋盘砖']]){
          const control=page.locator('.komorebiFinishChoices').getByRole('button',{name:language==='中文'?zh:en,exact:true});
          await (width<900?control.tap():control.click());
          const overlay=page.locator('.pawPaintedFloor[data-material="'+id+'"]');
          await overlay.waitFor({state:'visible',timeout:15000});await overlay.evaluate(im=>im.decode());
          assert(await page.evaluate(()=>{const s=document.querySelector('.hideoutScene'),p=document.querySelector('.hideoutPrimary'),t=document.querySelector('.hideoutTools');return s.getBoundingClientRect().top<p.getBoundingClientRect().top&&t.getBoundingClientRect().top>=s.getBoundingClientRect().bottom-1}),'Decoration keeps room first and tools immediately below');
          assert(await page.evaluate(()=>{const s=document.querySelector('.hideoutScene'),o=s.querySelector('.pawPaintedFloor');return s.dataset.pawHomeIllustrated==='true'&&o.naturalWidth===421&&o.naturalHeight===466&&getComputedStyle(o).pointerEvents==='none'&&o.previousElementSibling?.classList.contains('pawHomeShell')}),'Masked floor retains shell and furniture ordering');
          await shot('room-finish-'+id);
         }
         await page.locator('.komorebiFinishChoices').last().getByRole('button',{name:language==='中文'?'原始':'Original',exact:true}).click();
         await page.waitForFunction(()=>!document.querySelector('.pawPaintedFloor')&&document.querySelector('.pawHomeShell')?.naturalWidth>0);
         assert.equal(await page.evaluate(()=>JSON.stringify(hideoutFurniture)),original.furniture,'Changing finish preserves furniture');
        }finally{await page.evaluate(v=>{hideoutPrefs.finishes=v.finishes;save('komorebiLegacyOwnedV1',v.legacy);hideoutEditing=false;saveHideout();hideoutPage()},original)}
       }

       if(process.env.PAW_HOME_EXPANDED==='1'){
        const restore=await page.evaluate(()=>({furniture:hideoutFurniture.map(v=>({...v})),zone:komorebiZone,legacy:load('komorebiLegacyOwnedV1',[])}));
        try{
         await page.evaluate(()=>{save('komorebiLegacyOwnedV1',[...new Set([...load('komorebiLegacyOwnedV1',[]),'roomExtension','roomStudio'])]);hideoutFurniture=[...hideoutFurniture,{id:'chineseBench',x:50,y:78,r:0,zone:1},{id:'lamp',x:70,y:74,r:0,zone:2}];hideoutPage()});
         for(const zone of [1,2]){
          await page.evaluate(z=>pawHomePositions.set(String(z),{x:15,y:90}),zone);
          const tab=page.locator('.komorebiRoomTabs button').nth(zone);
          await tab.waitFor({state:'visible',timeout:8000});
          await (width<900?tab.tap():tab.click());
          await page.waitForFunction(z=>{const s=document.querySelector('.hideoutScene'),im=s?.querySelector('.pawHomeShell');return s?.dataset.pawHomePlate===String(z)&&im?.naturalWidth>0},zone);
          assert(await page.evaluate(()=>{const s=document.querySelector('.hideoutScene'),a=s.querySelector('.hideoutPlayer'),shadow=s.querySelector('.pawHomeContactShadow');return !!a&&!!shadow&&a.style.getPropertyValue('--paw-home-y')===shadow.style.getPropertyValue('--paw-home-y')}),'Grounded expansion traveller');
          const stage=page.locator('.hideoutScene');await stage.scrollIntoViewIfNeeded();
          const target=await stage.evaluate(s=>{
           const start=pawHomePositions.get(String(komorebiZone)),blocks=pawHomeStageBlocks(s),r=s.getBoundingClientRect();
           const options=pawHomeGrid(blocks).filter(p=>Math.hypot(p.x-start.x,p.y-start.y)>16&&Math.hypot(p.x-start.x,p.y-start.y)<35);
           for(const logical of options){
            const p=pawHomeScenePoint(s,logical),x=r.width*p.x/100,y=r.height*p.y/100,hit=document.elementFromPoint(r.left+x,r.top+y);
            if(hit!==s||!pawHomeRoute(start,logical,blocks))continue;
            return {logical,x,y}
           }
           return null
          });
          assert(target,'Expanded room has a visible, reachable bare floor target');
          await (width<900?stage.tap({position:{x:target.x,y:target.y}}):stage.click({position:{x:target.x,y:target.y}}));
          await page.waitForFunction(goal=>{const p=pawHomePositions.get(String(komorebiZone));return !pawHomeWalk&&p&&Math.hypot(p.x-goal.x,p.y-goal.y)<2},target.logical,{timeout:12000});
          assert(await stage.evaluate(s=>getComputedStyle(s.querySelector('.hideoutPlayer')).pointerEvents==='none'),'Standing sprite cannot intercept a floor tap');
          if(process.env.PAW_HOME_EXPANDED_COMPOSITION==='1'){
           const layout=await stage.evaluate(s=>{
            const r=s.getBoundingClientRect(),a=s.querySelector('.hideoutPlayer'),ar=a.getBoundingClientRect(),q=document.querySelector('#content').getBoundingClientRect();
            return {actorRatio:ar.height/r.height,roomWidth:r.width,contentWidth:q.width,left:r.left,right:r.right,viewport:innerWidth,ratio:r.width/r.height,expected:pawHomePlates[komorebiZone].width/pawHomePlates[komorebiZone].height}
           });
           assert(layout.actorRatio>=.24&&layout.actorRatio<=.32,'Expanded standing traveller occupies appropriate room height: '+JSON.stringify(layout));
           assert(Math.abs(layout.ratio-layout.expected)<.025,'Expansion artwork is not stretched: '+JSON.stringify(layout));
           assert(layout.left>=0&&layout.right<=layout.viewport+1,'Room painting stays within viewport');
          }
          await shot('room-expanded-'+zone);
         }
        }catch(error){
         console.error('EXPANSION FAILURE '+JSON.stringify(await page.evaluate(()=>{
          const s=document.querySelector('.hideoutScene'),im=s?.querySelector('.pawHomeShell'),a=s?.querySelector('.hideoutPlayer');
          return {zone:komorebiZone,zones:komorebiZones(),plate:s?.dataset.pawHomePlate,theme:s?.dataset.roomTheme,shell:im?.getAttribute('src'),decoded:im?.naturalWidth,finishes:komorebiFinishes(),objects:mbHomeObjects(komorebiZone),position:pawHomePositions.get(String(komorebiZone)),walking:!!pawHomeWalk,actor:a?.getAttribute('src'),tabs:[...document.querySelectorAll('.komorebiRoomTabs button')].map(b=>({text:b.textContent,pressed:b.getAttribute('aria-pressed')}))}
         }).catch(()=>({unavailable:true}))));
         await shot('room-expansion-before-restore').catch(()=>{});
         throw error;
        }finally{await page.evaluate(v=>{hideoutFurniture=v.furniture;komorebiZone=v.zone;save('komorebiLegacyOwnedV1',v.legacy);hideoutPage()},restore)}
       }
      }
      if(process.env.PAW_HOME_CABINET==='1'){
       const saved=await page.evaluate(()=>{
        const original={owned:load('komorebiLegacyOwnedV1',[]),display:load('figureCabinetV1',[]),furniture:hideoutFurniture.map(v=>({...v})),inventory:items.map(v=>[...v])};
        save('komorebiLegacyOwnedV1',[...new Set([...original.owned,'displayCabinet'])]);hideoutFurniture=[{id:'displayCabinet',x:50,y:76,r:0,zone:komorebiZone}];
        const prize=boxPrizes[0];if(!items.some(i=>i[0]===prize[0]))items.push([prize[0],prize[1]]);
        save('figureCabinetV1',[prize[0]]);hideoutPage();return original;
       });
       try{
        const cabinet=page.locator('.figureCabinetInRoom');const painting=cabinet.locator('.pawCabinetPainting');
        await painting.evaluate(im=>im.decode());assert.equal(await cabinet.locator('.figureCubby').count(),6);
        assert(await cabinet.evaluate(el=>{const stage=el.closest('.hideoutScene');return stage.dataset.pawHomeIllustrated==='true'&&!!el.style.getPropertyValue('--paw-home-x')&&!!el.style.getPropertyValue('--paw-home-y')}),'Cabinet keeps illustrated room and shared projection');
        assert(await cabinet.evaluate(el=>el.dataset.pawCabinetPaint==='true'&&el.querySelector('.figureCubby').children.length>0&&el.querySelector('.pawCabinetPainting').naturalWidth>0));
        await shot('room-painted-cabinet');
        await (width<900?cabinet.tap():cabinet.click());
        await page.locator('.figureCabinetBook').waitFor({state:'visible',timeout:15000});
        await page.locator('.figureCabinetPreview .pawCabinetPainting').evaluate(im=>im.decode());
        await shot('room-painted-cabinet-book');
        if(process.env.PAW_HOME_JOURNAL==='1'){
         const nav=page.locator('.pawCabinetPagination'),tiles=page.locator('.figureCabinetTile:visible');
         assert((await tiles.count())<=6,'Only one collectible leaf visible');
         await nav.locator('button').last().click();
         assert((await nav.locator('span').textContent()).startsWith('2 /'),'Next page visible');
         await shot('room-journal-collectibles-next');
         await nav.locator('button').first().click();
         assert((await nav.locator('span').textContent()).startsWith('1 /'),'Previous leaf restored');
        }

        await page.locator('.figureCabinetBook').getByRole('button',{name:language==='中文'?'收起':'Put away',exact:true}).first().click();
        assert.equal(await page.evaluate(()=>figureCabinetIds().length),0,'Put away preserves ownership but clears the visible slot');
        await page.locator('.figureCabinetBook').getByRole('button',{name:language==='中文'?'摆放':'Display',exact:true}).first().click();
        assert.equal(await page.evaluate(()=>figureCabinetIds().length),1,'Display owned figure again');
       }finally{await page.evaluate(v=>{save('komorebiLegacyOwnedV1',v.owned);save('figureCabinetV1',v.display);hideoutFurniture=v.furniture;items.splice(0,items.length,...v.inventory);hideoutPage()},saved)}
      }
      if(process.env.PAW_HOME_PHYSICAL==='1'){
       const setup=await page.evaluate(()=>{
        const stage=document.querySelector('.hideoutScene'),lamp=stage.querySelector('.hideoutPlaced[data-furniture-id="lamp"]');
        if(!lamp)return false;
        const blocks=pawHomeStageBlocks(stage),anchor={x:parseFloat(lamp.style.left),y:parseFloat(lamp.style.top)};
        const start=pawHomeGrid(blocks).find(p=>Math.hypot(p.x-anchor.x,p.y-anchor.y)>25&&pawHomeObjectApproach(p,anchor,blocks));
        if(!start)return false;
        pawHomePositions.set(String(komorebiZone),start);hideoutPage();return true;
       });
       assert(setup,'Reachable lamp fixture for physical interaction');
       const lamp=page.locator('.hideoutPlaced[data-furniture-id="lamp"]');
       assert.equal(await lamp.getAttribute('data-paw-home-interaction'),'true');
       assert.equal(await lamp.getAttribute('role'),'button');
       const before=await page.locator('.hideoutScene').evaluate(s=>s.classList.contains('dim'));
       await (width<900?lamp.tap():lamp.click());
       assert(await page.evaluate(()=>!!pawHomeWalk),'Floor lamp should initiate walking');
       assert.equal(await page.locator('.hideoutScene').evaluate(s=>s.classList.contains('dim')),before,'Lamp cannot toggle before arrival');
       await page.waitForFunction(was=>!pawHomeWalk&&document.querySelector('.hideoutScene')?.classList.contains('dim')!==was,before,{timeout:12000});
       if(process.env.PAW_HOME_LIGHT==='1'){
        const layer=page.locator('.pawHomeLightLayer');assert.equal(await layer.getAttribute('data-lamp-count'),'1');
        assert(await layer.evaluate(n=>getComputedStyle(n).pointerEvents==='none'&&getComputedStyle(n).clipPath!=='none'),'Light is clipped and does not intercept input');
        await page.waitForFunction(()=>{const n=document.querySelector('.pawHomeLightLayer');return n&&Number(getComputedStyle(n).opacity)<.2});
        assert(await page.locator('.pawHomeShell').evaluate(n=>getComputedStyle(n).filter.includes('brightness')),'Illustration dims locally');
        await shot('room-light-off');
        await (width<900?lamp.tap():lamp.click());
        await page.waitForFunction(()=>{const s=document.querySelector('.hideoutScene'),n=s?.querySelector('.pawHomeLightLayer');return n&&!s.classList.contains('dim')&&Number(getComputedStyle(n).opacity)>.8});
        await shot('room-light-on');
       }
       await shot('room-lamp-arrival');
      }
      if(process.env.PAW_HOME_REST==='1'){
       const prior=await page.evaluate(()=>hideoutFurniture.map(v=>({...v})));
       try{
        for(const id of ['futon','bed','zabuton']){
         await page.evaluate(id=>{hideoutFurniture=[{id,x:50,y:78,r:0,zone:komorebiZone}];pawHomePositions.set(String(komorebiZone),{x:15,y:92});hideoutPage()},id);
         await page.waitForFunction(id=>{const el=document.querySelector('.hideoutPlaced[data-furniture-id="'+id+'"]');return el?.naturalWidth>0&&pawHomeSeatArtMatches(pawHomeSeatKind(id),el.getAttribute('src'))&&pawRoomImageReady(pawTarotChairImage(avatar??0))},id,{timeout:15000});
         const seat=page.locator('.hideoutPlaced[data-furniture-id="'+id+'"]');await (width<900?seat.tap():seat.click());
         await page.waitForFunction(id=>document.querySelector('.hideoutPlayer')?.dataset.pawHomeSeat===id,id,{timeout:15000});
         assert.equal(await page.locator('.hideoutPlayer').count(),1);
         assert(await page.evaluate(()=>document.querySelector('.pawHomeContactShadow').hidden&&document.querySelector('.hideoutPlayer').src.includes('/seated.webp')));
         await shot('room-rest-'+id);
         // The seated traveller is in front of the furniture. Tap that
         // visible traveller, rather than forcing a click through its body.
         const resting=page.locator('.hideoutPlayer[data-paw-home-seat="'+id+'"]');
         await (width<900?resting.tap():resting.click());
         await page.waitForFunction(()=>!document.querySelector('.hideoutPlayer')?.dataset.pawHomeSeat&&!pawHomeWalk,null,{timeout:12000});
         assert(await page.evaluate(()=>!document.querySelector('.pawHomeContactShadow').hidden),'Foot shadow restored after resting');
        }
       }finally{await page.evaluate(prior=>{hideoutFurniture=prior;hideoutPage()},prior)}
      }
      if(process.env.PAW_HOME_SEATING==='1'){
       const original=await page.evaluate(()=>{
        const prior=hideoutFurniture.map(v=>({...v}));hideoutFurniture=[{id:'chineseBench',x:50,y:78,r:0,zone:komorebiZone}];
        pawHomePositions.set(String(komorebiZone),{x:15,y:92});hideoutPage();return prior
       });
       await page.waitForFunction(()=>pawRoomImageReady(pawTarotChairImage(avatar??0))&&document.querySelector('.hideoutPlaced[data-furniture-id="chineseBench"]')?.naturalWidth>0);
       const seat=page.locator('.hideoutPlaced[data-furniture-id="chineseBench"]');
       await (width<900?seat.tap():seat.click());
       await page.waitForFunction(()=>document.querySelector('.hideoutPlayer')?.dataset.pawHomeSeat==='chineseBench',null,{timeout:12000});
       assert(await page.evaluate(()=>document.querySelector('.pawHomeContactShadow').hidden&&document.querySelector('.hideoutPlayer').src.includes('/seated.webp')),'Real seated art, no standing shadow');
       const geometry=await page.evaluate(()=>{
        const actor=document.querySelector('.hideoutPlayer'),seat=document.querySelector('.hideoutPlaced[data-furniture-id="chineseBench"]'),a=actor.getBoundingClientRect(),s=seat.getBoundingClientRect(),record=pawTarotChairRecords[avatar??0],scale=Math.min(s.width/seat.naturalWidth,s.height/seat.naturalHeight),w=seat.naturalWidth*scale,h=seat.naturalHeight*scale;
        return {dx:Math.abs(a.left+a.width*record.hip[0]/record.w-(s.left+(s.width-w)/2+w*.48)),dy:Math.abs(a.top+a.height*record.hip[1]/record.h-(s.top+(s.height-h)/2+h*.18))}
       });
       assert(geometry.dx<3&&geometry.dy<3,'Bench contact: '+JSON.stringify(geometry));
       await shot('room-seated-bench');
       const stage=page.locator('.hideoutScene'),rect=await stage.boundingBox();
       const p=await stage.evaluate(s=>pawHomeScenePoint(s,{x:15,y:92}));
       const pos={x:rect.width*p.x/100,y:rect.height*p.y/100};
       await (width<900?stage.tap({position:pos}):stage.click({position:pos}));
       await page.waitForFunction(()=>!document.querySelector('.hideoutPlayer')?.dataset.pawHomeSeat&&!pawHomeWalk,null,{timeout:12000});
       assert(await page.evaluate(()=>!document.querySelector('.pawHomeContactShadow').hidden),'Standing foot shadow restored');
       if(process.env.PAW_HOME_DIRECT==='1'){
        const traveller=page.locator('.hideoutPlayer');await traveller.evaluate(im=>im.decode());
        assert(await traveller.evaluate(im=>im.naturalWidth>0&&im.getAttribute('src').includes('/painted/player-')),'Walking stop retains original painted family');
       }
       await shot('room-standing-after-rest');
       await page.evaluate(prior=>{hideoutFurniture=prior;hideoutPage()},original)
      }
     }
     if(id==='dockOwnHome'&&process.env.PAW_SHARED_JOURNAL==='1'){
      await page.evaluate(()=>furnitureMarket('room'));
      const catalogue=page.locator('.komorebiBook .komorebiGrid');
      await catalogue.waitFor({state:'visible'});
      await page.waitForFunction(()=>$('page').dataset.pawFullBook==='home');
      const tile=catalogue.locator('.komorebiTile:visible').first();
      await tile.waitFor({state:'visible'});
      const search=page.locator('#mbFurnitureSearch');
      assert(await search.isVisible(),'Catalogue retains search field');
      await shot('room-journal-catalogue');
      const item=await tile.getAttribute('data-furniture-id');
      assert(item,'Catalogue tile must retain item identity');
      const balance=await page.evaluate(()=>hideoutBalance());
      await page.evaluate(id=>furnitureConfirm(id,'room'),item);
      const detail=page.locator('.komorebiConfirm');
      await detail.waitFor({state:'visible'});
      assert.equal(await page.locator('#page').getAttribute('data-paw-full-book'),'home','Purchase detail left journal');
      await shot('room-journal-catalogue-detail');
      await page.locator('#content > .row button').first().click();
      await catalogue.waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>hideoutBalance()),balance,'Opening and returning must not purchase furniture');
      await page.locator('#content > .row button').first().click();
      await page.locator('.hideoutScene').waitFor({state:'visible'});
     }
     if(process.env.PAW_FULL_BOOK==='1')await page.locator('.pawPassportMotion').waitFor({state:'detached',timeout:2500});
     await shot('dock-'+id);
     const back=page.locator('#content > .row button').first();
     await back.waitFor({state:'visible',timeout:8000});
     await (width<900?back.tap():back.click());
     await page.waitForFunction(()=>$('page').style.display!=='block',null,{timeout:15000});
     if(process.env.PAW_FULL_BOOK==='1')await page.waitForFunction(()=>!$('page').dataset.pawFullBook&&!$('game').classList.contains('pawFullBookOpen'));
     const after=await page.evaluate(()=>({scene,x:p.x,y:p.y}));
     assert.equal(after.scene,before.scene,'Dock return changed district');
     assert(Math.hypot(after.x-before.x,after.y-before.y)<3,'Dock return moved traveller');
    }
   }
   if(process.env.PAW_CHINESE_BRAND==='1'){
    const gear=page.locator('#townSettingsToggle');await (width<900?gear.tap():gear.click());
    const panel=page.locator('#townSettingsPanel');await panel.waitFor({state:'visible'});
    await (width<900?panel.getByRole('button',{name:language==='中文'?'EN':'中文',exact:true}).tap():panel.getByRole('button',{name:language==='中文'?'EN':'中文',exact:true}).click());
    await page.waitForFunction(expected=>pawBrand()===expected,language==='中文'?'Pawradise':'摸鱼小镇');
    assert((await page.title()).startsWith(language==='中文'?'Pawradise':'摸鱼小镇'));
    await (width<900?gear.tap():gear.click());await (width<900?panel.getByRole('button',{name:language,exact:true}).tap():panel.getByRole('button',{name:language,exact:true}).click());
    await page.waitForFunction(expected=>pawBrand()===expected,language==='中文'?'摸鱼小镇':'Pawradise');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('meowbox-preview-zh'))),language==='中文');
   }
   await page.reload({waitUntil:'domcontentloaded'});const returnGate=proposal.locator('.shrine-enter');await returnGate.waitFor({timeout:45000});await proposal.locator('.mbGatePainting').evaluate(im=>im.decode());assert.equal(await proposal.locator('.rail-revisit,.shrine-speaker').count(),0,'Return screen still has redundant controls');assert.equal(await proposal.locator('.cinema-world').isVisible(),false,'Return shows fallback art');await reachable(returnGate,'Return ticket entry');await shot('return-ticket');await returnGate.click();await proposal.waitFor({state:'hidden',timeout:20000});assert(await page.evaluate(()=>avatar===3&&playerName==='Traveller 旅人'),'Return identity changed');assert.deepEqual(errors,[],'Return page errors');console.log('PASS '+name);
  }catch(e){failures.push(name+': '+e.message);await shot('FAIL').catch(()=>{});console.error(name,e.message)}
  finally{await page.close()}
 }
 await browser.close();
 if(failures.length)throw Error(failures.join('\n'));
})().catch(e=>{console.error(e);process.exitCode=1});
