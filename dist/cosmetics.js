/* Collections use authoritative account records. Art preview is deliberately transaction-free. */
(() => {
 'use strict';
 let app,accountId='',epoch=0,loadTask=null,loaded=false,items=[],owned=new Set(),equipped=null,giftsEnabled=true,pending=0,view='browse',page=0,giftBox='inbox',mutationBusy=false,writeVersion=0,mutationSerial=0,panelIntent=0,instances=[],claimedDesigns=new Set(),showcase=[],earned=[],collectionVisibility='shared',transferBox='inbox',instanceFilter='',badgeFilter='all',ownershipRecords=[],collectedReceipt=null,stopReveal=null,badgeDefinitions=[],badgeAwards=[];
 let hubSection='browse',kindFilter='all',seriesFilter='all',searchQuery='',pageMode=false,returnToProfile=null,previewSerial=0,previewHost=null,hubFrame=null,activePanel='browse',entryPrepared=false,instancesOffset=0,transferOffset=0;
 let inspectPlayer=null,collectorUI=null,summary=null,fullInventoryVisibility='private';
 const collectionPositions=new Map(), cardGrids=new WeakMap();
 const $=id=>document.getElementById(id),state=()=>app?.state||{},esc=value=>app.esc(value),fixed=id=>items.find(item=>item.id===id);
 function art(id,mini=false,label){return window.VoidCollectibleArt?.render(id,mini,label)||'';}
 function earnedArt(id,mini=false){return window.VoidCollectibleArt?.earned(id,mini)||'';}
 function detailArt(id,label){return window.VoidCollectibleArt?.detail?.(id,label)||art(id,false,label);}
 function identity(){const next=state().account?.id||'';if(next===accountId)return;resetIdentity();accountId=next;}
 function resetIdentity(){if(accountId)uncertainGift(null);giftDrafts.clear();pendingNote=null;receivingScope="anyone";wishlistVisibility="private";stopCompare();comparison=null;discovery=defaultDiscovery();collectorUI?.reset();summary=null;fullInventoryVisibility='private';endReveal();collectedReceipt=null;badgeDefinitions=[];badgeAwards=[];ownershipRecords=[];collectionPositions.clear();accountId='';epoch++;panelIntent++;mutationSerial++;mutationBusy=false;writeVersion++;loadTask=null;loaded=false;items=[];owned=new Set();equipped=null;pending=0;giftsEnabled=true;instances=[];claimedDesigns=new Set();showcase=[];earned=[];collectionVisibility='shared';instanceFilter='';transferBox='inbox';badgeFilter='all';hubSection='browse';kindFilter='all';seriesFilter='all';searchQuery='';pageMode=false;returnToProfile=null;view='browse';hubFrame=null;activePanel='browse';entryPrepared=false;instancesOffset=0;transferOffset=0;}
 function guard(){identity();const e=epoch,id=accountId,parent=app.guard();return ()=>epoch===e&&id===state().account?.id&&parent();}
 function refreshChrome(){syncBrowseMarkup();if(!state().secureRoomId&&!state().nativeId&&!state().channelId)app.render();}
 function applyInventory(data){receivingScope=data.receivingScope||(data.giftsEnabled===false?'nobody':'anyone');wishlistVisibility=data.wishlistVisibility||'private';summary=data.summary||null;fullInventoryVisibility=data.fullInventoryVisibility||'private';ownershipRecords=data.owned||[];owned=new Set((data.owned||[]).map(item=>item.cosmetic_id));equipped=data.equippedId||null;pending=Number(data.pendingGifts)||0;giftsEnabled=data.giftsEnabled!==false;instances=data.instances||[];claimedDesigns=new Set(data.claimedDesigns||[]);showcase=data.showcase||[];earned=data.earnedBadges||[];collectionVisibility=data.collectionVisibility||'shared';}
 async function refresh(render=false){
  identity();if(!accountId)return;if(loadTask)return loadTask;const current=guard(),version=writeVersion;
  const task=(async()=>{try{const [catalog,inventory]=await Promise.all([app.request('/api/cosmetics/catalog'),app.request('/api/cosmetics/inventory')]);if(!current()||version!==writeVersion)return;items=catalog.items||[];applyInventory(inventory);loaded=true;if(render)refreshChrome();}catch(_){if(current()&&version===writeVersion)loaded=false;}})();loadTask=task;try{await task;}finally{if(loadTask===task)loadTask=null;}
 }
 function accountHTML(){identity();if(!accountId)return '';return `<section class="vc-account"><header><div><h2>Collection</h2><p>Your decorations, owned gifts and earned achievements.</p></div>${equipped?`<span class="vc-equipped-mark" title="${esc(fixed(equipped)?.name||'Equipped badge')}">${art(equipped,true)}</span>`:''}</header><div class="vc-account-actions"><button class="vh-secondary" data-home="cosmetics-collection">Open collection${loaded?` <span>${owned.size}</span>`:''}</button><button class="vh-secondary" data-home="cosmetics-inbox">Gift requests${pending?` <span class="vc-count">${pending}</span>`:''}</button></div></section>`;}
 function navHTML(){identity();if(typeof app.openPage==='function')return '';return accountId?`<button class="vc-nav ${state().view==='collection'?'is-active':''}" data-home="cosmetics-collection" ${state().view==='collection'?'aria-current="page"':''}><svg class="vc-nav-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 5v9l-8 4-8-4V8Zm0 0v9m-8-4 8 4 8-4m-8 4v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>Collection${pending?`<span class="vc-count" aria-label="${pending} pending gift requests">${pending}</span>`:''}</button>`:'';}
 const errors='<p class="vc-error" id="vc-error" role="alert"></p>';
 function errorNode(error){const dialog=$('home-dialog'),node=(dialog?.open?dialog.querySelector?.('#vc-error'):null)||$('vc-page-error')||(!pageMode?$('vc-error'):null);if(node)node.textContent=error.message||'This action could not finish. Please retry.';else app.announce(error.message||'Please retry.');}
 function dialog(title,copy,html,layout='detail'){endReveal();return app.showDialog(title,copy,`<div class="vc-panel" data-vc-layout="${layout}">${html}</div>`);}
 function hubTabs(selected=hubSection){return `<nav class="vc-hub-tabs" aria-label="Collection sections">${[['collected','My gifts'],['browse','Discover'],['collector','Earn'],['requests','Requests']].map(([id,label])=>`<button data-vc-action="section" data-section="${id}" ${(selected==='earned'?'collector':selected)===id?'aria-current="page"':''}>${label}${id==='requests'&&pending?`<span class="vc-count">${pending}</span>`:''}</button>`).join('')}</nav>`+(window.VoidCollector?.previewLink?.()||'');}
 function hubHTML(){if(!hubFrame)return '<div class="vc-destination"><h1>Collection</h1><p role="status">Loading your collection…</p></div>';if(hubFrame.browseDirty){hubFrame.html=(errors+browseMarkup()).replaceAll('id="vc-error"','id="vc-page-error"');hubFrame.browseDirty=false;}const {title,copy,html,layout}=hubFrame;return `<div class="vc-destination vc-panel" data-vc-layout="${layout}"><header class="vc-destination-heading"><div><h1>Collection</h1><p>Decorations, gifts and earned achievements.</p></div><span class="vc-destination-summary">${loaded?`${items.filter(i=>i.type==='badge').length} decorations · ${items.filter(i=>i.type==='gift').length} gifts`:loadTask?'Loading catalog…':'Catalog unavailable'}</span></header>${hubTabs()}<section class="vc-section-heading"><h2>${esc(title)}</h2><p>${esc(copy)}</p></section>${html}</div>`;}
 function hubRegion(id,html){return `<div id="${id}" role="status"><!--vc:${id}-->${html}<!--/vc:${id}--></div>`;}
 function setHubRegion(id,html){const node=$(id);if(node)node.innerHTML=html;if(!hubFrame)return;const start='<!--vc:'+id+'-->',end='<!--/vc:'+id+'-->',a=hubFrame.html.indexOf(start),b=hubFrame.html.indexOf(end);if(a>=0&&b>=a){hubFrame.html=hubFrame.html.slice(0,a+start.length)+html+hubFrame.html.slice(b);}}
 function syncBrowseMarkup(){if(!hubFrame||activePanel!=='browse'||!loaded)return;hubFrame.browseDirty=true;}
 function presentHub(title,copy,html,layout='collection'){
  endReveal();returnToProfile=null;hubFrame={title,copy,html:html.replaceAll('id="vc-error"','id="vc-page-error"'),layout};
  if(typeof app.openPage==='function'&&typeof app.refreshPage==='function'){
   pageMode=true;app.closeDialog?.();if(state().view==='collection')app.refreshPage('collection');else{entryPrepared=true;const opened=app.openPage('collection');if(opened===false)entryPrepared=false;}return state().dialogGeneration;
  }
  pageMode=false;return dialog(title,copy,`${hubTabs()}${html}`,layout);
 }
 function pageArrived(){if(!entryPrepared&&window.VoidCollector&&(!hubFrame||activePanel==='collector'))return collector().open({surface:hubSection==='collector'?'earn':'copies'});if(entryPrepared){entryPrepared=false;return;}if(activePanel==='gifts')return inbox(giftBox,page);if(activePanel==='transfers')return showTransferInbox(transferBox,transferOffset);if(activePanel==='earned')return badgeDirectory();if(activePanel==='instances')return inventoryPanel(instancesOffset,instanceFilter);return collection(view,badgeFilter,'',true);}
 function collectionHost(){const panel=document.querySelector?.('.vc-panel[data-vc-layout="collection"]');return panel?.closest?.('dialog')||panel?.closest?.('#home-main')||(state().view==='collection'?$('home-main'):null);}
 function positionKey(){return JSON.stringify(discovery)+':'+hubSection+':'+view+':'+kindFilter+':'+badgeFilter+':'+seriesFilter+':'+searchQuery;}
 function rememberCollection(){const host=collectionHost();if(host)collectionPositions.set(positionKey(),host.scrollTop||0);}
 function restoreCollection(focusId){const host=collectionHost();if(!host)return;const current=guard(),ticket=state().dialogGeneration,restore=()=>{if(!current()||ticket!==state().dialogGeneration)return;host.scrollTop=collectionPositions.get(positionKey())||0;if(focusId)host.querySelector?.(`[data-vc-action="inspect"][data-item="${focusId}"]`)?.focus({preventScroll:true});};if(window.requestAnimationFrame)window.requestAnimationFrame(restore);else restore();}
 function itemCategory(item){return item.category||(item.type==='gift'?'gifts':'originals');}
 const badgeCategories=[['all','All series'],['originals','VOIDLINE'],['crypto','Chain Signals'],['memes','Internet Relics'],['ego','Ego Archive'],['guild','Afterhours Guild'],['owned','Collected']];
 function categoryCopy(filter){return filter==='crypto'?'Chain Signals · Free profile art, not tokens or wallet holdings. No official affiliation.':filter==='memes'?'Internet Relics · Familiar internet expressions and props.':filter==='ego'?'Ego Archive · Cameos, marginalia and original philosophical props.':filter==='guild'?'Afterhours Guild · Carefully constructed equipment for committed roleplay.':filter==='originals'?'VOIDLINE Originals · The original afterhours identities.':filter==='owned'?'Only decorations you deliberately added to this account.':'Previewing artwork never collects or sends an item. Capsule models can be earned or received.';}
 function ownedCopy(item){const record=ownershipRecords.find(row=>row.cosmetic_id===item.id),total=summary?.modelCounts?.[item.id],count=total??instances.filter(row=>row.catalog_id===item.id).length;return !owned.has(item.id)?item.type==='gift'&&claimedDesigns.has(item.id)?'Free claim already used; no instance currently owned':'Not collected':item.type==='gift'?`${count||'One or more'} owned ${count===1?'instance':'instances'}${total==null&&instances.length>=200?' in the loaded inventory':''}`:record?.claimed_at?'Collected '+new Date(record.claimed_at).toLocaleDateString():'Collected on this account';}
 function itemState(item){const ownedState=equipped===item.id?'Equipped':owned.has(item.id)?'Collected':null;return ownedState?ownedState+(item.active===false?' · Retired design':''):item.active===false?'Retired design':item.acquisitionPolicy==='capsule-only'?'Earned capsule model':item.type==='gift'&&claimedDesigns.has(item.id)?'Free claim used':'Free to collect';}
 function editionLabel(item){
  if(!item)return '';
  if(item.type==='badge')return 'Profile decoration';
  if(item.editionLabel)return item.editionLabel;
  return item.acquisitionPolicy==='capsule-only'||item.familyId&&item.tier?'Capsule edition':'Free edition';
 }
 function displayFamily(item){
  if(item.familyId==='copium-cartridge'||item.collectionFamilyId==='copium-cartridge'||item.id==='gift-copium-cartridge')return 'Copium Cartridges';
  return item.familyName||item.series||'VOIDLINE Originals';
 }
 function obtain(item){
  const isGift=item.type==='gift',capsule=item.acquisitionPolicy==='capsule-only';
  const detail=item.active===false?'Retired. Existing copies can still be displayed.':capsule?'Earn a Choice Capsule that includes this family, then select '+displayFamily(item)+'. The capsule shows its exact model chances before you open it. Stamps let you choose a listed model directly.':isGift?'Claim one free copy. You can also accept a new gift or a transfer of an existing copy.':'Add this decoration for free, then equip it beside your name.';
  const extra=capsule?' You can also receive a specific owned copy through a transfer.':item.id==='gift-copium-cartridge'?' Earn lists your eligibility for the guaranteed first-week participation reward.':'';
  const link=capsule||item.id==='gift-copium-cartridge';
  return `<details class="vc-obtain"><summary>How to obtain</summary><p>${esc(detail+extra)}</p>${link?'<button class="vh-text-button" data-vc-action="section" data-section="collector">Go to Earn</button>':''}</details>`;
 }
 function originLabel(kind){
  const labels={choice:'Chosen with stamps',capsule:'Choice Capsule',transfer:'Accepted transfer',gift:'Received gift',milestone:'Participation milestone','legacy-claim':'Preserved collection record',claim:'Free claim'};
  return labels[kind]||'Collected by you';
 }
 function directoryLinks(){
  return '<div class="vc-directory-links"><button class="vh-text-button" data-vc-action="tab" data-tab="badges">Name decorations</button><button class="vh-text-button" data-vc-action="badges">Badge directory</button></div>';
 }
 const discoveryThemes=[
  {id:'desk',title:'Afterhours Desk',families:['frogboard','buffer-cat','five-more-minutes','still-awake-pager'],copy:'Late nights at a warm desk. Worn switches, sleepy faces and a softly lit pager.',tags:'Goodnight · Checking in'},
  {id:'wins',title:'Small Victories',families:['load-bearing-hamster','plot-armour-duck','pocket-applause'],copy:'Stitched helpers, enamel toys and a tiny theatre for the people who got you through.',tags:'Thanks for helping · Good luck · Congratulations'},
  {id:'quiet',title:'Quiet Company',families:['shared-umbrella','touch-grass-terrarium'],copy:'A pause in the rain. Enamel birds, leaves and glass for someone you want close.',tags:'Thinking of you · Take a break'}
 ];
 const defaultDiscovery=()=>({edition:'',tier:'',ownership:'',theme:''});
 let discovery=defaultDiscovery(),comparison=null,compareRun=null;
 const inTheme=item=>!discovery.theme||discoveryThemes.find(t=>t.id===discovery.theme)?.families.includes(item.familyId);
 function matchesGift(item){
  if(hubSection!=='browse'||kindFilter==='badge')return true;
  if(!inTheme(item))return false;
  const {edition,tier,ownership}=discovery;
  if(!edition&&!tier&&!ownership)return true;
  if(item.type!=='gift'||edition&&edition!==item.acquisitionPolicy||tier&&tier!==item.tier)return false;
  const copies=summary?.modelCounts?.[item.id]||0;
  if(ownership==='owned')return owned.has(item.id);
  if(ownership==='duplicates')return copies>1;
  if(ownership==='arrivals')return summary?.arrivalModelIds?.includes(item.id);
  if(ownership==='undiscovered')return Array.isArray(summary?.discoveredModelIds)&&!summary.discoveredModelIds.includes(item.id)&&!owned.has(item.id);
  if(ownership==='previous')return !owned.has(item.id)&&summary?.discoveredModelIds?.includes(item.id);
  return true;
 }
 function discoveryTiers(){
  return ['Common','Uncommon','Rare','Epic','Legendary','Mythic'].filter(tier=>items.some(i=>i.tier===tier&&inTheme(i)&&(seriesFilter==='all'||displayFamily(i)===seriesFilter)));
 }
 function refreshTierOptions(){
  const select=document.querySelector?.('[data-vc-extra="tier"]');if(!select)return;
  const available=discoveryTiers();
  if(!available.includes(discovery.tier))discovery.tier='';
  select.innerHTML='<option value="">All tiers</option>'+available.map(t=>`<option value="${t}" ${t===discovery.tier?'selected':''}>${t}</option>`).join('');
 }
 function filterCount(){
  const giftFilters=kindFilter==='badge'||hubSection!=='browse'?[]:[discovery.tier,discovery.edition,discovery.ownership];
  return [kindFilter!=='all',seriesFilter!=='all',...giftFilters].filter(Boolean).length;
 }
 function filterLabel(){
  const count=filterCount();return count?'Filters ('+count+')':'Filters';
 }
 function filterFields(){
  if(hubSection!=='browse'||kindFilter==='badge')return '';
  const field=(key,label,options)=>`<label class="vc-filter-field"><span>${esc(label)}</span><select data-vc-extra="${key}">${options.map(([id,name])=>`<option value="${esc(id)}" ${discovery[key]===id?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
  const tiers=discoveryTiers();
  return `<div class="vc-extra">
   ${field('edition','Edition',[['','All editions'],['legacy-free','Free edition'],['capsule-only','Capsule edition']])}
   ${field('tier','Rarity',[['','All tiers'],...tiers.map(t=>[t,t])])}
   ${field('ownership','Collection',[['','All gifts'],['owned','Owned'],['undiscovered','Undiscovered'],['previous','Discovered, no copies'],['duplicates','Duplicates'],['arrivals','New arrivals']])}
   <button type="button" class="vh-text-button" data-vc-action="reset-filters">Clear filters</button></div>`;
 }
 function discoveryToolbar(){
  if(hubSection!=='browse')return '';
  const theme=discoveryThemes.find(t=>t.id===discovery.theme);
  return `<div class="vc-theme-tabs" role="group" aria-label="Gift themes">${[{id:'',title:'All themes'},...discoveryThemes.filter(t=>items.some(item=>t.families.includes(item.familyId)))].map(t=>`<button type="button" class="vh-secondary" data-vc-action="gift-theme" data-theme="${t.id}" aria-pressed="${t.id===discovery.theme}">${t.title}</button>`).join('')}</div>
   ${theme?`<section class="vc-theme-shelf" data-shelf="${theme.id}"><div><h3>${theme.title}</h3><p>${theme.copy}</p><small>${theme.tags}</small></div><div aria-hidden="true">${theme.families.map(id=>art(items.find(i=>i.familyId===id)?.id)).join('')}</div></section>`:''}`;
 }
 function wishButtons(item){
  if(item.type!=='gift')return '';
  const family=item.familyId||item.collectionFamilyId;
  return `<div class="cl-actions"><button class="vh-text-button" data-vc-action="wish-model" data-item="${esc(item.id)}">Wishlist model</button>${family?`<button class="vh-text-button" data-vc-action="wish-family" data-family="${esc(family)}">Wishlist family</button>`:''}</div>`;
 }
 function motionControls(item){
  if(item.type!=='gift')return '';
  return (window.VoidCollector?.previewLink?.(item.id)||'')+(window.VoidCollector?collector().soundHTML():'')+(item.familyId==='pepe-keycap'?`<button type="button" class="vh-secondary" data-vc-action="tap" data-item="${esc(item.id)}">Press once</button>`:'');
 }
 function stopCompare(){
  if(compareRun){compareRun.abort();compareRun=null;}
 }
 async function playComparison(button){
  const parent=button.closest('.vc-family-comparison'),notice=parent.querySelector('[data-vc-compare-status]');
  if(reducedMotion()){notice.textContent='Reduced motion is on. Each design is shown in its resting pose.';return;}
  stopCompare();
  const scope=new AbortController(),valid=guard(),ticket=state().dialogGeneration;
  compareRun=scope;
  const live=()=>compareRun===scope&&ticket===state().dialogGeneration&&valid()&&parent.isConnected;
  const entries=[...parent.querySelectorAll('.vc-compare-card:not([hidden]) .vc-compare-art')].filter(node=>!button.dataset.item||node.dataset.item===button.dataset.item).map(container=>({container,id:container.dataset.item}));
  notice.textContent='Preparing animation…';
  try{
   const api=window.VoidCollectibleArt;
   window.VoidlineCapsuleStage?.prime?.();
   const players=entries.length===1?[await api.preview(entries[0].container,entries[0].id,{signal:scope.signal,detail:true})]:await api.compare(entries,{signal:scope.signal});
   if(!live())return;
   if(players.length!==entries.length||players.some(p=>!p?.played)){notice.textContent='Some animations are unavailable. Use Play to retry.';return;}
   notice.textContent='Playing…';
   await Promise.all(players.map(p=>p.finished));if(live())notice.textContent='Preview complete.';
  }catch{if(live())notice.textContent='Animation unavailable. The stills are available. Use Play to retry.';}
 }
 function applyComparison(){
  const grid=document.querySelector('.vc-family-comparison');if(!grid)return;
  const selected=comparison?.selected||[],only=comparison?.only;
  for(const card of grid.querySelectorAll('.vc-compare-card')){
   const box=card.querySelector('[data-compare-select]');
   card.hidden=!!only&&!selected.includes(box.value);
   box.disabled=!box.checked&&selected.length>=3;
   box.parentElement.hidden=!!only;
  }
  grid.classList.toggle('vc-compare-selected',!!only);
  const strip=grid.querySelector('.vc-compare-grid');
  strip.tabIndex=only&&strip.scrollWidth>strip.clientWidth?0:-1;
  grid.querySelector('[data-vc-action="compare-play-all"]').hidden=!only;
  const confirm=grid.querySelector('[data-vc-action="compare-chosen"]');
  confirm.disabled=!only&&selected.length<2;
  confirm.textContent=only?'Change selection':'Compare selected ('+selected.length+')';
 }
 function collectionCard(item){
  const collected=owned.has(item.id),count=summary?.modelCounts?.[item.id]||0;
  const stateCopy=item.type!=='gift'||!Array.isArray(summary?.discoveredModelIds)?itemState(item):count?(count+' owned '+(count===1?'copy':'copies')+(summary?.arrivalModelIds?.includes(item.id)?' · New arrival':'')):summary.discoveredModelIds.includes(item.id)?'Discovered · No copies now':'Undiscovered';return `<article class="vc-card ${collected?'is-owned':''}" data-design-id="${esc(item.id)}" data-vc-category="${esc(itemCategory(item))}"><button class="vc-art-button" data-vc-action="inspect" data-item="${esc(item.id)}" aria-label="Inspect ${esc(item.name)}"><span class="vc-card-stage" data-vc-hover="${esc(item.id)}">${art(item.id)}</span></button><div class="vc-card-copy"><span class="vc-series">${esc(displayFamily(item))}${item.type==='gift'?' · '+esc(editionLabel(item))+(item.tier?' · '+esc(item.tier):''):''}</span><h3><button data-vc-action="inspect" data-item="${esc(item.id)}">${esc(item.name)}</button></h3><span class="vc-card-state ${collected?'is-collected':''}">${esc(stateCopy)}</span></div><div class="vc-card-actions">${!collected?item.acquisitionPolicy==='capsule-only'||item.active===false||item.type==='gift'&&claimedDesigns.has(item.id)?`<button class="vc-card-link" data-vc-action="inspect" data-item="${esc(item.id)}">View design</button>`:`<button class="vc-card-link" data-vc-action="claim" data-item="${esc(item.id)}">${item.type==='gift'?'Claim free copy':'Add to collection'}</button>`:item.type==='badge'?`<button class="vc-card-link ${equipped===item.id?'is-equipped':''}" data-vc-action="equip" data-item="${esc(item.id)}" aria-pressed="${equipped===item.id}">${equipped===item.id?'Equipped':'Equip decoration'}</button>`:`<button class="vc-card-link" data-vc-action="instances" data-filter="${esc(item.id)}">View owned instances</button>`}<span class="vc-card-kind">${item.type==='badge'?'Decoration':'Gift'}</span></div></article>`;
 }
 function selectedDesigns(){const query=searchQuery.trim().toLocaleLowerCase();return items.filter(item=>matchesGift(item)&&(kindFilter==='all'||item.type===kindFilter)&&(hubSection!=='collected'||owned.has(item.id))&&(badgeFilter==='all'||badgeFilter==='owned'&&owned.has(item.id)||itemCategory(item)===badgeFilter)&&(seriesFilter==='all'||displayFamily(item)===seriesFilter)&&(!query||[item.name,displayFamily(item),item.series,item.tier,editionLabel(item),item.description,item.inspiration,item.finish,...(item.aliases||[])].filter(Boolean).join(' ').toLocaleLowerCase().includes(query)));}
 function toolbarHTML(){return `<div class="vc-browser-tools"><label class="vc-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span class="vh-sr-only">Search designs</span><input id="vc-design-search" data-vc-search type="search" autocomplete="off" value="${esc(searchQuery)}" placeholder="Search designs" title="Search names, materials and references"></label><button type="button" class="vc-toggle-filters vh-secondary" data-vc-action="filters" aria-controls="vc-browse-filters" aria-expanded="false">${filterLabel()}</button><div class="vc-browse-filters" id="vc-browse-filters"><label class="vc-filter-field"><span>Type</span><select data-vc-kind><option value="all" ${kindFilter==='all'?'selected':''}>Everything</option><option value="badge" ${kindFilter==='badge'?'selected':''}>Decorations</option><option value="gift" ${kindFilter==='gift'?'selected':''}>Gifts</option></select></label><label class="vc-filter-field"><span>Family or series</span><select data-vc-series><option value="all">All families and series</option>${[...new Set(items.map(displayFamily))].map(series=>`<option value="${esc(series)}" ${seriesFilter===series?'selected':''}>${esc(series)}</option>`).join('')}</select></label>${filterFields()}</div></div>`;}
 function badgeFiltersHTML(){return `<div class="vc-category-filters" role="group" aria-label="Badge collection">${badgeCategories.map(([id,label])=>`<button data-vc-action="filter" data-filter="${id}" aria-pressed="${badgeFilter===id}" class="${badgeFilter===id?'is-active':''}">${label}</button>`).join('')}</div><p class="vc-series-copy">${esc(categoryCopy(badgeFilter))}</p>`;}
 function emptyCollectionHTML(){return `<div class="vc-empty"><h3>${hubSection==='collected'||badgeFilter==='owned'?'No collected items yet':'No matching designs'}</h3><p>${hubSection==='collected'?'Your collection starts empty. Add only the objects you want.':'Try another name, material or series.'}</p><button data-vc-action="reset-filters">Clear filters</button></div>`;}
 function giftFamilies(){
  const groups=new Map();
  for(const item of items){
   if(item.type!=='gift'||(!item.familyId&&displayFamily(item)!=='Copium Cartridges'))continue;
   const name=displayFamily(item);
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(item);
  }
  return groups;
 }
 function familyProgress(models){
  const count=models.filter(item=>summary?.modelCounts?Number(summary.modelCounts[item.id])>0:owned.has(item.id)).length;
  const discovered=Array.isArray(summary?.discoveredModelIds)?new Set(summary.discoveredModelIds):null;
  const familyId=models.find(item=>item.familyId)?.familyId;
  const record=summary?.families?.find(item=>item.familyId===familyId&&Number(item.totalModels)===models.length);
  const known=discovered?models.filter(item=>discovered.has(item.id)).length:Number.isFinite(record?.discoveredModels)?record.discoveredModels:null;
  return `<span class="vc-family-progress">${count} of ${models.length} designs owned${known===null?'':` · ${known} discovered`}</span><progress class="vc-family-meter" value="${count}" max="${models.length}" aria-label="${count} of ${models.length} designs owned"></progress>`;
 }
 function familyEditions(models){
  const free=models.filter(item=>item.acquisitionPolicy==='legacy-free').length,capsule=models.filter(item=>item.acquisitionPolicy==='capsule-only').length;
  return [free?`${free} free ${free===1?'edition':'editions'}`:'',capsule?`${capsule} capsule ${capsule===1?'edition':'editions'}`:''].filter(Boolean).join(' · ');
 }
 function familyChoices(){
  if(hubSection!=='browse'||kindFilter==='badge'||!items.some(item=>item.familyId))return '';
  return `<details class="vc-family-picker" open><summary>Browse gift families</summary><div class="vc-family-list">${[...giftFamilies()].filter(([,models])=>models.some(inTheme)).map(([name,models])=>`<article class="vc-family-tile"><button type="button" class="vc-family-select" data-vc-action="discover-family" data-family="${esc(name)}" aria-pressed="${seriesFilter===name}"><span class="vc-family-art" aria-hidden="true">${models.slice(0,3).map(item=>art(item.id)).join('')}</span><span class="vc-family-copy"><b>${esc(name)}</b><small>${esc(familyEditions(models))}</small>${familyProgress(models)}</span></button>${window.VoidCollector?`<div data-cl-balance="${esc(models.find(m=>m.familyId)?.familyId)}">${collector().stampProgress(models.find(m=>m.familyId)?.familyId)}</div>`:''}<button type="button" class="vc-family-compare" data-vc-action="compare-family" data-family="${esc(name)}" aria-label="Compare ${esc(name)} designs">Compare designs</button></article>`).join('')}</div></details>`;
 }
 function compareFamily(name){
  if(comparison?.name!==name)comparison={name,selected:[],only:false};
  identity();if(!accountId||!loaded)return;
  const models=giftFamilies().get(name);if(!models?.length)return;
  rememberCollection();panelIntent++;returnToProfile=null;
  const capsule=models.some(item=>item.acquisitionPolicy==='capsule-only'),free=models.some(item=>item.acquisitionPolicy==='legacy-free');
  dialog(name,'Compare the artwork, materials and editions before choosing a design.',`${errors}<section class="vc-family-comparison"><header><div><p>${esc(familyEditions(models))}</p>${familyProgress(models)}</div><button class="vh-text-button" data-vc-action="return">Back to Discover</button></header><div class="cl-actions"><button class="vh-secondary" data-vc-action="compare-chosen">Compare selected</button><button class="vh-primary" data-vc-action="compare-play-all" hidden>Play all</button></div><p data-vc-compare-status role="status">Choose two or three designs to compare.</p><div class="vc-compare-grid" role="region" aria-label="Variant comparison">${models.map(item=>`<article class="vc-compare-card"><label class="cl-sound"><input type="checkbox" data-compare-select value="${esc(item.id)}" ${comparison.selected.includes(item.id)?'checked':''}> Select ${esc(item.name)}</label><button class="vc-compare-art" data-vc-action="compare-inspect" data-family="${esc(name)}" data-item="${esc(item.id)}" aria-label="Inspect ${esc(item.name)}">${art(item.id)}</button><div class="vc-compare-copy"><span class="vc-series">${esc(editionLabel(item))}${item.tier?' · '+esc(item.tier):''}</span><h3>${esc(item.name)}</h3><button class="vh-secondary" data-vc-action="compare-play" data-item="${esc(item.id)}">Play</button><dl><div><dt>Construction and motion</dt><dd>${esc(item.description||item.alt||'')}</dd></div><div><dt>How to obtain</dt><dd>${item.acquisitionPolicy==='capsule-only'?'Earned capsule, stamps or transfer':'Free claim, gift or transfer'}</dd></div><div><dt>Material</dt><dd>${esc(item.material||item.finish||'Not specified')}</dd></div>${item.backdrop?.name?`<div><dt>Backdrop</dt><dd>${esc(item.backdrop.name)}</dd></div>`:''}${item.motif?`<div><dt>Motif</dt><dd>${esc(item.motif)}</dd></div>`:''}</dl><p>${esc(ownedCopy(item))}</p><button class="vh-text-button" data-vc-action="compare-inspect" data-family="${esc(name)}" data-item="${esc(item.id)}">Inspect design</button></div></article>`).join('')}</div><footer>${free?'<p>Available free editions can be added once per account. Inspect a design to see its collection and gift options.</p>':''}${capsule?'<p>Capsule editions come from earned Choice Capsules or an accepted transfer. You can also choose a listed model with family stamps. Each capsule shows its eligible families, models and exact chances before opening.</p><button class="vh-secondary" data-vc-action="section" data-section="collector">Earn capsules</button>':''}</footer></section>`,'family-comparison');
  applyComparison();document.querySelector?.('[data-vc-action="return"]')?.focus({preventScroll:true});
  return true;
 }
 function browseMarkup(){const selected=selectedDesigns(),collected=selected.filter(item=>owned.has(item.id)).length;return `${toolbarHTML()}${discoveryToolbar()}${familyChoices()}${badgeFilter!=='all'?badgeFiltersHTML():''}<div class="vc-browser-status"><p id="vc-result-count" class="vc-collection-count" role="status">${selected.length} ${selected.length===1?'design':'designs'} · ${collected} collected</p>${hubSection==='collected'?`<span class="vc-organization-actions"><button class="vh-text-button" data-vc-action="instances">Manage owned gift instances</button>${window.VoidGiftCollections?'<button class="vh-text-button" data-vc-action="organize-gifts">Organize gifts</button>':''}</span>`:''}</div><div class="vc-grid" id="vc-design-grid">${selected.map(collectionCard).join('')}</div><div id="vc-no-designs">${!selected.length?emptyCollectionHTML():''}</div>${equipped?'<button class="vh-text-button" data-vc-action="unequip">Remove equipped decoration</button>':''}${directoryLinks()}`;}
 function paintBrowse(){
  const grid=$('vc-design-grid'),count=$('vc-result-count'),empty=$('vc-no-designs');if(!grid||!count)return;
  const toggle=grid.parentElement.querySelector('[data-vc-action="filters"]');
  if(toggle)toggle.textContent=filterLabel();
  const families=grid.parentElement.querySelector('.vc-family-picker');
  if(families&&(searchQuery.trim()||discovery.edition||discovery.tier||discovery.ownership||seriesFilter!=='all'))families.open=false;
  const selected=selectedDesigns(),ids=new Set(selected.map(item=>item.id));
  let cards=cardGrids.get(grid);
  if(!cards){cards=new Map([...grid.children].map(card=>[card.dataset.designId,card]));cardGrids.set(grid,cards);}
  for(const card of [...grid.children])if(!ids.has(card.dataset.designId)){
   card.remove();
  }
  let next=grid.firstElementChild;
  for(const item of selected){
   let card=cards.get(item.id);
   if(!card){
    const template=grid.ownerDocument.createElement('template');
    template.innerHTML=collectionCard(item);card=template.content.firstElementChild;cards.set(item.id,card);
   }
   if(card===next)next=next.nextElementSibling;else grid.insertBefore(card,next);
  }
  count.textContent=selected.length+(selected.length===1?' design':' designs')+' · '+selected.filter(item=>owned.has(item.id)).length+' collected';
  if(empty)empty.innerHTML=selected.length?'':emptyCollectionHTML();
  syncBrowseMarkup();
 }
 async function collection(tab='browse',filter=badgeFilter,focusId='',preserveFilters=false){
  identity();rememberCollection();activePanel='browse';view=tab;hubSection=tab==='collected'?'collected':'browse';if(!preserveFilters){if(tab==='badges')kindFilter='badge';else if(tab==='gifts')kindFilter='gift';else if(tab==='browse')kindFilter='all';}badgeFilter=badgeCategories.some(([id])=>id===filter)?filter:'all';
  const intent=++panelIntent,ticket=state().dialogGeneration,current=guard();await refresh();if(!current()||intent!==panelIntent||ticket!==state().dialogGeneration)return;
  presentHub(hubSection==='collected'?'My gifts':'Discover',hubSection==='collected'?'Owned gifts and collected decorations.':'Choose a family or search its designs.',`${errors}${!loaded?'<div class="vc-empty"><h3>Collection could not load</h3><p>Your ownership has not changed.</p><button data-vc-action="retry">Retry</button></div>':browseMarkup()}`);restoreCollection(focusId);if(loaded&&window.VoidCollector&&hubSection==='browse')void collector().prime();return loaded;
 }
 function browseRelatedSeries(itemId){
  const series=fixed(itemId)?.relatedSeries;
  const first=series && items.find(item=>item.type==='gift' && item.series===series);
  if(!first)return;
  seriesFilter=series;discovery=defaultDiscovery();
  searchQuery='';
  return collection('gifts','all',first.id);
 }
 function backToCollection(id=''){
  if(returnToProfile){const go=returnToProfile;returnToProfile=null;app.closeDialog?.();return go();}
  if(pageMode&&state().view==='collection'){app.closeDialog?.();restoreCollection(id);return;}
  return collection(view,badgeFilter,id,true);
 }
 function sourceLink(value,label){try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)return esc(label);return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;}catch{return esc(label);}}
 function artworkCredit(item){const source=item.artwork;if(!source)return '<span>VOIDLINE collection artwork</span>';return `<div class="vc-source-credit"><span>${esc(source.creator)}</span><span>${sourceLink(source.licenseURL,source.license)}</span>${sourceLink(source.sourceURL,'Source artwork')}${source.components?.length?`<details><summary>Image components</summary>${source.components.map(part=>`<p>${esc(part.creator||'Source artist')} · ${sourceLink(part.sourceURL||part.url,part.name||'Source image')} · ${esc(part.license||'See source for rights')}</p>`).join('')}</details>`:''}</div>`;}
 async function prepareInspection(target,id){
  const art=window.VoidCollectibleArt,feedback=$('vc-preview-feedback');if(!target||!art)return;
  previewHost=target;
  const current=guard(),ticket=state().dialogGeneration,serial=previewSerial;
  const result=art.prepare?await art.prepare(target,id):{svg:await art.mount?.(target,id)};
  if(!current()||ticket!==state().dialogGeneration||serial!==previewSerial||!feedback?.isConnected)return;
  feedback.textContent=result.svg?(reducedMotion()?'Reduced motion is on. The resting artwork is shown.':'Resting artwork'):
   result.reason==='validation-rejected'?'The detail failed its artwork check. The poster is still available.':'The detail could not load. Select Preview to retry.';
 }
 function inspect(id,options={}){
  rememberCollection();panelIntent++;const item=fixed(id);if(!item)return;returnToProfile=typeof options.returnTo==='function'?options.returnTo:null;
  if(item.acquisitionPolicy==='capsule-only'){
   const row=options.instanceDetails,mine=!!row&&options.viewerOwnsInstance,foreign=!!row&&!mine;
   const label=mine?(row.pending_transfer_id?'Transfer pending · You still own this copy':'Owned copy'):foreign?'Displayed on profile':ownedCopy(item);
   dialog(item.name,[displayFamily(item),editionLabel(item),item.tier].filter(Boolean).join(' · '),`${errors}<div class="vc-inspection cl-model-detail"><section class="vc-stage-column"><div class="vc-inspection-stage" id="vc-inspection-frame">${window.VoidCollectibleArt?.backdrop?.(id)||''}<div id="vc-inspection-scene" class="cl-detail-object">${detailArt(id,item.name)}</div></div><button class="vc-preview-button" data-vc-action="preview" data-item="${esc(id)}">Preview animation</button>${motionControls(item)}<button class="vh-secondary" type="button" id="vc-toggle-preview" data-vc-action="toggle-play" hidden>Pause</button><p id="vc-preview-feedback" role="status"></p></section><section class="cl-model-info" aria-label="Model details"><p>${esc(item.description)}</p><strong>${esc(label)}</strong><div class="cl-actions">${mine&&!row.pending_transfer_id?`<button data-vc-action="showcase" class="vh-primary" data-instance="${esc(row.id)}">Display on profile</button><button data-vc-action="transfer-form" class="vh-secondary" data-instance="${esc(row.id)}">Gift this copy</button>`:!row&&owned.has(id)?`<button class="vh-secondary" data-vc-action="instances" data-filter="${esc(id)}">Choose a copy</button>`:''}${mine&&window.VoidGiftCollections?`<button class="vh-secondary" data-vc-action="group-instance" data-instance="${esc(row.id)}">Organize copy</button>`:''}${item.familyId&&window.VoidCollector?`<button class="vh-secondary" data-cl="choices" data-family="${esc(item.familyId)}" data-model="${esc(item.id)}">Choose with stamps</button><button class="vh-text-button" data-cl="choices" data-family="${esc(item.familyId)}">Plan a target</button>`:''}</div>${wishButtons(item)}<dl class="cl-metadata"><div><dt>Material</dt><dd>${esc(item.material||item.finish)}</dd></div><div><dt>Backdrop</dt><dd>${esc(item.backdrop?.name)}</dd></div><div><dt>Motif</dt><dd>${esc(item.motif)}</dd></div>${row?.id?`<div><dt>Copy</dt><dd>${esc(row.id)}</dd></div>`:''}${mine?`<div><dt>Acquired</dt><dd>${esc(row.acquired_at?new Date(row.acquired_at).toLocaleString():'Date unavailable')} · ${esc(originLabel(row.origin_kind))}</dd></div>`:''}</dl>${obtain(item)}<details><summary>Artwork credits</summary><p>Original VOIDLINE illustration, miniature and motion. Character references retain their respective authorship.</p><a href="/art-review.html" target="_blank" rel="noopener noreferrer">Open artwork directory</a></details><button class="vh-text-button" data-vc-action="return" data-item="${esc(id)}">${esc(options.returnLabel||'Back to collection')}</button></section></div>`,'inspection');
   void prepareInspection($('vc-inspection-scene'),id);return;
  }
  const ownCopy=options.viewerOwnsInstance?options.instanceDetails:null;
  const copyActions=ownCopy?`<button class="vh-primary" data-vc-action="showcase" data-instance="${esc(ownCopy.id)}">Display on profile</button>${ownCopy.pending_transfer_id?'<span>Transfer pending</span>':`<button class="vh-secondary" data-vc-action="transfer-form" data-instance="${esc(ownCopy.id)}">Gift this copy</button>`}`:'';
  const hasRelatedGifts=item.relatedSeries && items.some(candidate=>candidate.type==='gift' && candidate.series===item.relatedSeries);
  const seriesAction=hasRelatedGifts
    ? `<button type="button" class="vh-secondary" data-vc-action="browse-series" data-item="${esc(id)}">Browse ${esc(item.relatedSeries)}</button>`
    : '';
  dialog(item.name,`${item.type==='badge'?'Profile decoration':'Collectible gift'} · ${item.finish}`,`${errors}<div class="vc-inspection vc-object-detail"><div class="vc-stage-column"><div class="vc-inspection-stage" id="vc-inspection-scene">${detailArt(id)}</div><button class="vc-preview-button vc-motion" data-vc-action="preview" data-item="${esc(id)}" data-stage="vc-inspection-scene" aria-describedby="vc-preview-feedback"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 8 6-8 6Z"/></svg>Preview animation</button>${motionControls(item)}<p id="vc-preview-feedback" class="vc-stage-caption" role="status">Loading detail…</p></div><section><span class="vc-detail-series">${esc(displayFamily(item))} · ${esc(editionLabel(item))}</span><h3>${esc(item.name)}</h3><p class="vc-item-meaning">${esc(item.description)}</p><div class="vc-ownership-state">${esc(ownedCopy(item))}${item.active===false?'<p class="vc-fine">Retired design · Existing ownership is preserved. No new free grants are available.</p>':''}</div><div class="vc-inspect-actions">${ownCopy?copyActions:!owned.has(id)?item.acquisitionPolicy==='capsule-only'?'<span class="vc-owned-label">Earn through Choice Capsules</span>':item.active===false?'<span class="vc-owned-label">Retired design</span>':item.type==='gift'&&claimedDesigns.has(id)?'<span class="vc-owned-label">Free claim already used</span>':`<button class="vh-primary" data-vc-action="claim" data-item="${esc(id)}">${item.type==='gift'?'Claim free copy':'Add to collection · Free'}</button>`:item.type==='badge'?`<button class="vh-primary" data-vc-action="equip" data-item="${esc(id)}" aria-pressed="${equipped===id}">${equipped===id?'Equipped':'Equip decoration'}</button>`:`<button class="vh-secondary" data-vc-action="instances" data-filter="${esc(id)}">View owned instances</button>`}${!ownCopy&&item.type==='gift'&&item.active!==false&&item.acquisitionPolicy!=='capsule-only'?`<button class="vh-secondary" data-vc-action="send-form" data-item="${esc(id)}">Send a new free gift</button>`:''}${seriesAction}</div>${wishButtons(item)}${options.instanceDetails?`<dl class="vc-instance-provenance"><div><dt>${options.viewerOwnsInstance?'Owned instance':'Displayed instance'}</dt><dd>${esc(options.instanceDetails.id)}</dd></div>${!options.viewerOwnsInstance&&options.profileUsername?`<div><dt>Shown by</dt><dd>@${esc(options.profileUsername)}</dd></div>`:''}${options.viewerOwnsInstance?`<div><dt>Source</dt><dd>${esc(originLabel(options.instanceDetails.origin_kind))}</dd></div>`:''}${options.instanceDetails.sender_username?`<div><dt>Original gift sender</dt><dd>@${esc(options.instanceDetails.sender_username)}</dd></div>`:''}${options.instanceDetails.pending_transfer_id?'<div><dt>Transfer</dt><dd>Pending · Ownership stays yours until acceptance.</dd></div>':''}</dl>`:''}${obtain(item)}<dl class="vc-provenance"><div><dt>Presentation</dt><dd>${esc(item.finish)}</dd></div><div><dt>Acquisition</dt><dd>${esc(item.acquisition||'Free to collect. Cosmetic only.')}</dd></div><div><dt>Artwork</dt><dd><details><summary>View credits</summary>${artworkCredit(item)}</details></dd></div></dl>${item.inspiration?`<p class="vc-fine">${esc(item.inspiration)}${item.category==='crypto'?' · Cosmetic interpretation. No wallet holdings or official affiliation.':''}</p>`:''}<p class="vc-fine">${item.type==='badge'?'This is a decoration, separate from earned achievements, staff roles and security verification.':'A design is not an owned instance. Sending a new gift and transferring an existing instance are separate actions.'}</p><button class="vh-text-button" data-vc-action="return" data-item="${esc(id)}">${returnToProfile?esc(options.returnLabel||'Back to profile'):'Back to collection'}</button></section></div>`,'inspection');
  void prepareInspection($('vc-inspection-scene'),id);
 }
 async function openDesign(id){
  identity();
  if(!accountId||typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,95}$/.test(id))return false;
  const account=accountId,sessionEpoch=epoch;
  if(!hubFrame||activePanel!=='browse'||state().view!=='collection'||!loaded){
   if(!await collection('browse','all')||epoch!==sessionEpoch||state().account?.id!==account||activePanel!=='browse')return false;
  }
  if(fixed(id)){inspect(id);return true;}
  return openBadge(id);
 }
 async function openItem(id,options={}){
  const current=guard(),ticket=state().dialogGeneration,ownInstance=!options.profileId||options.profileId===accountId;
  try{
   const details=options.instanceId?(ownInstance?app.request('/api/cosmetics/instances/'+encodeURIComponent(options.instanceId)):app.request('/api/profiles/'+encodeURIComponent(options.profileId)).then(response=>({instance:response.profile?.collectionVisible!==false?(response.profile?.showcase||[]).find(row=>row.instance_id===options.instanceId):null,profileUsername:response.profile?.username}))):!ownInstance&&options.profileId?app.request('/api/profiles/'+encodeURIComponent(options.profileId)).then(response=>({instance:response.profile?.collectionVisible!==false?(response.profile?.showcase||[]).find(row=>row.catalog_id===id):null,profileUsername:response.profile?.username})):Promise.resolve(null);
   const [,instanceResponse]=await Promise.all([refresh(),details]);
   if(!current()||ticket!==state().dialogGeneration)return false;
   const row=instanceResponse?.instance,instance=row?{...row,id:row.id||row.instance_id}:null;
   if((options.instanceId&&(!instance||instance.id!==options.instanceId||instance.catalog_id!==id))||(!ownInstance&&options.profileId&&!instance))throw Error('This displayed instance is unavailable or no longer visible.');
   if(!fixed(id)){
    if(!instance){app.announce('This design is unavailable.');return false;}
    const name=instance.model?.name||instance.name||id;returnToProfile=typeof options.returnTo==='function'?options.returnTo:null;
    dialog(name,'Collectible artwork unavailable',`<div class="cl-receipt"><div class="vc-inspection-stage">${detailArt(id,name)}</div><h3>${esc(name)}</h3><p>${esc(ownInstance?'Owned copy':'Displayed on profile')} · The artwork for this model is unavailable.</p>${ownInstance?`<p class="vc-instance-id">${esc(instance.id)}</p>`:''}<button class="vh-secondary" data-vc-action="return" data-item="${esc(id)}">${esc(options.returnLabel||'Back to collection')}</button></div>`);return true;
   }
   if(ownInstance&&instance){rememberInstance(instance);if(instance.is_new&&window.navigator?.onLine!==false){
     void app.request('/api/cosmetics/instances/'+encodeURIComponent(instance.id)+'/seen',{expectedOwnershipRevision:instance.ownership_revision}).then(()=>{if(current())loaded=false;}).catch(()=>{});
   }}
   inspect(id,{...options,instanceDetails:instance,viewerOwnsInstance:ownInstance,profileUsername:instanceResponse?.profileUsername});return true;
  }catch(reason){if(current()&&ticket===state().dialogGeneration)app.announce(reason.message||'This item could not load. Your profile draft is unchanged.');return false;}
 }
 async function mutate(path,body,button,after){if(window.navigator?.onLine===false){errorNode(Error('Reconnect before changing your collection.'));return;}if(mutationBusy){app.announce('Wait for the current collection change to finish.');return;}mutationBusy=true;writeVersion++;const serial=++mutationSerial,current=guard(),ticket=state().dialogGeneration;if(button)button.disabled=true;try{const data=await app.request('/api/cosmetics'+path,body);if(!current())return;applyInventory(data);if(typeof CustomEvent==='function')window.dispatchEvent?.(new CustomEvent('voidline:cosmetics-changed',{detail:{accountId}}));if(ticket===state().dialogGeneration)await after?.(data);refreshChrome();}catch(error){
   if(current()&&ticket===state().dialogGeneration){
    if(error.status===409&&path.startsWith('/transfers/')){await transferReceipt(path.split('/')[2]);app.announce(error.message);}
    else if(error.status===409&&path.startsWith('/gifts/')){await inbox(giftBox,page);errorNode(error);}
    else errorNode(error);
   }
  }finally{if(serial===mutationSerial)mutationBusy=false;if(current()&&button?.isConnected)button.disabled=false;}}

 // Only the non-secret request is recoverable after reload. Notes never enter
 // browser storage, receipt parameters or the Standard messaging transport.
 const wraps={plain:'Plain sleeve',thanks:'Thank you',birthday:'Birthday',congratulations:'Congratulations',goodnight:'Goodnight'};
 const giftDrafts=new Map();
 let receivingScope='anyone',wishlistVisibility='private',pendingNote=null;
 const noteKey=(recipient,item)=>recipient+'|'+item;
 const giftStorage=()=> 'voidline.gift.waiting.v1.'+accountId;
 function uncertainGift(next){
  try{
   if(next===null)sessionStorage.removeItem(giftStorage());
   else if(next)sessionStorage.setItem(giftStorage(),JSON.stringify(next));
   else return JSON.parse(sessionStorage.getItem(giftStorage())||'null');
  }catch{}
 }
 function canWrite(id){try{return window.VoidGiftNotes?.available?.(id)===true;}catch{return false;}}
 const optionsHTML=(options,value)=>Object.entries(options).map(([id,name])=>`<option value="${esc(id)}" ${value===id?'selected':''}>${esc(name)}</option>`).join('');
 function avatar(person){
  const photo=person.avatarMedia;
  if(photo&&/^\/api\/media\/[a-f0-9]{64}$/.test(photo.url))return `<img class="vh-avatar" src="${esc(photo.url)}" alt="">`;
  return `<span class="vh-avatar" aria-hidden="true">${esc(Array.from(person.displayName||person.username||'?')[0].toUpperCase())}</span>`;
 }
 async function sendTo(person){
  identity();if(!person?.id||!person.username)return app.announce('Open an available one-to-one conversation to send a gift.');
  const current=guard(),ticket=dialog('Choose a gift','For @'+person.username,`${errors}<div id="vc-dm-gifts" role="status">Loading available gifts…</div>`);
  if(!loaded)await refresh();
  if(!current()||ticket!==state().dialogGeneration)return;
  if(!loaded){$('vc-dm-gifts').textContent='Your collection is unavailable. Reopen to retry.';return;}
  const choices=items.filter(i=>i.type==='gift'&&i.active!==false&&i.acquisitionPolicy==='legacy-free');
  const attrs=`data-owner="${esc(person.id)}" data-username="${esc(person.username)}"`;
  $('vc-dm-gifts').innerHTML=`<h3>Send a new free gift</h3><div class="vc-gift-choices">${choices.map(i=>`<button data-vc-action="send-form" data-item="${esc(i.id)}" ${attrs}>${art(i.id)}${esc(i.name)}</button>`).join('')}</div>
   <button class="vh-secondary" data-vc-action="dm-copies" ${attrs}>Choose an owned copy</button>`;
 }
 async function chooseCopy(person,offset=0){
  const current=guard(),ticket=dialog('Choose a copy','For @'+person.username,`${errors}<div id="vc-dm-gifts">Loading copies…</div>`);
  const result=await app.request('/api/cosmetics/instances?offset='+offset);
  if(!current()||ticket!==state().dialogGeneration)return;
  const attrs=`data-owner="${esc(person.id)}" data-username="${esc(person.username)}"`;
  $('vc-dm-gifts').innerHTML=(result.instances.map(row=>`<article class="vc-gift-row"><span class="vc-gift-art">${art(row.catalog_id)}</span>
   <div><h3>${esc(fixed(row.catalog_id)?.name)}</h3><small>${esc(originLabel(row.origin_kind))} · ${esc(new Date(row.acquired_at||row.created_at).toLocaleString())}</small>
   <small class="vc-instance-id">${esc(row.id)}</small></div>
   ${row.pending_transfer_id?'Awaiting acceptance':`<button class="vh-secondary" data-vc-action="transfer-form" data-instance="${esc(row.id)}" ${attrs}>Gift this copy</button>`}</article>`).join('')||'<p>No owned copies yet.</p>')+
   [offset>0?offset-30:-1,result.page?.hasMore?offset+30:-1].map(n=>n<0?'':`<button class="vh-secondary" data-vc-action="dm-copies" data-offset="${n}" ${attrs}>${n<offset?'Previous':'Next'}</button>`).join('');
 }
 function recipientForm(item,instance,person){
  const transfer=!!instance;
  panelIntent++;
  dialog(transfer?'Gift this copy':'Send a new free gift',transfer?'Ownership moves only after acceptance. The request expires after seven days.':'Your own collection stays unchanged.',`
   ${errors}<form class="vc-send-form" data-vc-form="${transfer?'transfer':'send'}" data-hints="1" data-instance="${esc(instance?.id||'')}" data-revision="${Number(instance?.ownership_revision)||0}" data-item="${esc(item.id)}" data-client="${crypto.randomUUID()}" data-owner="${esc(person?.id||'')}">
   <div class="vc-send-art">${art(item.id)}</div><b>${esc(item.name)}</b><small>${esc(editionLabel(item))}</small>
   ${transfer?`<p class="vc-fine">${esc(originLabel(instance.origin_kind))} · ${esc(new Date(instance.acquired_at||instance.created_at).toLocaleString())}<br>Copy ${esc(instance.id)}</p>`:''}
   <label class="vh-field">Recipient username<input name="username" required minlength="3" maxlength="24" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="username" value="${esc(person?.username||'')}" ${person?.id?'readonly':'autofocus'}></label>
   <button class="vh-primary" type="submit">Add presentation</button><button class="vh-secondary" type="button" data-home="close-dialog">Cancel</button></form>`);
 }
 function sendForm(id,person){rememberCollection();const item=fixed(id);if(item?.type==='gift'&&item.acquisitionPolicy!=='capsule-only')recipientForm(item,null,person);}
 function transferForm(id,person){const instance=instances.find(i=>i.id===id);if(!instance)return app.announce('Refresh Owned gifts to load this instance.');recipientForm(fixed(instance.catalog_id),instance,person);}
 function displayDraft(form){
  const values=new FormData(form),message=String(values.get('dedication')||''),phrase=String(values.get('phrase')||'');
  const draft={message,phrase,wrapping:values.get('wrapping')||'plain'};
  giftDrafts.set(noteKey(form.dataset.recipient,form.dataset.item),draft);
  for(const [name,text,max] of [['dedication',message,180],['phrase',phrase,24]]){
   const counter=form.querySelector('[data-vc-count="'+name+'"]'),preview=form.querySelector('[data-vc-preview="'+name+'"]');
   if(counter)counter.textContent=text.length+' / '+max;
   if(preview){preview.textContent=text;preview.hidden=!text;}
  }
  const phrasePreview=form.querySelector('[data-vc-preview="phrase"]');
  if(phrasePreview&&phrase.length>12&&!phrase.includes('\n'))phrasePreview.textContent=Array.from(phrase).slice(0,12).join('')+'\n'+Array.from(phrase).slice(12).join('');
  const label=form.querySelector('[data-vc-wrap-name]');
  if(label)label.textContent=wraps[draft.wrapping];
  return draft;
 }
 function reviewPresentation(form,edit=false){
  if(!form.reportValidity())return;
  const draft=displayDraft(form),privateText=draft.phrase||draft.message,available=form.dataset.verified!=='no'&&canWrite(form.dataset.recipient);
  if(!edit&&draft.phrase&&draft.phrase.includes('\n')&&(draft.phrase.split('\n').length>2||draft.phrase.split('\n').some(line=>line.length>12)))return errorNode(Error('Use up to two lines of 12 characters on the pager. Your phrase is kept.'));
  const warning=form.querySelector('[data-vc-note-warning]');
  if(warning)warning.hidden=!(privateText&&!available);
  if(!edit&&privateText&&!available&&!form.querySelector('[name=without]').checked)return errorNode(Error('Encrypted messaging is unavailable. Confirm sending without your private text, or return later.'));
  const review=form.querySelector('[data-vc-review]'),editor=form.querySelector('[data-vc-editor]');
  editor.hidden=!edit;review.hidden=edit;
  const omitted=!!privateText&&(!available||form.querySelector('[name=without]').checked);
  form.dataset.without=omitted?'1':'';
  form.querySelector('[data-vc-note-result]').textContent=omitted?'Sending the gift without private text. Your draft stays in this tab.':privateText?'Private text travels separately through encrypted messaging.':'';
  form.querySelector('[data-vc-private]').hidden=!edit&&omitted;
  const error=$('vc-error');if(error)error.textContent='';
  (edit?editor:review).querySelector('button')?.focus();
 }
 function recipientReview(form,person,result,transfer,verified){
  const d=form.dataset,id=d.item,item=fixed(id),draft=giftDrafts.get(noteKey(person.id,id))||{};
  const pager=item?.familyId==='still-awake-pager'||id.includes('still-awake-pager');
  panelIntent++;dialog(transfer?'Confirm gift transfer':'Review gift',transfer?'Gift this copy · Awaiting acceptance for up to seven days.':'Send a new free gift · Your collection stays unchanged.',`
   ${errors}<form class="vc-review-form" data-verified="${verified?'yes':'no'}" data-vc-form="confirm-send" data-mode="${transfer?'transfer':'grant'}" data-item="${esc(id)}" data-instance="${esc(d.instance||'')}" data-revision="${esc(d.revision??0)}" data-recipient="${esc(person.id)}" data-client="${esc(d.client)}">
   <div class="vc-recipient-review">${avatar(person)}<b dir="auto">${esc(person.displayName||person.username)}</b><span>@${esc(person.username)}</span><input name="username" value="${esc(person.username)}" type="hidden"></div>
   ${result.wished?'<p>On their wishlist</p>':''}${result.alreadyOwned?'<p>Already owned · Another copy can be collected.</p>':''}
   <div class="vc-receipt-card vc-private-review"><div class="vc-inspection-stage" id="vc-wrapped">${detailArt(id)}</div>
   <h3>${esc(item.name)}</h3><p>${esc(editionLabel(item))} · <span data-vc-wrap-name>${esc(wraps[draft.wrapping||'plain'])}</span></p>
   <div data-vc-private><p data-vc-preview="phrase" hidden></p><p data-vc-preview="dedication" hidden></p></div>
   <button class="vh-text-button" type="button" data-vc-action="wrap-preview" data-item="${esc(id)}">Preview wrapping</button>
   <p id="vc-preview-feedback" role="status"></p></div>
   <section data-vc-editor><label class="vh-field">Wrapping<select name="wrapping">${optionsHTML(wraps,draft.wrapping)}</select></label>
   <label class="vh-field">Private dedication (optional)<textarea maxlength="180" name="dedication" rows="3" autocomplete="off">${esc(draft.message||'')}</textarea><span data-vc-count="dedication">0 / 180</span></label>
   ${pager?`<label class="vh-field">Pager phrase · two lines of 12<textarea name="phrase" rows="2" maxlength="24" autocomplete="off">${esc(draft.phrase||'')}</textarea><span data-vc-count="phrase">0 / 24</span></label><small>03:33 is decorative.</small>`:''}
   <p class="vc-fine">${verified?'Only you and the recipient receive the encrypted text.':'Private notes are unavailable until an encrypted chat with this person is ready.'} Drafts stay in memory in this tab until sign out.</p>
   <label data-vc-note-warning hidden><input name="without" type="checkbox"> Send without the note or pager phrase</label>
   <button class="vh-primary" type="button" data-vc-action="review-presentation">Review gift</button></section>
   <section data-vc-review hidden>${transfer?`<p class="vc-instance-id">Copy ${esc(d.instance)} · This copy remains yours until accepted.</p>`:'<p>A new copy will be created on acceptance.</p>'}
   <p data-vc-note-result></p>
   <div class="vc-review-actions"><button class="vh-primary" type="submit">${transfer?'Confirm transfer request':'Confirm free gift'}</button><button type="button" class="vh-secondary" data-vc-action="edit-presentation">Edit presentation</button></div></section></form>`);
  const next=$('home-dialog')?.querySelector?.('[data-vc-form="confirm-send"]');
  if(next?.elements)displayDraft(next);
 }
 async function reviewSend(form){
  if(form.dataset.reviewBusy)return;
  const username=String(new FormData(form).get('username')||'').trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z][a-z0-9_]{2,23}$/.test(username))return errorNode(Error('Enter an exact Voidline username.'));
  const current=guard(),ticket=state().dialogGeneration,button=form.querySelector('[type="submit"]');
  form.dataset.reviewBusy='1';if(button)button.disabled=true;
  try{
   const path='/api/cosmetics/recipient?username='+encodeURIComponent(username)+(form.dataset.hints?'&modelId='+encodeURIComponent(form.dataset.item):'');
   const result=await app.request(path),person=result.recipient;
   if(!current()||ticket!==state().dialogGeneration||!form.isConnected)return;
   if(!person?.id||person.username!==username||form.dataset.owner&&form.dataset.owner!==person.id)throw Error('The recipient changed. Reopen the conversation before sending.');
   const verified=window.VoidGiftNotes?.check?await window.VoidGiftNotes.check(person):canWrite(person.id);
   if(current()&&ticket===state().dialogGeneration&&form.isConnected)recipientReview(form,person,result,form.dataset.vcForm==='transfer',verified);
  }catch(error){if(current()&&ticket===state().dialogGeneration)errorNode(error);}
  finally{delete form.dataset.reviewBusy;if(current()&&button?.isConnected)button.disabled=false;}
 }
 async function deliverNote(button){
  if(!pendingNote||button?.disabled)return;
  const note=pendingNote,current=guard(),ticket=state().dialogGeneration;
  if(button)button.disabled=true;
  const status=$('vc-note-status');
  if(status)status.textContent='Sending over encrypted messaging…';
  try{
   if(!canWrite(note.recipientId))throw Error();
   await window.VoidGiftNotes.send(note);
   if(!current()||pendingNote!==note)return;
   pendingNote=null;giftDrafts.delete(noteKey(note.recipientId,note.catalogId));
   if(ticket===state().dialogGeneration&&status)status.textContent='Private text sent in encrypted messaging.';
   if(button)button.hidden=true;
  }catch{
   if(current()&&ticket===state().dialogGeneration&&status){
    status.textContent='The gift is saved. Your private text is still unconfirmed. Reconnect encrypted messaging to retry.';
    if(button){button.hidden=false;button.disabled=false;}
   }
  }
 }
 function sentReceipt(record,request){
  const {transferring,item,body}=request;
  if(uncertainGift()?.body?.clientId===body.clientId)uncertainGift(null);
  const status=record.state||'pending',text=status==='pending'?(transferring?'Awaiting acceptance — this copy is still yours.':'Awaiting collection — your free gift request is saved.'):status==='opened'?'Accepted':status;
  dialog(transferring?'Transfer request sent':'Gift request sent',text,`<div class="vc-inspection">${art(item)}
   <p>${esc(fixed(item)?.name)} · ${esc(wraps[body.wrapping])}</p><p class="vc-fine">Receipt ${esc(record.id)} · @${esc(body.username)}</p>
   <p id="vc-note-status" role="status">${request.noteUnconfirmed?'Check encrypted messaging for your private note. No extra text was sent.':''}</p><button hidden class="vh-secondary" data-vc-action="retry-note" id="vc-note-retry">Retry encrypted delivery</button>
   <button class="vh-primary" data-vc-action="${transferring?'transfers':'inbox'}" data-box="sent">${transferring?'View sent transfers':'View sent gifts'}</button>
   <button class="vh-secondary" data-vc-action="tab" data-tab="gifts">Back to gifts</button></div>`);
  app.announce('Gift request sent.');
  const draft=giftDrafts.get(noteKey(body.recipientId,item));
  if(request.includeNote&&draft&&(draft.message||draft.phrase)&&!['cancelled','expired','declined'].includes(status)){
   pendingNote={clientId:body.clientId,requestId:record.id,catalogId:item,recipientId:body.recipientId,message:draft.message,phrase:draft.phrase};
   return deliverNote($('vc-note-retry'));
  }
 }
 async function submitGift(request,current,ticket){
  const response=await app.request('/api/cosmetics/'+(request.transferring?'transfers':'gifts'),request.body);
  if(!current()||ticket!==state().dialogGeneration)return;
  const record=response.transfer||response.gift;
  if(response.acknowledged!==true||!record?.id)throw Error('The gift was not acknowledged. Retry keeps the same request ID.');
  await sentReceipt(record,request);
  return response;
 }
 async function send(form){
  if(window.navigator?.onLine===false)return errorNode(Error('Reconnect to send a gift request.'));
  if(form.dataset.busy)return;
  const d=form.dataset,review=form.querySelector('[data-vc-review]');
  if(review?.hidden)return reviewPresentation(form);
  const current=guard(),ticket=state().dialogGeneration,button=form.querySelector('[type="submit"]'),data=new FormData(form);
  const transferring=d.mode==='transfer',body={...(transferring?{instanceId:d.instance,expectedOwnershipRevision:Number(d.revision)}:{catalogId:d.item}),
   username:String(data.get('username')||'').trim().replace(/^@/,''),clientId:d.client,wrapping:data.get('wrapping')||'plain',...(d.recipient?{recipientId:d.recipient}:{})};
  const draft=giftDrafts.get(noteKey(d.recipient,d.item)),includeNote=!d.without&&!!(draft?.message||draft?.phrase);
  if(includeNote&&!canWrite(d.recipient)){reviewPresentation(form,true);return errorNode(Error('The encrypted chat is unavailable. Review whether to send without private text.'));}
  const request={transferring,item:d.item,body,includeNote};
  const unresolved=uncertainGift();
  if(unresolved?.body?.clientId&&unresolved.body.clientId!==body.clientId){
   errorNode(Error('Review your previous unconfirmed request in Requests before sending another gift.'));
   return;
  }
  d.busy='1';if(button){button.disabled=true;button.textContent='Sending…';}
  uncertainGift(request);
  try{return await submitGift(request,current,ticket);}
  catch(error){
   if(current()&&ticket===state().dialogGeneration){
    if(error.status&&error.status<500)uncertainGift(null);
    errorNode(error);
    if(button){
     if(error.status&&error.status<500)button.textContent='Try again';
     else if(uncertainGift()){
      button.textContent='Check status';button.type='button';button.dataset.vcAction='check-status';
      const edit=form.querySelector('[data-vc-action="edit-presentation"]');if(edit)edit.disabled=true;
     }else button.textContent='Retry same request';
    }
   }
  }finally{delete d.busy;if(current()&&button?.isConnected)button.disabled=false;}
 }

 function pagination(data,action,offset){return data.total>30?`<div class="vc-pagination"><button class="vh-secondary" data-vc-action="${action}" data-offset="${Math.max(0,offset-30)}" ${offset?'':'disabled'}>Previous</button><span>${offset+1}–${Math.min(offset+30,data.total)} of ${data.total}</span><button class="vh-secondary" data-vc-action="${action}" data-offset="${offset+30}" ${data.page.hasMore?'':'disabled'}>Next</button></div>`:'';}


 function showcaseDialog(id){const instance=instances.find(i=>i.id===id);if(!instance)return app.announce('Refresh the owned collection first.');panelIntent++;dialog('Choose a showcase slot','Only your currently owned gift instances can be displayed. Sender identity stays hidden unless you choose to share it.',`${errors}<form data-vc-form="showcase" data-instance="${esc(id)}"><div class="vc-send-art">${art(instance.catalog_id)}</div><label class="vh-field">Profile slot<select name="slot">${[1,2,3].map(slot=>`<option value="${slot}">Slot ${slot}${showcase.find(s=>s.slot===slot)?' (replace current gift)':''}</option>`).join('')}</select></label><label class="vc-privacy"><input type="checkbox" name="showSender">Show the original gift sender publicly</label><button class="vh-primary" type="submit">Save showcase</button></form><button class="vh-text-button" data-vc-action="clear-showcase">Clear all showcase slots</button>`);}

 async function saveShowcase(form){const values=new FormData(form),slot=Number(values.get('slot')),id=form.dataset.instance,slots=showcase.filter(s=>s.slot!==slot&&s.instance_id!==id).map(s=>({slot:s.slot,instanceId:s.instance_id,showSender:!!s.show_sender,...(s.featured?{featured:true}:{})}));slots.push({slot,instanceId:id,showSender:values.get('showSender')==='on'});slots.sort((a,b)=>a.slot-b.slot);await mutate('/showcase',{slots},form.querySelector('[type="submit"]'),()=>{app.announce('Gift showcase saved.');return inventoryPanel();});}

 async function receivedGift(button,transfer=false){
  window.VoidlineCapsuleStage?.prime?.();
  if(window.navigator?.onLine===false)return errorNode(Error('Reconnect to accept this gift.'));
  const d=button.dataset,id=d.item,instanceId=transfer?d.instance:'gift:'+d.gift,current=guard(),ticket=state().dialogGeneration;
  return mutate('/'+(transfer?'transfers':'gifts')+'/'+encodeURIComponent(transfer?d.transfer:d.gift)+'/open',{},button,async data=>{
   if(transfer&&data.handled===true&&['declined','cancelled'].includes(data.state)&&data.transfer?.id)return transferReceipt(data.transfer.id);
   if(data.handled!==true||transfer&&data.state!=='accepted')throw Error('The server has not confirmed this owned gift. Refresh requests before retrying.');
   if(transfer&&data.transfer?.currentlyOwned===false)return transferReceipt(d.transfer);
   let row=data.instances?.find(instance=>instance.id===instanceId&&instance.catalog_id===id);
   if(!row&&owned.has(id)){
    const exact=await app.request('/api/cosmetics/instances/'+encodeURIComponent(instanceId));
    if(!current()||ticket!==state().dialogGeneration)return;
    if(exact.instance?.id===instanceId&&exact.instance.catalog_id===id)row=exact.instance;
   }
   if(!row)throw Error('The server has not confirmed this owned gift. Refresh requests before retrying.');
   rememberInstance(row);collectedReceipt={accountId,catalogId:id,instanceId,kind:transfer?'transfer':'grant',wrapping:d.wrapping||'plain',senderId:d.sender,requestId:d.transfer||d.gift};
   unwrap(id);
   const receipt=collectedReceipt,thanks=$('home-dialog')?.querySelector?.('[data-vc-form="thanks"]');
   if(thanks&&window.VoidGiftNotes?.check){
    thanks.hidden=true;
    window.VoidGiftNotes.check({id:d.sender,receipt:{requestId:receipt.requestId,recipientId:d.sender,catalogId:id,thankYou:true}})
     .then(ok=>{if(ok&&current()&&receipt===collectedReceipt&&thanks.isConnected)thanks.hidden=false;});
   }
   if(window.VoidlineCapsuleStage?.wrap&&!reducedMotion())void playReveal();
  });
 }

 function giftPreference(){
  if(!loaded)return 'Gift preferences will appear after the collection loads.';
  return `<form class="vc-gift-settings" data-vc-form="preferences">
   <h3>Gift privacy</h3><label class="vh-field">Allow requests from<select name="receivingScope">${optionsHTML({friends:'Friends',shared:'Shared communities and friends',anyone:'Anyone',nobody:'Nobody'},receivingScope)}</select></label>
   <label class="vh-field">Who can see my wishlist<select name="wishlistVisibility">${optionsHTML({private:'Only me',friends:'Friends',shared:'Shared communities and friends'},wishlistVisibility)}</select></label>
   <p class="vc-fine">Shared communities includes people in at least one of your servers. Blocks always apply. Sharing a wishlist never opens your inventory or permits a request.</p>
   <button type="submit" class="vh-secondary">Save preferences</button><span role="status"></span></form>`;
 }
 async function savePreferences(form){
  const values=new FormData(form);
  return mutate('/gift-preferences',{receivingScope:values.get('receivingScope'),wishlistVisibility:values.get('wishlistVisibility')},form.querySelector('button'),()=>{
   setHubRegion('vc-request-pref',giftPreference());app.announce('Gift preferences saved.');
  });
 }
 async function wishlist(button){
  const d=button.dataset,action=d.change||'add',key=d.key||(d.family?'family:'+d.family:d.item?'model:'+d.item:'');
  const current=guard(),ticket=state().dialogGeneration;
  if(button.disabled)return;button.disabled=true;
  try{
   if(!loaded)await refresh();
   if(!current()||ticket!==state().dialogGeneration)return;
   const board=await app.request('/api/cosmetics/wishlist'+(d.owner?'/'+encodeURIComponent(d.owner):''),key?{action,key,index:Number(d.index)}:undefined);
   if(!current()||ticket!==state().dialogGeneration)return;
   const rows=board.entries.map((entry,index)=>{
    const {id,kind}=entry,model=kind==='model'?fixed(id):items.find(i=>(i.familyId||i.collectionFamilyId)===id);
    const title=kind==='model'?model?.name:model?.familyName||model?.series;
    const change=(operation,label,disabled=false)=>`<button class="vh-text-button" data-vc-action="wishlist" data-key="${esc(entry.key)}" data-index="${index}" data-change="${operation}" ${disabled?'disabled':''}>${label}</button>`;
    return `<article class="vc-gift-row"><span class="vc-gift-art">${model?art(model.id):''}</span><section><h3>${index+1}. ${esc(title||id)}</h3>
     <small>${kind==='family'?'Entire family':'Exact model'}${entry.fulfilled?' · Fulfilled · Kept for another copy':''}</small>
     ${!entry.available?'<p>Unavailable. Your original choice is kept.</p>':''}
     <div class="vc-gift-actions">${model?`<button class="vh-secondary" data-vc-action="inspect" data-item="${esc(model.id)}">Inspect</button>`:''}
     ${!board.own&&entry.available&&model?.acquisitionPolicy==='legacy-free'&&kind==='model'?`<button class="vh-secondary" data-vc-action="send-form" data-item="${esc(id)}" data-owner="${esc(d.owner)}" data-username="${esc(board.username)}">Send a new free gift</button>`:''}
     ${board.own?change('up','Move up',index===0)+change('down','Move down',index===board.entries.length-1)+change('remove','Remove'):''}</div></section></article>`;
   }).join('');
   dialog(board.own?'My wishlist':'@'+board.username+' · Wishlist',board.own?'You can keep a fulfilled wish for another copy. Change visibility in Requests.':'Wishlist visibility and receiving permission are separate.',`
    ${errors}${rows||'<p>No wishes yet.</p>'}<button class="vh-secondary" data-vc-action="section" data-section="browse">Discover gifts</button>
    ${board.own?'<button class="vh-text-button" data-vc-action="inbox">Gift privacy</button>':''}`);
   if(key)app.announce(action==='add'?'Saved to wishlist.':'Wishlist updated.');
  }finally{if(current()&&button.isConnected)button.disabled=false;}
 }
 function requestCard(row,transfer,box){
  const mine=row.sender_id===accountId||box==='sent',waiting=row.state==='pending';
  const status=waiting?(mine&&transfer?'Awaiting acceptance — this copy is still yours.':transfer?'Awaiting acceptance':'Waiting to be collected'):({accepted:'Accepted',opened:'Accepted',declined:'Declined',cancelled:'Cancelled',expired:'Expired'})[row.state]||row.state;
  const attrs=`data-${transfer?'transfer':'gift'}="${esc(row.id)}" data-item="${esc(row.catalog_id)}" data-instance="${esc(row.instance_id||'')}" data-wrapping="${esc(row.wrapping||'plain')}" data-sender="${esc(row.sender_id)}"`;
  return `<article class="vc-gift-row"><button class="vc-gift-art" aria-label="Preview wrapping" data-vc-action="request-preview" ${attrs}>${art(row.catalog_id)}</button><section>
   <h3>${esc(fixed(row.catalog_id)?.name||row.model?.name||'Gift')}</h3>
   <small>${esc(editionLabel(fixed(row.catalog_id)||row.model))} · ${transfer?'Owned copy':'New free gift'} · ${esc(wraps[row.wrapping]||'Plain')}</small>
   <p>${mine?'To':'From'} @${esc((mine?row.recipient_username:row.sender_username)||'unavailable')}</p>
   <small>${esc(new Date(row.created_at).toLocaleDateString())} · ${esc(status)}</small>
   ${transfer?`<small class="vc-instance-id">Copy ${esc(row.instance_id)}</small><button class="vh-text-button" data-vc-action="transfer-receipt" data-transfer="${esc(row.id)}">View ${waiting?'request':'receipt'}</button>`:`<small class="vc-instance-id">Receipt ${esc(row.id)}</small>`}
   ${transfer&&waiting&&row.expires_at?`<p class="vc-fine">Expires ${esc(new Date(row.expires_at).toLocaleString())}</p>`:''}
   <div class="vc-gift-actions"><button class="vh-secondary" data-vc-action="request-preview" ${attrs}>Preview</button>
   ${waiting?mine?`<button class="vh-secondary" data-vc-action="${transfer?'transfer-cancel':'cancel-free'}" ${attrs}>Cancel request</button>`:`<button class="vh-primary" data-vc-action="${transfer?'transfer-open':'open'}" ${attrs}>${transfer?'Accept this copy':'Collect free gift'}</button>
     <button class="vh-secondary" data-vc-action="${transfer?'transfer-decline':'decline'}" ${attrs}>Decline</button>`:''}</div></section></article>`;
 }
 async function requestList(transfer,box,offset){
  identity();rememberCollection();hubSection='requests';activePanel=transfer?'transfers':'gifts';
  if(transfer){transferBox=box;transferOffset=offset;}else{giftBox=box;page=offset;}
  const intent=++panelIntent,action=transfer?'transfers':'inbox',listId=transfer?'vc-transfer-list':'vc-gift-list',waiting=uncertainGift();
  const ticket=presentHub(transfer?'Owned-copy transfers':'Gift requests',transfer?'Acceptance moves a specific copy. New offers expire in seven days.':'Collect a new free copy or decline. Preview never accepts a request.',`
   <div class="vc-tabs">${[['inbox','Received'],['sent','Sent'],['completed','Completed']].map(([id,name])=>`<button class="${box===id?'active':''}" aria-pressed="${box===id}" data-vc-action="${action}" data-box="${id}">${name}</button>`).join('')}
    <button data-vc-action="${transfer?'inbox':'transfers'}">${transfer?'New gift grants':'Transfers'}</button>
    <button data-vc-action="wishlist">My wishlist</button></div>
   ${waiting?`<p class="vc-note">Unconfirmed request · ${esc(fixed(waiting.item)?.name||'Gift')} to @${esc(waiting.body?.username)} <button class="vh-secondary" data-vc-action="check-status">Check status</button></p>`:''}
   ${errors}${hubRegion(listId,'Loading requests…')}${hubRegion('vc-request-pref',giftPreference())}`);
  const current=guard(),valid=()=>current()&&ticket===state().dialogGeneration&&intent===panelIntent;
  try{
   const ready=loaded?null:refresh(),response=await app.request('/api/cosmetics/'+(transfer?'transfers':'gifts')+'?box='+box+'&offset='+offset);
   if(!valid())return;
   const rows=transfer?response.transfers:response.gifts;
   const paint=()=>{if(valid())setHubRegion(listId,(rows.map(row=>requestCard(row,transfer,box)).join('')||'<p class="vc-empty">No requests in this view.</p>')+pagination(response,transfer?'transfers-page':'page',offset));};
   paint();
   if(ready)void ready.then(()=>{if(valid()){paint();setHubRegion('vc-request-pref',giftPreference());}});
  }catch(error){
   if(valid()){setHubRegion(listId,`<button class="vh-secondary" data-vc-action="${transfer?'transfers-page':'page'}" data-offset="${offset}">Retry gift requests</button>`);errorNode(error);}
  }
 }
 function inbox(box='inbox',offset=0){return requestList(false,box,offset);}
 function showTransferInbox(box='inbox',offset=0){return requestList(true,box,offset);}
 async function checkRequest(button){
  const waiting=uncertainGift();if(!waiting)return inbox();
  const current=guard(),ticket=state().dialogGeneration;
  button.disabled=true;
  try{
   const response=await app.request('/api/cosmetics/request-status',{clientId:waiting.body.clientId,transfer:waiting.transferring});
   if(!current()||ticket!==state().dialogGeneration)return;
   if(response.record)return sentReceipt(response.record,{...waiting,noteUnconfirmed:waiting.includeNote,includeNote:false});
   dialog('No request found','Check the details before retrying the same request.',`
    ${errors}<p>${esc(fixed(waiting.item)?.name)} · @${esc(waiting.body.username)} · ${esc(wraps[waiting.body.wrapping])}</p>
    ${waiting.includeNote?'<p>Your previous private text is excluded from this retry.</p>':''}
    <button class="vh-secondary" data-vc-action="retry-saved">Retry gift request</button><button class="vh-text-button" data-vc-action="dismiss-saved">Dismiss</button>`);
  }finally{if(button.isConnected)button.disabled=false;}
 }
 function wrappedPreview(d){
  dialog('Gift preview','Preview only. Ownership remains unchanged.',`<div class="vc-inspection-stage" id="vc-wrapped">${detailArt(d.item)}</div>
   <p>${esc(fixed(d.item)?.name)} · ${esc(wraps[d.wrapping])}</p><p id="vc-preview-feedback" role="status"></p>
   <button class="vh-secondary" data-vc-action="wrap-preview" data-item="${esc(d.item)}" data-wrapping="${esc(d.wrapping)}">Replay</button>
   <button class="vh-text-button" data-home="close-dialog">Close preview</button>`);
  return playArtwork($('vc-wrapped'),d.item,{wrapping:d.wrapping});
 }

 async function badgeDirectory(){identity();rememberCollection();hubSection='earned';activePanel='earned';const intent=++panelIntent;const ticket=presentHub('Earned badges','Each award lists its requirement and issuer.',`<button type="button" class="vh-secondary" data-vc-action="tab" data-tab="badges">Browse name decorations</button> ${(window.VoidProfilesPanel?.edit||app.loadFeature)?'<button type="button" class="vh-secondary" data-vc-action="badge-display">Edit displayed badges</button>':''}${errors}${hubRegion('vc-earned-list','Loading badge directory…')}`);const current=guard();try{const result=await app.request('/api/cosmetics/badges');if(!current()||ticket!==state().dialogGeneration||intent!==panelIntent)return;badgeDefinitions=result.definitions||[];badgeAwards=result.awards||[];const node=$('vc-earned-list');if(node)setHubRegion('vc-earned-list',badgeDefinitions.map(def=>{const award=badgeAwards.find(a=>a.badge_id===def.id);return `<article class="vc-earned"><button class="vc-earned-icon" data-vc-action="earned-inspect" data-item="${esc(def.id)}" aria-label="Inspect earned badge ${esc(def.name)}">${earnedArt(def.id,true)}</button><section><h3>${esc(def.name)}</h3><p>${esc(def.description)}</p><p class="vc-fine">${esc(def.requirement)}</p>${award?`<small>${award.valid?'Earned':'Revoked or retired'} · ${esc(new Date(award.issued_at).toLocaleDateString())} · ${esc(award.issuer)}</small>`:'<small>Not earned</small>'}</section></article>`;}).join(''));}catch(error){if(current()&&ticket===state().dialogGeneration&&intent===panelIntent)errorNode(error);}}


 function inventoryPanel(offset=0,filter=instanceFilter){identity();rememberCollection();hubSection='collected';activePanel='instances';instancesOffset=offset;instanceFilter=filter;const intent=++panelIntent,ticket=state().dialogGeneration,current=guard();return(async()=>{await refresh();if(!current()||intent!==panelIntent||ticket!==state().dialogGeneration)return;const result=await app.request('/api/cosmetics/instances?offset='+offset+(filter?'&catalogId='+encodeURIComponent(filter):''));if(!current()||intent!==panelIntent||ticket!==state().dialogGeneration)return;instances=[...new Map([...instances,...result.instances].map(i=>[i.id,i])).values()];presentHub('Owned gift instances','Each item below is a real owned instance. Transferring it moves that instance; sending a free new gift creates a separate grant.',`${tabs('instances')}${errors}<label class="vh-field">Gift design<select data-vc-instance-filter><option value="">All gift designs</option>${items.filter(i=>i.type==='gift').map(i=>`<option value="${i.id}" ${filter===i.id?'selected':''}>${esc(i.name)}</option>`).join('')}</select></label><div class="vc-instance-list">${result.instances.map(instance=>`<article class="vc-instance"><div>${art(instance.catalog_id)}</div><section><h3>${esc(fixed(instance.catalog_id)?.name||'Gift')}</h3><p>${esc(editionLabel(fixed(instance.catalog_id)))} · ${esc(originLabel(instance.origin_kind))} · ${esc(new Date(instance.created_at).toLocaleDateString())}</p><small class="vc-instance-reference" title="${esc(instance.id)}">Instance ${esc(instance.id.length>22?'…'+instance.id.slice(-10):instance.id)}</small><div class="vc-instance-actions"><button class="vh-secondary" data-vc-action="showcase" data-instance="${esc(instance.id)}">Show on profile</button><button class="vh-secondary" data-vc-action="inspect-instance" data-instance="${esc(instance.id)}" data-item="${esc(instance.catalog_id)}">Inspect instance</button>${window.VoidGiftCollections?`<button class="vh-secondary" data-vc-action="group-instance" data-instance="${esc(instance.id)}">Add to named collection</button>`:''}${instance.pending_transfer_id?'<span>Transfer pending</span>':`<button class="vh-secondary" data-vc-action="transfer-form" data-instance="${esc(instance.id)}">Transfer this instance</button>`}</div></section></article>`).join('')||'<p class="vc-empty">No owned gift instances yet. Claim a free design or collect an accepted gift.</p>'}</div>${pagination(result,'instances-page',offset)}<button class="vh-text-button" data-vc-action="transfers">View transfers</button>`);})();}

 function tabs(tab){return tab==='instances'?'<nav class="vc-subnav" aria-label="Collected item views"><button data-vc-action="section" data-section="collected">All collected designs</button><button data-vc-action="instances" aria-current="page">Gift instances</button></nav>':'';}

 function inspectEarned(id,options={}){
  const def=badgeDefinitions.find(row=>row.id===id);if(!def)return false;
  const award=Object.prototype.hasOwnProperty.call(options,'award')?options.award:badgeAwards.find(row=>row.badge_id===id),ownProfile=!options.profileId||options.profileId===accountId;
  returnToProfile=typeof options.returnTo==='function'?options.returnTo:null;
  const status=award?award.valid?'Earned and valid':'Revoked or retired':ownProfile?'Not earned':options.restricted?'Award details are private on this profile':'No current displayed award on this profile';
  const source=award?.issuer||(!award?'The authoritative issuer is recorded when this badge is awarded.':'VOIDLINE server rule');
  panelIntent++;dialog(def.name,'Earned achievement · Not transferable',`${errors}<div class="vc-inspection vc-earned-detail"><div class="vc-stage-column"><div class="vc-earned-inspection" id="vc-earned-scene">${window.VoidCollectibleArt?.detail?.(id)||earnedArt(id)}</div><button class="vc-preview-button vc-motion" data-vc-action="preview" data-item="${esc(id)}" data-stage="vc-earned-scene" aria-describedby="vc-preview-feedback">Preview animation</button><p id="vc-preview-feedback" class="vc-stage-caption" role="status">Loading detail…</p></div><section><span class="vc-detail-series">Earned achievement</span><h3>${esc(def.name)}</h3><p class="vc-item-meaning">${esc(def.description)}</p><details class="vc-obtain"><summary>How to obtain</summary><p>${esc(def.requirement)}</p></details><dl class="vc-provenance"><div><dt>Requirement</dt><dd>${esc(def.requirement)}</dd></div><div><dt>Status</dt><dd>${esc(status)}</dd></div><div><dt>Issuer</dt><dd>${esc(source)}</dd></div>${award?`<div><dt>Awarded</dt><dd>${esc(new Date(award.issued_at).toLocaleString())}</dd></div>${award.revoked_at?`<div><dt>Revoked</dt><dd>${esc(new Date(award.revoked_at).toLocaleString())}</dd></div>`:''}`:''}</dl><p class="vc-fine">This achievement records its server-verified requirement. It does not identify staff or grant administrative permissions.</p><button class="vh-secondary" data-vc-action="${returnToProfile?'return':'badges'}" data-item="${esc(id)}">${returnToProfile?esc(options.returnLabel||'Back to profile'):'Back to earned badges'}</button></section></div>`);
  void prepareInspection($('vc-earned-scene'),id);return true;
 }
 async function openBadge(id,options={}){
  const current=guard(),ticket=state().dialogGeneration,intent=++panelIntent,profileId=options.profileId||accountId;
  try{
   const [directory,target]=await Promise.all([app.request('/api/cosmetics/badges'),profileId===accountId?Promise.resolve(null):app.request('/api/profiles/'+encodeURIComponent(profileId))]);
   if(!current()||ticket!==state().dialogGeneration||intent!==panelIntent)return false;
   badgeDefinitions=directory.definitions||[];badgeAwards=directory.awards||[];
   if(!badgeDefinitions.some(row=>row.id===id)){app.announce('This earned badge is unavailable.');return false;}
   const profile=target?.profile,award=(profileId===accountId?badgeAwards:profile?.earnedBadges||[]).find(row=>row.badge_id===id)||null;
   return inspectEarned(id,{...options,profileId,award,restricted:profile?.detailsVisible===false});
  }catch(reason){if(current()&&ticket===state().dialogGeneration&&intent===panelIntent)app.announce(reason.message||'This earned badge could not load. Your profile draft is unchanged.');return false;}
 }

 function reducedMotion(){return document.documentElement?.classList?.contains('vh-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
 function endReveal(){if(previewHost)window.VoidlineCapsuleStage?.stop?.();stopCompare();inspectPlayer=null;previewSerial++;if(stopReveal){const stop=stopReveal;stopReveal=null;stop();}if(previewHost){window.VoidCollectibleArt?.stop?.(previewHost);previewHost=null;}}
 async function playArtwork(node,id,{quiet=false,receipt=false,wrapping='',tap=false}={}){
  endReveal();if(!node||!node.isConnected||!fixed(id)&&!badgeDefinitions.some(def=>def.id===id))return;if(reducedMotion()){if(!quiet)app.announce('Animation is off because reduced motion is enabled. The complete resting pose is shown.');return;}
  if(receipt&&(!collectedReceipt||collectedReceipt.accountId!==accountId||collectedReceipt.catalogId!==id||!owned.has(id)))return;
  window.VoidlineCapsuleStage?.prime?.();
  previewHost=node;const serial=previewSerial,current=guard(),ticket=state().dialogGeneration;
  const feedback=!quiet&&$('vc-preview-feedback');
  const describe=message=>{if(quiet)return;if(feedback?.isConnected)feedback.textContent=message;else app.announce(message);};
  if(window.VoidCollectibleArt?.preview){
   if(feedback)feedback.textContent='Preparing animation…';
   try{
    const stage=window.VoidlineCapsuleStage;
    const result=await (wrapping&&stage?.wrap?stage.wrap(node,id,wrapping):tap&&stage?.tap?stage.tap(node,id):window.VoidCollectibleArt.preview(node,id,{detail:true}));if(serial!==previewSerial||!current()||ticket!==state().dialogGeneration||!node.isConnected){result?.stop?.();return;}if(result?.played){inspectPlayer=result;const toggle=$('vc-toggle-preview');if(toggle){toggle.hidden=false;toggle.textContent='Pause';}stopReveal=()=>result.stop?.();describe('Artwork preview playing. Your collection is unchanged.');result.finished?.then(outcome=>{if(serial===previewSerial&&current()&&ticket===state().dialogGeneration){stopReveal=null;inspectPlayer=null;const toggle=$('vc-toggle-preview');if(toggle)toggle.hidden=true;if(feedback?.isConnected)feedback.textContent=outcome==='complete'?'Preview complete.':'Resting artwork';}});}else if(!quiet&&result?.reason!=='cancelled'){const copy={'reduced-motion':'Reduced motion is on. The still artwork is shown.','asset-unavailable':'The artwork could not load. Select Preview to retry.','validation-rejected':'The artwork failed its validation check. The poster is still available.'};describe(copy[result?.reason]||'This animation is unavailable here. The still artwork remains available.');}}
   catch(_){if(current()&&ticket===state().dialogGeneration&&!quiet)app.announce('This animation could not load. The still artwork remains available.');}return;
  }
  describe('This animation is unavailable here. The still artwork remains available.');
 }
 function playReveal(){if(!collectedReceipt||collectedReceipt.accountId!==accountId)return;return playArtwork($('vc-reveal'),collectedReceipt.catalogId,{receipt:true,wrapping:collectedReceipt.wrapping||'plain'});}
 function unwrap(id){const item=fixed(id);if(!collectedReceipt||collectedReceipt.accountId!==accountId||collectedReceipt.catalogId!==id||!owned.has(id))throw Error('Refresh your owned collection to confirm this gift.');dialog('Collected',item?.name||'Gift',`<div class="vc-receipt-card"><div id="vc-reveal" class="vc-inspection-stage">${detailArt(id)}</div><p>${esc(editionLabel(item))} · This copy is now in your collection.</p><p class="vc-fine vc-receipt">${collectedReceipt.kind==='transfer'?'Accepted transfer':'Accepted free gift'} · Instance ${esc(collectedReceipt.instanceId)}</p><button class="vc-preview-button vc-motion" data-vc-action="unwrap-animation" data-item="${esc(id)}">Replay opening effect</button><button class="vh-secondary" data-vc-action="toggle-play" id="vc-toggle-preview" hidden>Pause</button><button class="vh-primary" data-vc-action="inspect-instance" data-item="${esc(id)}" data-instance="${esc(collectedReceipt.instanceId)}">View this copy</button><button class="vh-secondary" data-vc-action="showcase" data-instance="${esc(collectedReceipt.instanceId)}">Display on profile</button>
   <button class="vh-text-button" data-vc-action="skip-wrap">Skip</button><p id="vc-preview-feedback" role="status"></p>
   ${collectedReceipt.senderId&&canWrite(collectedReceipt.senderId)?`<form class="vc-send-form" data-vc-form="thanks" data-client="${crypto.randomUUID()}">
    <label class="vh-field">Encrypted reply<textarea maxlength="180" required name="message">Thank you for the gift!</textarea></label>
    <button type="submit" class="vh-secondary">Send thank-you</button><span role="status"></span></form>`:''}
   <button class="vh-secondary" data-vc-action="inbox">Back to requests</button></div>`);}
 function rememberInstance(row){instances=[...instances.filter(i=>i.id!==row.id),row];}
 async function reviewOwnedTransfer(id,person){
  const valid=guard(),ticket=state().dialogGeneration;
  if(window.navigator?.onLine===false)return errorNode(Error('Reconnect to review this copy.'));
  // Earn can open a receipt before this account has visited the catalog.
  const [result]=await Promise.all([app.request('/api/cosmetics/instances/'+encodeURIComponent(id)),items.length?null:refresh()]);
  if(!valid()||ticket!==state().dialogGeneration)return;
  if(result?.instance?.id!==id)throw Error('This copy is unavailable.');
  if(result.instance.pending_transfer_id)throw Error('This copy already has a pending transfer.');
  if(!fixed(result.instance.catalog_id))throw Error('The gift details could not load. Reopen your collection and try again.');
  rememberInstance(result.instance);return transferForm(id,person);
 }
 async function transferReceipt(id){
  const valid=guard(),ticket=state().dialogGeneration;
  const {transfer:t}=await app.request('/api/cosmetics/transfers/'+encodeURIComponent(id));
  if(!valid()||ticket!==state().dialogGeneration||!t)return;
  const m=t.model||fixed(t.catalog_id)||{},mine=t.currentlyOwned,accepted=t.state==='accepted';
  let controls='';
  if(t.state==='pending'&&t.recipient_id===accountId)controls=`<div class="cl-actions"><button class="vh-primary" data-vc-action="transfer-open" data-transfer="${esc(t.id)}" data-item="${esc(t.catalog_id)}" data-instance="${esc(t.instance_id)}" data-wrapping="${esc(t.wrapping||'plain')}" data-sender="${esc(t.sender_id)}">Accept this copy</button><button class="vh-secondary" data-vc-action="transfer-decline" data-transfer="${esc(t.id)}">Decline</button></div>`;
  if(t.state==='pending'&&t.sender_id===accountId)controls=`<button class="vh-secondary" data-vc-action="transfer-cancel" data-transfer="${esc(t.id)}">Cancel request</button>`;

  dialog(accepted?'Accepted gift receipt':'Gift transfer',m.name||t.catalog_id,`<div class="cl-receipt"><div class="vc-inspection-stage cl-receipt-stage">${window.VoidCollectibleArt?.backdrop?.(t.catalog_id)||''}<div class="cl-detail-object" id="vc-receipt-art">${detailArt(t.catalog_id,m.name)}</div></div><h3>${esc(m.name||t.catalog_id)}</h3><p> ${esc([m.familyName,editionLabel(fixed(t.catalog_id)||m),m.tier].filter(Boolean).join(' · '))}</p><dl class="cl-metadata"><div><dt>Status</dt><dd>${esc(t.state)}</dd></div><div><dt>Copy</dt><dd>${esc(t.instance_id)}</dd></div><div><dt>Sender</dt><dd>@${esc(t.sender_username||'unavailable')}</dd></div><div><dt>Recipient</dt><dd>@${esc(t.recipient_username||'unavailable')}</dd></div></dl>${controls}${accepted?`<button class="vh-secondary" data-vc-action="preview" data-item="${esc(t.catalog_id)}" data-stage="vc-receipt-art">Replay gift</button><button class="vh-secondary" data-vc-action="toggle-play" id="vc-toggle-preview" hidden>Pause</button>${mine?`<button class="vh-primary" data-vc-action="inspect-instance" data-instance="${esc(t.instance_id)}" data-item="${esc(t.catalog_id)}">View owned copy</button>`:''}`:''}${t.modelSnapshotAvailable===false?'<p class="vc-fine">Current catalog artwork. The original transfer recorded the design without an art revision.</p>':''}<p id="vc-preview-feedback" role="status"></p></div>`);
 }
 function collector(){
  if(!collectorUI)collectorUI=window.VoidCollector.create({
   app,esc,items:()=>items,summary:()=>summary,model:fixed,visibility:()=>fullInventoryVisibility,
   familyName:id=>items.find(i=>i.familyId===id)?.familyName||id||'Legacy',
   art:(id,large,label)=>large?detailArt(id,label):art(id,false,label),dialog,
   activate(surface){activePanel='collector';hubSection=surface==='copies'?'collected':'collector';panelIntent++;},
   active:()=>activePanel==='collector'&&(!pageMode||state().view==='collection'),
   page:markup=>presentHub(hubSection==='collected'?'My gifts':'Earn',hubSection==='collected'?'Choose a copy to display, organize or send.':'Track participation and open earned capsules.',markup,'collector'),
   edition:editionLabel, originLabel,
   refresh:async force=>{if(force)loaded=false;await refresh();if(!loaded)throw Error('Your collection could not be loaded.');},
   invalidate(){loaded=false;},
   inspect:(id,copy,back)=>openItem(id,{instanceId:copy,returnTo:back,returnLabel:hubSection==='collected'?'Back to my gifts':'Back to Earn'}),
   display:id=>window.VoidProfilesPanel?.edit?window.VoidProfilesPanel.edit({section:'showcase',instanceId:id}):showcaseDialog(id),
   gift:reviewOwnedTransfer
  });
  return collectorUI;
 }
 async function editBadgeDisplay(){
  const valid=guard(),ticket=state().dialogGeneration,intent=++panelIntent;
  if(!window.VoidProfilesPanel?.edit&&app.loadFeature)await app.loadFeature('workspace');
  if(!valid()||ticket!==state().dialogGeneration||intent!==panelIntent)return;
  if(!window.VoidProfilesPanel?.edit)throw Error('The profile editor could not load. Try again.');
  return window.VoidProfilesPanel.edit({section:'decorations'});
 }
 function openSection(section){if(section==='collector')return window.VoidCollector?collector().open({surface:'earn'}):badgeDirectory();
  if(section==='collected'&&window.VoidCollector)return collector().open({surface:'copies'});
  if(section==='requests')return inbox('inbox');if(section==='earned')return badgeDirectory();badgeFilter='all';seriesFilter='all';searchQuery='';return collection(section==='collected'?'collected':'browse','all');}
 function action(button){
  const d=button.dataset,inspection=!!$('home-dialog')?.open&&!!$('vc-inspection-scene'),profileReturn=inspection?returnToProfile:null;
  const person=d.owner&&d.username?{id:d.owner,username:d.username}:null;
  if(d.vcAction==='dm-copies')return chooseCopy(person,Number(d.offset)||0);
  if(d.vcAction==='send-form')return sendForm(d.item,person);
  if(d.vcAction==='transfer-form')return reviewOwnedTransfer(d.instance,person);
  if(d.vcAction==='wishlist'||d.vcAction==='wish-model'||d.vcAction==='wish-family')return wishlist(button);
  if(d.vcAction==='review-presentation'||d.vcAction==='edit-presentation')return reviewPresentation(button.form,d.vcAction==='edit-presentation');
  if(d.vcAction==='wrap-preview')return playArtwork($('vc-wrapped'),d.item,{wrapping:d.wrapping||button.form.elements.wrapping.value});
  if(d.vcAction==='tap')return playArtwork($('vc-inspection-scene'),d.item,{tap:true});
  if(d.vcAction==='skip-wrap')return endReveal();
  if(d.vcAction==='cancel-free')return mutate('/gifts/'+encodeURIComponent(d.gift)+'/cancel',{},button,()=>inbox('sent',page));
  if(d.vcAction==='request-preview')return wrappedPreview(d);
  if(d.vcAction==='retry-note')return deliverNote(button);
  if(d.vcAction==='check-status')return checkRequest(button);
  if(d.vcAction==='dismiss-saved'){uncertainGift(null);return inbox();}
  if(d.vcAction==='retry-saved'){
   const saved=uncertainGift();if(!saved)return inbox();
   button.disabled=true;
   return submitGift({...saved,includeNote:false},guard(),state().dialogGeneration).finally(()=>{if(button.isConnected)button.disabled=false;});
  }
  if(d.vcAction==='badge-display')return editBadgeDisplay();
  if(d.vcAction==='owned-decorations'){kindFilter='badge';seriesFilter='all';searchQuery='';return collection('collected','owned','',true);}
  if(d.vcAction==='filters'){
   button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
   return;
  }
  if(d.vcAction==='compare-play'||d.vcAction==='compare-play-all')return playComparison(button);
  if(d.vcAction==='compare-chosen'){
   stopCompare();comparison.only=!comparison.only;applyComparison();
   button.closest('.vc-family-comparison').querySelector('[data-vc-compare-status]').textContent=comparison.only?(button.closest('.vc-family-comparison').querySelector('.vc-compare-grid').tabIndex===0?'Swipe or use arrow keys to compare.':'Play individually or together.'):'Choose two or three designs.';
   return;
  }
  if(d.vcAction==='reset-filters'||d.vcAction==='discover-free'||d.vcAction==='gift-theme'){
   discovery=defaultDiscovery();searchQuery='';seriesFilter='all';badgeFilter='all';
   if(d.vcAction==='discover-free')discovery.edition='legacy-free';
   if(d.vcAction==='gift-theme')discovery.theme=d.theme;
   return collection(discovery.theme||discovery.edition?'gifts':'browse','all');
  }
  if(d.vcAction==='compare-family')return compareFamily(d.family);
  if(d.vcAction==='compare-inspect'){
   if(!giftFamilies().get(d.family)?.some(item=>item.id===d.item))return;
   return inspect(d.item,{returnTo:()=>compareFamily(d.family),returnLabel:'Back to family comparison'});
  }
  if(d.vcAction==='discover-family'){
   discovery.tier='';discovery.edition='';discovery.ownership='';for(const f of document.querySelectorAll?.('[data-vc-extra]')||[])f.value='';
   seriesFilter=d.family;searchQuery='';refreshTierOptions();
   const picker=button.closest('.vc-family-picker'),grid=$('vc-design-grid');
   const panel=grid?.parentElement;
   if(!picker||!panel||!panel.contains(picker))return collection('gifts','all');
   kindFilter='gift';badgeFilter='all';view='gifts';
   panel.querySelector('[data-vc-search]').value='';
   panel.querySelector('[data-vc-kind]').value=kindFilter;
   panel.querySelector('[data-vc-series]').value=seriesFilter;
   panel.querySelector('.vc-category-filters')?.remove();
   panel.querySelector('.vc-series-copy')?.remove();
   paintBrowse();
   for(const choice of picker.querySelectorAll('[data-vc-action="discover-family"]'))choice.setAttribute('aria-pressed',String(choice.dataset.family===seriesFilter));
   picker.open=false;picker.querySelector('summary').focus({preventScroll:true});
   return;
  }
  if(d.vcAction==='browse-series')return browseRelatedSeries(d.item);
  const actions={section:()=>openSection(d.section),'toggle-play':()=>{if(!inspectPlayer)return;const paused=button.textContent==='Resume';if(paused)inspectPlayer.resume?.();else inspectPlayer.pause?.();button.textContent=paused?'Pause':'Resume';},preview:()=>playArtwork($(d.stage||'vc-inspection-scene'),d.item),'earned-inspect':()=>inspectEarned(d.item),filter:()=>collection('badges',d.filter),'reset-filters':()=>{badgeFilter='all';seriesFilter='all';searchQuery='';return collection(hubSection==='collected'?'collected':'browse','all');},'unwrap-animation':()=>playReveal(),return:()=>backToCollection(d.item),instances:()=>inventoryPanel(0,d.filter||instanceFilter),'organize-gifts':()=>window.VoidGiftCollections?.open?.(),'group-instance':()=>window.VoidGiftCollections?.openInstance?.(d.instance),'instances-page':()=>inventoryPanel(Number(d.offset)||0),badges:badgeDirectory,'transfer-form':()=>reviewOwnedTransfer(d.instance),'transfer-receipt':()=>transferReceipt(d.transfer),transfers:()=>showTransferInbox(d.box||'inbox'),'transfers-page':()=>showTransferInbox(transferBox,Number(d.offset)||0),'transfer-open':()=>receivedGift(button,true),'transfer-decline':()=>mutate(`/transfers/${encodeURIComponent(d.transfer)}/decline`,{},button,()=>showTransferInbox()),'transfer-cancel':()=>mutate(`/transfers/${encodeURIComponent(d.transfer)}/cancel`,{},button,()=>showTransferInbox('sent')),showcase:()=>window.VoidProfilesPanel?.edit?window.VoidProfilesPanel.edit({section:'showcase',instanceId:d.instance}):showcaseDialog(d.instance),'inspect-instance':()=>openItem(d.item,{instanceId:d.instance}),'clear-showcase':()=>mutate('/showcase',{slots:[]},button,()=>inventoryPanel()),tab:()=>{seriesFilter='all';searchQuery='';badgeFilter='all';return collection(d.tab);},inspect:()=>inspect(d.item),retry:()=>collection(view),claim:()=>mutate('/claim',{cosmeticId:d.item},button,()=>inspection?inspect(d.item,{returnTo:profileReturn}):collection(view)),equip:()=>mutate('/equip',{cosmeticId:d.item},button,()=>inspection?inspect(d.item,{returnTo:profileReturn}):collection(view)),unequip:()=>mutate('/equip',{cosmeticId:null},button,()=>collection(view)),'send-form':()=>sendForm(d.item),inbox:()=>inbox(d.box||'inbox'),page:()=>inbox(giftBox,Number(d.offset)||0),open:()=>receivedGift(button),decline:()=>mutate(`/gifts/${encodeURIComponent(d.gift)}/decline`,{},button,()=>inbox('inbox',page))};return actions[d.vcAction]?.();
 }
 async function sendThanks(form){
  const receipt=collectedReceipt,button=form.querySelector('button'),status=form.querySelector('[role=status]');
  if(!receipt?.senderId||button.disabled)return;
  const message=form.elements.message.value.trim();
  if(!message||message.length>180){status.textContent='Use 1–180 characters.';return;}
  button.disabled=true;status.textContent='Sending over encrypted messaging…';
  try{
   await window.VoidGiftNotes.send({clientId:form.dataset.client,requestId:receipt.requestId,recipientId:receipt.senderId,catalogId:receipt.catalogId,message,phrase:'',thankYou:true});
   if(form.isConnected){status.textContent='Reply sent.';button.hidden=true;form.elements.message.disabled=true;}
  }catch{if(form.isConnected){status.textContent='Reply unconfirmed. Reconnect encrypted messaging and retry.';button.disabled=false;}}
 }
 function init(bridge){
  if(app)return;app=bridge;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endReveal();});document.addEventListener('close',event=>{if(event.target.id==='home-dialog')endReveal();},true);
  window.addEventListener('voidline:activity',event=>{identity();const update=event.detail;if(accountId&&update?.accountId===accountId&&Number.isSafeInteger(update.giftRequests)&&update.giftRequests>=0)pending=update.giftRequests;});
  document.addEventListener('click',event=>{const button=event.target.closest('[data-vc-action]');if(!button||!state().account)return;event.preventDefault();Promise.resolve(action(button)).catch(errorNode);});
  document.addEventListener('submit',event=>{const kind=event.target.dataset.vcForm;if(!kind||!state().account)return;event.preventDefault();if(kind==='send'||kind==='transfer')return reviewSend(event.target);if(kind==='confirm-send')send(event.target).catch(errorNode);
   if(kind==='preferences')savePreferences(event.target).catch(errorNode);
   if(kind==='thanks')sendThanks(event.target).catch(errorNode);if(kind==='showcase')saveShowcase(event.target).catch(errorNode);});
  document.addEventListener('input',event=>{
   if(event.target.form?.dataset?.vcForm==='confirm-send')displayDraft(event.target.form);if(!event.target.hasAttribute?.('data-vc-search')||!state().account)return;searchQuery=String(event.target.value||'').slice(0,200);paintBrowse();});
  document.addEventListener('change',event=>{const input=event.target;
   if(input.hasAttribute?.('data-compare-select')&&comparison){
    comparison.selected=[...input.closest('.vc-family-comparison').querySelectorAll('[data-compare-select]:checked')].map(box=>box.value).slice(0,3);
    applyComparison();return;
   }
   if(input.dataset?.vcExtra&&['tier','edition','ownership'].includes(input.dataset.vcExtra)){
    discovery[input.dataset.vcExtra]=input.value;paintBrowse();return;
   }
   if(!state().account)return;if(input.hasAttribute('data-vc-kind')){if(input.value==='badge'){discovery=defaultDiscovery();for(const f of document.querySelectorAll?.('[data-vc-extra]')||[])f.value='';}kindFilter=['all','badge','gift'].includes(input.value)?input.value:'all';badgeFilter='all';paintBrowse();return;}if(input.hasAttribute('data-vc-series')){seriesFilter=input.value;refreshTierOptions();paintBrowse();return;}if(input.hasAttribute('data-vc-instance-filter')){inventoryPanel(0,input.value).catch(errorNode);return;}if(input.hasAttribute('data-vc-setting'))mutate('/settings',{giftsEnabled:input.checked},input,()=>app.announce(input.checked?'Gift requests enabled.':'Gift requests disabled.')).finally(()=>{if(input.isConnected)input.checked=giftsEnabled;});});


 }
 const extension={id:'cosmetics',pageId:'collection',pageHTML:hubHTML,onPage:pageArrived,onPageLeave(){rememberCollection();collectorUI?.leave();endReveal();},init,accountHTML,navHTML,onAccount:()=>{identity();if(!app.loadFeature||['you','collection'].includes(state().view))return refresh(true);},onLock:resetIdentity,handles:name=>name==='cosmetics-collection'||name==='cosmetics-inbox',handleAction:name=>name==='cosmetics-collection'?(window.VoidCollector?openSection('collected'):collection()):name==='cosmetics-inbox'?inbox():undefined};
 window.VoidCosmetics=Object.freeze({art,earnedArt,editionLabel,sendTo,refresh,extension,collection,inventoryPanel,badgeDirectory,openBadge,openItem,openDesign,inspect});
 function register(){window.VoidHome?.registerExtension?.(extension);}window.addEventListener('voidline:home-ready',register,{once:true});register();
})();
