/* Account profiles, privacy and earned-badge display. No provider details. */
(() => {
 'use strict';
 let app=null,identity='',epoch=0,cached=null,editor=null,dirty=false,busy=false,discardPrompt=false,writeVersion=0,writeSerial=0;
 const $=id=>document.getElementById(id),state=()=>app?.state||{},esc=value=>app.esc(value);
 const paths={moon:'M17 3a9 9 0 1 0 4 14A9 9 0 0 1 17 3Z',orbit:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M2 16 22 8',spark:'m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',leaf:'M20 3C8 2 3 8 5 16c7 7 15 0 15-13ZM5 20 16 8',ghost:'M5 20V9a7 7 0 0 1 14 0v11l-4-2-3 2-3-2-4 2M9 9v2m6-2v2'};
 const playingGIFs=new Map();
 const SECTIONS=[['identity','Identity'],['images','Images'],['style','Style'],['decorations','Decorations'],['showcase','Showcase'],['visibility','Visibility']];
 const PREVIEWS=[['full','Full profile'],['compact','Compact'],['message','Message row'],['member','Member list'],['mobile','Mobile'],['audience','Audience view']];
 const SECTION_FIELDS={
  identity:['displayName','bio','status'],
  images:['avatar','avatarMediaId','bannerMediaId','animationEnabled'],
  style:['banner','accent','nameStyle','profileFrame'],
  decorations:['equippedId','badgeOrder'],
  showcase:['showcaseSlots','showcaseScene','showcaseFinish'],
  visibility:['detailsVisibility','collectionVisibility']
 };
 const STUDIO_LOOKS=[
  {id:'blueprint',name:'Blueprint',banner:'blueprint',accent:'ice',nameStyle:'mono',profileFrame:'line'},
  {id:'orchid',name:'Orchid',banner:'orchid',accent:'lilac',nameStyle:'serif',profileFrame:'none'},
  {id:'eclipse',name:'Eclipse',banner:'eclipse',accent:'gold',nameStyle:'plain',profileFrame:'halo'}
 ];
 const FIELD_LABELS={displayName:'Display name',bio:'Bio',status:'Status',avatar:'Avatar preset',banner:'Banner preset',accent:'Accent',detailsVisibility:'Profile details audience',collectionVisibility:'Gift audience',animationEnabled:'GIF playback',badgeOrder:'Earned badges',avatarMediaId:'Avatar image',bannerMediaId:'Banner image',equippedId:'Name decoration',nameStyle:'Name style',profileFrame:'Profile frame',showcaseSlots:'Gift showcase',showcaseScene:'Showcase setting',showcaseFinish:'Showcase finish'};
 const ACCENT_COLORS=Object.freeze({ice:'#c5cdd1',lilac:'#bba8d0',jade:'#a5c6b1',oxide:'#d4a09a',gold:'#d1bf8f'});
 function validProfileAccent(value){
  if(typeof value!=='string')return null;
  if(Object.hasOwn(ACCENT_COLORS,value))return value;
  return value.length===7&&/^#[a-f0-9]{6}$/i.test(value)?value.toLowerCase():null;
 }
 function accentColor(value){const valid=validProfileAccent(value);return valid ? (ACCENT_COLORS[valid]||valid) : ACCENT_COLORS.ice;}
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const savedMatches=(name,saved,wanted)=>['displayName','bio','status'].includes(name)?String(saved||'').trim()===String(wanted||'').trim():equal(saved,wanted);
 const slots=p=>(Array.isArray(p.showcaseSlots)?p.showcaseSlots:(p.showcase||[]).filter(g=>g.instance_id||g.instanceId).map((g,i)=>({slot:Number(g.slot)||i+1,instanceId:g.instance_id||g.instanceId,showSender:!!(g.show_sender??g.showSender),...(g.featured?{featured:true}:{})}))).map(g=>({slot:Number(g.slot),instanceId:g.instanceId,showSender:!!g.showSender,...(g.featured?{featured:true}:{})})).sort((a,b)=>a.slot-b.slot);
 const shownAwards=p=>Array.isArray(p.badgeOrder)?p.badgeOrder.map(id=>(p.earnedBadges||[]).find(b=>b.badge_id===id)).filter(Boolean):(p.earnedBadges||[]);
 const awardMarkup=(awards,editing,accountId=identity)=>awards.slice(0,3).map(b=>`<button type="button" data-vp-award="${esc(b.badge_id)}" data-account="${esc(accountId)}" title="${esc(b.name)} — ${esc(b.issuer||'Server-verified requirement')}">${window.VoidCosmetics?.earnedArt?.(b.badge_id,true)||art(b.badge_id,true)}<span>${esc(b.name)}</span></button>`).join('');
 const mediaURL=media=>media&&/^\/api\/media\/[a-f0-9]{64}$/.test(media.url||'')?media.url:null;
 const gifMedia=media=>!!media&&(media.isGif===true||media.contentType==='image/gif');
 const animationURL=media=>{const base=mediaURL(media);return gifMedia(media)&&base&&media.animationUrl===base+'/animation'?media.animationUrl:null;};
 const posterURL=media=>{const base=mediaURL(media);return base&&(!media?.posterUrl||media.posterUrl===base)?base:null;};
 const reducedMotion=()=>{try{return !!window.VoidTheme?.state?.().effectiveReducedMotion||!!document.documentElement?.classList?.contains('vh-reduced-motion')||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}catch{return false;}};
 const avatar=(value,{playable=false}={})=>{const profile=value&&typeof value==='object'?value:{avatar:value},url=posterURL(profile.avatarMedia),animated=playable?animationURL(profile.avatarMedia):null,mark=`<svg class="vp-avatar-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${paths[profile.avatar]||paths.moon}"/></svg>`;return url?`<span class="vp-avatar-image">${mark}<img src="${url}" alt="" loading="lazy" decoding="async" data-vp-photo${animated?` data-vp-animation="${animated}" data-vp-poster="${url}"`:''}></span>`:mark;};
 function stopGIFs(scope){for(const [card,record]of [...playingGIFs]){if(scope&&scope!==card&&!scope.contains?.(card))continue;playingGIFs.delete(card);record.observer?.disconnect();record.replacement?.disconnect();for(const image of record.images){if(image.isConnected===false)image.removeAttribute?.('src');else image.src=image.dataset.vpPoster;}if(record.button?.isConnected!==false){record.button.textContent='Play GIFs';record.button.setAttribute?.('aria-pressed','false');}}}
 function updateGIFControls(){if(reducedMotion())stopGIFs();for(const button of document.querySelectorAll?.('[data-vp-action="toggle-gifs"]')||[])button.disabled=reducedMotion()||!button.closest?.('.vp-card')?.querySelector?.('img[data-vp-animation]');}
 function toggleGIFs(button){const card=button?.closest?.('.vp-card');if(!card)return;if(playingGIFs.has(card)){stopGIFs(card);return;}if(reducedMotion()||document.hidden){app.announce('GIFs stay still while motion is reduced or the app is hidden.');return;}const images=[...card.querySelectorAll('img[data-vp-animation]')].filter(image=>/^\/api\/media\/[a-f0-9]{64}\/animation$/.test(image.dataset.vpAnimation||'')&&image.dataset.vpAnimation===image.dataset.vpPoster+'/animation');if(!images.length)return app.announce('This GIF is unavailable. Reopen the profile and try again.');stopGIFs();const record={images,button,observer:null,replacement:null};playingGIFs.set(card,record);const stopOwn=()=>{if(playingGIFs.get(card)===record)stopGIFs(card);};for(const image of images)image.src=image.dataset.vpAnimation;button.textContent='Pause GIFs';button.setAttribute?.('aria-pressed','true');if(typeof IntersectionObserver==='function'){record.observer=new IntersectionObserver(entries=>{if(entries.some(entry=>!entry.isIntersecting))stopOwn();});record.observer.observe(card);}if(typeof MutationObserver==='function'){record.replacement=new MutationObserver(()=>{if(card.isConnected===false||images.some(image=>!card.contains?.(image)))stopOwn();});record.replacement.observe(document.body||document.documentElement,{childList:true,subtree:true});}}
 const art=(id,mini=false)=>window.VoidCosmetics?.art?.(id,mini)||avatar('spark');
 function sync(){const id=state().account?.id||'';if(id!==identity){editor?.showcase?.dispose?.();editor?.toolbarObserver?.disconnect?.();stopGIFs();window.VoidProfileMedia?.disposeAll();identity=id;epoch++;writeVersion++;writeSerial++;cached=null;editor=null;dirty=false;busy=false;discardPrompt=false;}}
 function guard(){sync();const id=identity,version=epoch,parent=app.guard();return ()=>version===epoch&&id===state().account?.id&&parent();}
 const clean=p=>({displayName:p.displayName||'',bio:p.bio||'',status:p.status||'',avatar:p.avatar||'moon',banner:p.banner||'midnight',accent:validProfileAccent(p.accent)||'ice',detailsVisibility:p.detailsVisibility||'shared',collectionVisibility:p.collectionVisibility||'shared',animationEnabled:!!p.animationEnabled,badgeOrder:p.badgeOrder||[],avatarMediaId:p.avatarMediaId||p.avatarMedia?.id||null,bannerMediaId:p.bannerMediaId||p.bannerMedia?.id||null,equippedId:p.equippedId||null,nameStyle:p.nameStyle||'plain',profileFrame:p.profileFrame||'none',showcaseScene:p.showcaseScene||'desk',showcaseFinish:p.showcaseFinish||'graphite',showcaseSlots:slots(p)});
 function projection(value){
  const profile=editor?.profile||{},known=new Map([...(profile.showcase||[]),...(editor?.showcase?.project?.()||[])].map(g=>[g.instance_id||g.instanceId,g]));
  const showcase=slots(value).map(slot=>{const gift=known.get(slot.instanceId);if(!gift)return null;const shown={...gift,slot:slot.slot,instance_id:slot.instanceId,show_sender:slot.showSender,featured:!!slot.featured};if(!slot.showSender){delete shown.sender_name;delete shown.sender_username;}return shown;}).filter(Boolean);
  return {...profile,...value,showcase,detailsVisible:true,collectionVisible:true,avatarMedia:value.avatarMediaId?(editor?.uploads?.get(value.avatarMediaId)||(profile.avatarMedia?.id===value.avatarMediaId?profile.avatarMedia:null)):null,bannerMedia:value.bannerMediaId?(editor?.uploads?.get(value.bannerMediaId)||(profile.bannerMedia?.id===value.bannerMediaId?profile.bannerMedia:null)):null};
 }
 function audienceProjection(profile,audience='self'){
  const own=audience==='self',friend=audience==='friend',shared=audience==='community',blocked=audience==='blocked',allowed=!blocked&&(own||friend||shared||profile.detailsVisibility==='public');
  const permitted=visibility=>own||visibility==='public'||visibility==='friends'&&friend||visibility==='shared'&&(friend||shared),detailsVisible=!blocked&&permitted(profile.detailsVisibility),collectionVisible=!blocked&&permitted(profile.collectionVisibility);
  const next={...profile,detailsVisible,collectionVisible,previewAvailable:allowed,previewAudience:audience};
  if(!detailsVisible){next.bio='';next.status='';next.banner='midnight';next.bannerMedia=null;next.accent='ice';next.animationEnabled=false;next.earnedBadges=[];next.badgeOrder=[];next.profileFrame='none';next.nameStyle='plain';}
  if(!collectionVisible)next.showcase=[];
  if(blocked||!allowed)next.avatarMedia=null;
  return next;
 }
 function previewHTML(value){
  const mode=editor?.previewMode||'full',audience=editor?.audience||'self',p=audienceProjection(projection(value),audience);
  if(!p.previewAvailable)return `<div class="vp-audience-unavailable"><b>${audience==='blocked'?'Profile unavailable after a block':'Full profile unavailable to this viewer'}</b><p>${audience==='blocked'?'Blocking takes priority over all audience choices.':'Only accepted friends, shared-community members, or signed-in viewers permitted by Public details can open this profile.'}</p>${audience!=='blocked'&&value.collectionVisibility==='public'?'<p>A Public collection can still be available separately to signed-in viewers.</p>':''}</div>`;
  if(mode==='message'||mode==='member')return `<div class="vp-context-preview vp-context-${mode}" data-name-style="${['plain','serif','mono'].includes(p.nameStyle)?p.nameStyle:'plain'}"><span class="vh-avatar">${avatar(p)}</span><div><b class="vp-context-name" dir="auto">${esc(p.displayName||'Your name')}</b>${p.equippedId?`<span class="vp-equipped">${art(p.equippedId,true)}</span>`:''}${mode==='message'?'<small>Today at 20:14 · Preview</small><p>A message from your profile.</p>':`<small>@${esc(p.username||'')}</small>`}</div></div>`;
  return `<div class="vp-preview-surface${mode==='mobile'?' vp-preview-mobile':''}" data-preview-context="${mode}">${profileCard(p,{compact:mode==='compact',editing:true})}</div>`;
 }
 function cancelStaged(keep=[]){if(!editor?.uploads)return;for(const [id]of editor.uploads){if(!keep.includes(id))app.request('/api/media/'+id+'/cancel',{}).catch(()=>{});}}
 // Only the neutral catalogue artwork is public. Neither the transfer request
 // nor a private dedication is a source of data for this projection.
 function giftScene(p,editing){
  const gifts=p.showcase||[],scene=['desk','bookshelf','case'].includes(p.showcaseScene)?p.showcaseScene:'desk';
  const finish=p.showcaseFinish||'graphite',family=/^([a-z0-9-]+)\.v([1-9]\d*)$/.exec(finish);
  const plate=family?family[1].split('-').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' '):'';
  const place=(gift,slot)=>{
   if(!gift)return `<article class="vp-plinth is-empty"><div class="vp-plinth-stage" aria-hidden="true"></div>${editing?`<span>Position ${slot}</span>`:''}</article>`;
   const id=gift.catalog_id,title=gift.name||'Gift',family=gift.model?.familyId||id||'';
   const mount=/tape|cassette/.test(family)?'stand':/volume|book/.test(family)?'book':'rest';
   const disclosure=gift.sender_username&&(gift.show_sender===undefined?gift.showSender!==false:!!gift.show_sender);
   const instance=gift.instance_id||gift.instanceId||'';
   return `<article class="vp-plinth" data-mount="${mount}" data-featured="${!!gift.featured}">
    <button class="vp-plinth-stage" type="button" data-vp-action="tap-gift" data-item="${esc(id)}" aria-label="Play ${esc(title)}" title="Play ${esc(title)}">
     <span class="vp-plinth-object" aria-hidden="true">${id?art(id):avatar('spark')}</span>
    </button>
    <button class="vp-showcase-object" type="button" data-vp-action="inspect-gift" data-item="${esc(id)}" data-instance="${esc(instance)}" data-account="${esc(p.id||identity)}" aria-label="Inspect ${esc(title)}">
     ${gift.featured?'<b>Featured</b>':''}<span>${esc(title)}</span>
    </button>
    ${disclosure?`<small>From @${esc(gift.sender_username)}</small>`:''}
   </article>`;
  };
  const positions=new Map(gifts.map((gift,index)=>[gift.slot||index+1,gift]));
  return `<div class="vp-showcase" data-scene="${scene}" data-finish="${family?'family':esc(finish)}">
   <header><h3>Gift showcase</h3><span>${gifts.length} on display</span></header>
   <div class="vp-scene-floor">${[1,2,3].map(slot=>place(positions.get(slot),slot)).join('')}</div>
   ${plate?`<p class="vp-family-plate">${esc(plate)} · Set ${esc(family[2])}</p>`:''}
   <p class="vp-fine vp-scene-message" role="status"></p>
  </div>`;
 }
 let scenePlayback=null;
 function stopScene(){
  const previous=scenePlayback;scenePlayback=null;
  previous?.clip?.stop?.();
  if(previous?.stage)window.VoidCollectibleArt?.stop?.(previous.stage);
 }
 async function playGift(button){
  const stage=button.querySelector('.vp-plinth-object'),message=button.closest('.vp-showcase')?.querySelector('.vp-scene-message');
  if(!stage||!message||!button.dataset.item)return;
  stopScene();
  if(reducedMotion()){message.textContent='Still artwork shown while reduced motion is on.';return;}
  const playback={stage},current=guard();
  const visible=()=>scenePlayback===playback&&stage.isConnected&&current()&&!document.hidden;
  scenePlayback=playback;
  message.textContent='';
  try{
   if(!window.VoidlineCapsuleStage?.tap)await app.loadFeature?.('collection');
   if(!visible())return;
   if(!stage.querySelector('.va-asset'))stage.innerHTML=art(button.dataset.item);
   const clip=await window.VoidlineCapsuleStage.tap(stage,button.dataset.item);
   if(!visible()){clip?.stop?.();return;}
   playback.clip=clip;
   if(clip?.played===false&&!['cancelled','reduced-motion'].includes(clip.reason))throw Error('Unavailable');
  }catch{
   if(visible())message.textContent='Animation unavailable. Tap the gift to retry.';
  }
 }
 function profileCard(profile,{compact=false,editing=false}={}){
  const p=profile||state().account||{},gifAllowed=p.animationEnabled===true,gifCount=gifAllowed?Number(!!animationURL(p.avatarMedia))+Number(!!animationURL(p.bannerMedia)):0,safeBanner=['midnight','blueprint','eclipse','noise','orchid'].includes(p.banner)?p.banner:'midnight',safeAccent=validProfileAccent(p.accent)||'ice',awards=shownAwards(p);
  return `<section class="vp-card ${compact?'vp-compact':''}" data-accent="${safeAccent}" data-banner="${safeBanner}" data-animated="${p.animationEnabled===true}" data-name-style="${['plain','serif','mono'].includes(p.nameStyle)?p.nameStyle:'plain'}" data-frame="${['none','line','halo'].includes(p.profileFrame)?p.profileFrame:'none'}"><svg class="vp-custom-outline" aria-hidden="true" focusable="false"><rect width="100%" height="100%" rx="10" fill="none" stroke="${accentColor(safeAccent)}"/></svg><div class="vp-banner" aria-hidden="true">${posterURL(p.bannerMedia)?`<img class="vp-banner-image" src="${posterURL(p.bannerMedia)}" alt="" loading="lazy" decoding="async" data-vp-photo${gifAllowed&&animationURL(p.bannerMedia)?` data-vp-animation="${animationURL(p.bannerMedia)}" data-vp-poster="${posterURL(p.bannerMedia)}"`:''}>`:'<i></i><b></b>'}</div><svg class="vp-custom-stripe" aria-hidden="true" focusable="false"><rect width="100%" height="100%" fill="${accentColor(safeAccent)}"/></svg><div class="vp-content"><span class="vp-avatar">${avatar(p,{playable:gifAllowed})}</span><header class="vp-identity"><div><div class="vp-name-line"><h2 dir="auto">${esc(p.displayName||'Profile')}</h2>${p.equippedId||editing?`<span class="vp-equipped" title="Equipped decoration" ${p.equippedId?'':'hidden'}>${p.equippedId?art(p.equippedId,true):''}</span>`:''}</div><p class="vp-username">@${esc(p.username||state().account?.username||'')}</p></div>${p.role==='platform-owner'?'<p class="vp-official"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/></svg>Platform owner <span>Verified server role</span></p>':''}</header>${gifCount||editing?`<div class="vp-gif-controls" ${gifCount?'':'hidden'}><span>GIF profile images</span><button type="button" class="vh-secondary" data-vp-action="toggle-gifs" aria-pressed="false" ${reducedMotion()?'disabled':''}>Play GIFs</button></div>`:''}${p.detailsVisible===false?'<p class="vp-private">This person keeps richer profile details private.</p>':`${p.status||editing?`<p class="vp-status" dir="auto" ${p.status?'':'hidden'}>${esc(p.status||'')}</p>`:''}<p class="vp-bio" dir="auto">${esc(p.bio||'No bio added.')}</p>`}${awards.length||editing?`<div class="vp-awards" aria-label="Earned badges" ${awards.length?'':'hidden'}>${awardMarkup(awards,editing,p.id||identity)}</div>`:''}${!compact&&p.collectionVisible!==false&&(p.showcase?.length||editing||p.showcaseFinish?.includes('.v'))?giftScene(p,editing):''}${!compact&&p.collectionVisible===false?'<p class="vp-private">This collection is private.</p>':''}${editing?'':'<div class="vp-card-actions">'+(p.id===identity?'<button class="vh-secondary" data-vp-action="edit">Edit profile</button><button class="vh-secondary" data-vp-action="popover">Compact preview</button>':`<button class="vh-secondary" data-vp-action="full" data-account="${esc(p.id)}">Full profile</button>`)+(p.id!==identity&&window.VoidCosmetics?`<button type="button" class="vh-secondary" data-vc-action="wishlist" data-owner="${esc(p.id)}">Wishlist</button>`:'')+(p.collectionVisible!==false||p.fullInventoryVisible===true?`<button class="vh-secondary" data-vp-action="collection" data-account="${esc(p.id||identity)}">View gifts</button>`:'')+'</div>'}</div></section>`;
 }
 function profileHTML(account){sync();return profileCard(cached||{...account,id:account.id,detailsVisible:true,collectionVisible:true});}
 function error(error){const node=$('vp-error');if(node)node.textContent=error.message||'The profile could not be saved. Your edits are still here.';else app.announce(error.message||'The profile is unavailable.');}
 function editorStatus(){if(!editor)return;const media=editor.mediaState||{},phase=media.phase||'idle',label=$('vp-save-state'),status=$('vp-media-state'),cancel=$('vp-cancel-image');if(label)label.textContent=editor.reconciling?'Checking the saved profile…':busy?'Saving profile…':phase==='preparing'?'Preparing selected image…':phase==='uploading'?'Uploading selected image…':phase==='error'?'Image not uploaded — review the error below.':editor.cropFile?'Image selected — upload it before saving.':phase==='staged'?'Ready to publish — Save profile to publish.':dirty?'Unsaved changes':editor.saved?'Profile saved':'All changes saved';if(status){status.textContent=media.message||'';status.dataset.state=phase;status.hidden=!media.message;}if(cancel)cancel.hidden=!editor.cropFile;const form=$('vp-editor'),save=form?.querySelector('[type="submit"]'),discard=form?.querySelector('[data-vp-action="discard"]');if(save)save.disabled=busy||!dirty||!!editor.cropFile||!!editor.conflict?.pending?.length;if(discard)discard.disabled=busy;
  const reset=$('vp-section-'+editor.section)?.querySelector?.('[data-vp-action="reset-section"]');
  if(reset){reset.hidden=!resetFields(editor.section).some(name=>!equal(editor.draft[name],editor.committed[name]))&&!(editor.section==='images'&&editor.cropFile);reset.disabled=busy||!!editor.conflict?.pending?.length;}
 }
 function mediaState(phase,message,kind=editor?.cropKind){if(!editor)return;editor.mediaState={phase,message,kind};editorStatus();}
 function focusMedia(action=false){const root=$('vp-crop-root'),status=$('vp-media-state'),height=$('vp-editor')?.querySelector?.('.vp-editor-toolbar')?.getBoundingClientRect?.().height;if(Number.isFinite(height)&&height>0)for(const node of [root,status])if(node?.style)node.style.scrollMarginTop=Math.ceil(height)+12+'px';const target=action?root?.querySelector?.('[data-crop-action="apply"],[data-gif-action="upload"]')||root:status||root;if(!target)return;const anchor=action&&root?root:target;anchor.scrollIntoView?.({block:'start',behavior:'auto'});target.focus?.({preventScroll:true});}
 function usePreset(kind){
  if(!editor)return;if(kind==='banner')editor.restoreBannerWithStyle=false;const id=editor.draft[kind+'MediaId'];editor.draft[kind+'MediaId']=null;
  if(editor.uploads.has(id)){app.request('/api/media/'+id+'/cancel',{}).catch(()=>{});editor.uploads.delete(id);}
  if(editor.cropKind===kind){window.VoidProfileMedia?.disposeAll();editor.cropFile=null;editor.cropKind=null;editor.cropClientId=null;}
  if(editor.mediaState?.kind===kind){editor.mediaState={phase:'idle'};const failure=$('vp-error');if(failure)failure.textContent='';}
 }
 function badgeFields(profile,order=[]){
  const awards=profile.earnedBadges||[];
  if(!awards.length)return '<p class="vp-empty-awards">No earned badges yet. <button type="button" class="vh-text-button" data-vp-action="badge-directory">View badge requirements</button></p>';
  return `<fieldset class="vp-badge-order"><legend>Displayed badges</legend><p>Choose up to three earned badges in display order.</p>${[0,1,2].map(index=>`<div class="vp-badge-slot"><span class="vp-badge-sample" aria-hidden="true" data-badge-sample="${index}"></span><label>Position ${index+1}<select name="badge${index}"><option value="">Empty</option>${awards.map(award=>`<option value="${esc(award.badge_id)}" ${order[index]===award.badge_id?'selected':''}>${esc(award.name)}</option>`).join('')}</select></label><span class="vp-badge-move" data-badge-controls="${index}" hidden>${['earlier','later'].map(direction=>`<button type="button" class="vh-text-button" data-vp-action="move-badge" data-index="${index}" data-direction="${direction}">${direction==='earlier'?'Earlier':'Later'}</button>`).join('')}</span></div>`).join('')}</fieldset>`;
 }
 function refreshBadgeFields(order){const root=$('vp-badge-fields'),signature=JSON.stringify(editor?.profile?.earnedBadges||[]);if(root&&signature!==editor.badgeSignature){root.innerHTML=badgeFields(editor.profile,order);editor.badgeSignature=signature;}}
 function syncBadgeChoices(form){
  const selects=[0,1,2].map(index=>form?.querySelector(`[name="badge${index}"]`));
  const order=selects.map(select=>select?.value).filter(Boolean);
  for(const [index,select] of selects.entries()){
   if(!select)continue;
   const id=order[index]||'';
   if(select.value!==id)select.value=id;
   for(const option of select.options||[])option.disabled=!!option.value&&option.value!==id&&order.includes(option.value);
   const sample=form.querySelector(`[data-badge-sample="${index}"]`);
   if(sample&&sample.dataset.badgeId!==id){sample.dataset.badgeId=id;sample.innerHTML=id?(window.VoidCosmetics?.earnedArt?.(id,true)||art(id,true)):'';}
   const moves=form.querySelector(`[data-badge-controls="${index}"]`);
   if(!moves)continue;
   moves.hidden=!id||order.length<2;
   const title=select.selectedOptions?.[0]?.textContent||'badge';
   for(const button of moves.querySelectorAll('button')){
    const earlier=button.dataset.direction==='earlier';
    button.disabled=earlier?index===0:index>=order.length-1;
    button.setAttribute('aria-label','Move '+title+' '+button.dataset.direction);
   }
  }
 }
 function moveBadge(button){
  const form=$('vp-editor');if(!editor||!form)return;
  const from=Number(button.dataset.index),to=from+(button.dataset.direction==='earlier'?-1:1),order=[...formValue(form).badgeOrder];
  if(!order[from]||!order[to])return;
  [order[from],order[to]]=[order[to],order[from]];
  order.forEach((id,index)=>{form.querySelector(`[name="badge${index}"]`).value=id;});
  syncBadgeChoices(form);
  updatePreview(form);
  const controls=form.querySelector(`[data-badge-controls="${to}"]`);
  (controls?.querySelector(`[data-direction="${button.dataset.direction}"]:not(:disabled)`)||controls?.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
  app.announce('Badge moved to position '+(to+1)+'.');
 }
 function syncImageControls(){
  if(!editor)return;const form=$('vp-editor'),profile=projection(editor.draft);for(const kind of ['avatar','banner']){const custom=!!editor.draft[kind+'MediaId'],select=form?.querySelector(`[name="${kind}"]`),option=select?.querySelector('[data-vp-custom]'),remove=$('vp-remove-'+kind),label=$('vp-source-'+kind);if(option)option.hidden=!custom;if(select)select.value=custom?'':editor.draft[kind];if(remove)remove.hidden=!custom;if(label)label.textContent=custom?(gifMedia(profile[kind+'Media'])?'Uploaded GIF':'Uploaded image'):'Preset';}const setting=$('vp-gif-setting');if(setting)setting.hidden=!gifMedia(profile.avatarMedia)&&!gifMedia(profile.bannerMedia);
 }
 function patchPreview(value){
  const preview=$('vp-live-preview');if(!preview)return;const next=audienceProjection(projection(value),editor.audience||'self'),previous=editor.preview;
  if(previous&&JSON.stringify(previous)===JSON.stringify(next))return;
  const mediaKey=p=>JSON.stringify([p?.avatar,p?.avatarMedia,p?.bannerMedia,p?.animationEnabled]),mediaChanged=!previous||mediaKey(previous)!==mediaKey(next),card=preview.querySelector?.('.vp-card');
  if(mediaChanged)stopGIFs(preview);
  if(!card||editor.previewMode==='message'||editor.previewMode==='member'||previous?.previewAvailable!==next.previewAvailable||previous?.detailsVisible!==next.detailsVisible||previous?.collectionVisible!==next.collectionVisible){stopGIFs(preview);preview.innerHTML=previewHTML(value);editor.preview=next;return;}
  const text=(selector,value)=>{const node=card.querySelector(selector);if(node&&node.textContent!==value)node.textContent=value;};
  text('.vp-name-line h2',next.displayName||'Profile');text('.vp-bio',next.bio||'No bio added.');text('.vp-status',next.status||'');const status=card.querySelector('.vp-status');if(status)status.hidden=!next.status;
  const accent=validProfileAccent(next.accent)||'ice';
  if(card.dataset.accent!==accent){
   card.querySelector('.vp-custom-stripe rect')?.setAttribute('fill',accentColor(accent));
   card.querySelector('.vp-custom-outline rect')?.setAttribute('stroke',accentColor(accent));
  }
  card.dataset.accent=accent;card.dataset.banner=next.banner;card.dataset.nameStyle=next.nameStyle;card.dataset.frame=next.profileFrame;card.dataset.animated=String(next.animationEnabled===true);
  if(!previous||previous.equippedId!==next.equippedId){const mark=card.querySelector('.vp-equipped');if(mark){mark.innerHTML=next.equippedId?art(next.equippedId,true):'';mark.hidden=!next.equippedId;}}
  if(mediaChanged){const allow=next.animationEnabled===true,avatarNode=card.querySelector('.vp-avatar'),bannerNode=card.querySelector('.vp-banner');if(!previous||JSON.stringify([previous.avatar,previous.avatarMedia,previous.animationEnabled])!==JSON.stringify([next.avatar,next.avatarMedia,next.animationEnabled]))if(avatarNode)avatarNode.innerHTML=avatar(next,{playable:allow});if(!previous||JSON.stringify([previous.bannerMedia,previous.animationEnabled])!==JSON.stringify([next.bannerMedia,next.animationEnabled]))if(bannerNode)bannerNode.innerHTML=posterURL(next.bannerMedia)?`<img class="vp-banner-image" src="${posterURL(next.bannerMedia)}" alt="" loading="lazy" decoding="async" data-vp-photo${allow&&animationURL(next.bannerMedia)?` data-vp-animation="${animationURL(next.bannerMedia)}" data-vp-poster="${posterURL(next.bannerMedia)}"`:''}>`:'<i></i><b></b>';const controls=card.querySelector('.vp-gif-controls');if(controls)controls.hidden=!allow||!animationURL(next.avatarMedia)&&!animationURL(next.bannerMedia);}
  if(!previous||JSON.stringify(shownAwards(previous))!==JSON.stringify(shownAwards(next))){const node=card.querySelector('.vp-awards'),awards=shownAwards(next);if(node){node.innerHTML=awardMarkup(awards,true,next.id||identity);node.hidden=!awards.length;}}
  const showcase=card.querySelector('.vp-showcase');
  if(showcase&&(!equal(previous?.showcase,next.showcase)||previous?.showcaseScene!==next.showcaseScene||previous?.showcaseFinish!==next.showcaseFinish)){
   stopScene();showcase.outerHTML=giftScene(next,true);
  }
  editor.preview=next;
 }
 function photoError(event){
  const image=event.target;if(!image.matches?.('img[data-vp-photo]'))return;const card=image.closest?.('.vp-card'),poster=image.dataset?.vpPoster,animation=image.dataset?.vpAnimation,failed=image.getAttribute?.('src')||image.src;
  if(animation&&failed===animation&&/^\/api\/media\/[a-f0-9]{64}$/.test(poster||'')&&animation===poster+'/animation'&&!image.dataset.vpPosterRetried){image.dataset.vpPosterRetried='true';delete image.dataset.vpAnimation;if(card)stopGIFs(card);image.src=poster;const button=card?.querySelector?.('[data-vp-action="toggle-gifs"]');if(button&&!card.querySelector?.('img[data-vp-animation]')){button.disabled=true;button.textContent='GIF unavailable';}return;}
  if(card)stopGIFs(card);image.remove();
 }
 function cancelImage(){if(!editor)return;window.VoidProfileMedia?.disposeAll();editor.cropFile=null;editor.cropKind=null;editor.cropClientId=null;editor.mediaState={phase:'idle'};const node=$('vp-error');if(node)node.textContent='';updatePreview($('vp-editor'));}
 async function refresh(){sync();if(!identity)return;const current=guard(),version=writeVersion;try{const response=await app.request('/api/profiles/me');if(!current()||version!==writeVersion)return;cached=response.profile;Object.assign(state().account,{avatarMedia:cached.avatarMedia,bannerMedia:cached.bannerMedia});if(!editor&&!state().secureRoomId)app.render();}catch(_){/* details remain an explicit load/retry action */}}
 async function openProfile(id=identity,compact=false){
  if(id===identity&&dirty)return beforeCloseDialog();
  const current=guard(),ticket=app.showDialog('Profile','', '<div id="vp-profile-result" role="status">Loading profile…</div>');
  try{
   const response=await app.request('/api/profiles/'+encodeURIComponent(id));
   if(!current()||ticket!==state().dialogGeneration)return;
   const node=$('vp-profile-result');if(node)node.innerHTML=profileCard(response.profile,{compact});
   if(id===identity)cached=response.profile;
   if(node && app.loadFeature && !window.VoidCollectibleArt){
    void app.loadFeature('collection').then(()=>{
     if(current()&&ticket===state().dialogGeneration&&node.isConnected&&!node.contains(document.activeElement))node.innerHTML=profileCard(response.profile,{compact});
    },()=>{
     if(current()&&ticket===state().dialogGeneration&&node.isConnected)node.insertAdjacentHTML('beforeend',`<p class="vp-fine">Profile artwork could not load. <button type="button" class="vh-text-button" data-vp-action="retry-profile" data-account="${esc(id)}" data-compact="${compact?'true':'false'}">Retry artwork</button></p>`);
    });
   }
  }catch(reason){
   if(!current()||ticket!==state().dialogGeneration)return;
   const node=$('vp-profile-result');if(!node)return;
   if(reason.status===403||reason.status===404||reason.code==='profile_unavailable'){
    node.textContent='This profile is unavailable to your account.';
   }else{
    node.innerHTML=`<p class="vp-private">The profile could not load.</p><button class="vh-secondary" type="button" data-vp-action="retry-profile" data-account="${esc(id)}" data-compact="${compact?'true':'false'}">Retry</button>`;
   }
  }
 }
 const options=(values,value)=>values.map(v=>`<option value="${v}" ${value===v?'selected':''}>${esc(v[0].toUpperCase()+v.slice(1))}</option>`).join('');
 async function mountCrop(file,kind,clientId=crypto.randomUUID()){
  if(!editor||!file)return;const current=guard(),snapshot=editor,ticket=state().dialogGeneration;
  window.VoidProfileMedia?.disposeAll();snapshot.cropFile=file;snapshot.cropKind=kind;snapshot.cropClientId=clientId;dirty=true;const failure=$('vp-error');if(failure)failure.textContent='';mediaState('preparing',`Preparing ${kind} image. Nothing has been uploaded or saved yet.`,kind);
  const target=$('vp-crop-root');if(!target)return;const selected=()=>current()&&editor===snapshot&&ticket===state().dialogGeneration&&snapshot.cropClientId===clientId;
  try{
   if(app.loadFeature){await app.loadFeature('media');if(!selected())return;}
   if(!window.VoidProfileMedia)throw Error('Image tools could not load. Refresh and retry.');
   await window.VoidProfileMedia.mountCrop({container:target,file,kind,isCurrent:selected,
    onApply:async blob=>{if(!selected())return;mediaState('uploading',`Uploading ${kind}. Wait for confirmation before saving your profile.`,kind);const asset=await window.VoidProfileMedia.upload({request:app.request,blob,kind,clientId,filename:kind+(blob.type==='image/gif'?'.gif':'.png'),isCurrent:selected});if(!selected())return;const oldId=snapshot.draft[kind+'MediaId'];snapshot.uploads.set(asset.id,asset);snapshot.draft[kind+'MediaId']=asset.id;if(kind==='banner')snapshot.restoreBannerWithStyle=false;if(asset.isGif===true||blob.type==='image/gif'){snapshot.draft.animationEnabled=true;const toggle=$('vp-editor')?.querySelector('[name="animationEnabled"]');if(toggle)toggle.checked=true;}snapshot.cropFile=null;snapshot.cropKind=null;snapshot.cropClientId=null;snapshot.mediaState={phase:'staged',kind,message:`${kind==='avatar'?'Avatar':'Banner'} uploaded privately. Choose Save profile to make it visible.`};if(failure)failure.textContent='';if(oldId&&snapshot.uploads.has(oldId)&&oldId!==asset.id){app.request('/api/media/'+oldId+'/cancel',{}).catch(()=>{});snapshot.uploads.delete(oldId);}updatePreview($('vp-editor'));app.announce('Image uploaded. Save profile to make it visible.');},
    onCancel:()=>{if(selected())cancelImage();},onError:reason=>{if(!selected())return;mediaState('error',`${reason.message||'The image could not be uploaded.'} Retry the upload below, choose another image, or Cancel image.`,kind);error(reason);}});
   if(selected()){mediaState('ready',`${kind==='avatar'?'Avatar':'Banner'} selected. Confirm with Use this crop or Use this GIF below to upload it, then choose Save profile.`,kind);focusMedia(true);}
  }catch(reason){if(selected()){target.replaceChildren?.();mediaState('error',`${reason.message||'This image could not be prepared.'} Choose another image or Cancel image. Your saved profile has not changed.`,kind);error(reason);updatePreview($('vp-editor'));focusMedia();}}
 }
 function visualChoices(field,values,value,type='label'){
  return `<div class="vp-choices vp-choices-${type}" role="group" aria-label="${esc(FIELD_LABELS[field]||field)}">${values.map(([id,label])=>`<button type="button" class="vp-choice" data-vp-action="preset" data-field="${field}" data-value="${id}" aria-pressed="${value===id}">${type==='avatar'?`<span class="vp-choice-art">${avatar(id)}</span>`:type==='banner'?`<span class="vp-choice-banner vp-card" data-banner="${id}"><span class="vp-banner"><i></i><b></b></span></span>`:type==='accent'?`<span class="vp-choice-swatch" data-accent="${id}"></span>`:''}<span>${esc(label)}</span><span class="vp-choice-check" aria-hidden="true">✓</span></button>`).join('')}</div>`;
 }
 function lookChoices(){
  return `<div class="vp-look-picker" role="group" aria-label="Coordinated profile looks">${STUDIO_LOOKS.map(look=>`<button type="button" class="vp-look" data-vp-action="choose-look" data-look="${look.id}" aria-pressed="false"><span class="vp-card" data-banner="${look.banner}" data-accent="${look.accent}" data-name-style="${look.nameStyle}" aria-hidden="true"><span class="vp-banner"></span><span class="vp-look-initial">Aa</span></span><span>${look.name}</span></button>`).join('')}</div>`;
 }
 function resetFields(section){
  const fields=SECTION_FIELDS[section];
  if(section==='style'&&editor.restoreBannerWithStyle)return [...fields,'bannerMediaId'];
  return fields;
 }
 function resetSection(section,form){
  if(!form||!editor||busy||editor.conflict?.pending?.length||section!==editor.section)return;
  updatePreview(form);
  const fields=resetFields(section);
  const draft=editor.draft;
  for(const name of fields)draft[name]=editor.committed[name];
  if(section==='images'){
   window.VoidProfileMedia?.disposeAll();
   editor.cropFile=null;editor.cropKind=null;editor.cropClientId=null;
   editor.mediaState={phase:'idle'};
   for(const [id] of editor.uploads){
    if(id===draft.avatarMediaId||id===draft.bannerMediaId)continue;
    app.request('/api/media/'+id+'/cancel',{}).catch(()=>{});
    editor.uploads.delete(id);
   }
  }
  if(editor.conflict){
   editor.conflict.fields=editor.conflict.fields.filter(name=>!fields.includes(name));
   if(!editor.conflict.fields.length)editor.conflict=null;
   renderConflict();
  }
  if(section==='images'||section==='style')editor.restoreBannerWithStyle=false;
  if(section==='showcase')editor.showcase?.update?.({draft});
  writeDraftFields(form,draft);
  const notice=$('vp-error');if(notice)notice.textContent='';
  updatePreview(form);
  $('vp-tab-'+section)?.focus?.({preventScroll:true});
  app.announce('Saved '+SECTIONS.find(([id])=>id===section)[1].toLowerCase()+' settings restored to your draft.');
 }
 function syncStudioChoices(){if(!editor)return;
  const picker=$('vp-accent-picker'),code=$('vp-accent-code'),color=accentColor(editor.draft.accent);
  if(picker&&picker.value!==color)picker.value=color;
  if(code)code.textContent=color.toUpperCase();
  const form=$('vp-editor');
  for(const button of form?.querySelectorAll?.('[data-vp-action="choose-look"]')||[]){
   const look=STUDIO_LOOKS.find(item=>item.id===button.dataset.look);
   button.setAttribute('aria-pressed',String(SECTION_FIELDS.style.every(name=>editor.draft[name]===look[name])));
  }
  for(const button of form?.querySelectorAll?.('[data-vp-action="preset"]')||[])button.setAttribute('aria-pressed',String(editor.draft[button.dataset.field]===button.dataset.value&&!(['avatar','banner'].includes(button.dataset.field)&&editor.draft[button.dataset.field+'MediaId'])));for(const button of form?.querySelectorAll?.('[data-vp-action="equip"]')||[])button.setAttribute('aria-pressed',String((editor.draft.equippedId||'')===(button.dataset.item||'')));}
 function previewSummary(){if(!editor)return;const node=$('vp-preview-summary'),audience=editor.audience||'self',labels={self:'Your own view',friend:'An accepted friend',community:'A shared-community member',other:'An unrelated signed-in viewer',blocked:'A blocked viewer'};if(node)node.textContent=labels[audience]+'. Preview only; changes publish after Save profile.';}
 function renderStudioPreview(){if(!editor)return;const root=$('vp-live-preview');if(root){stopGIFs(root);root.innerHTML=previewHTML(editor.draft);editor.preview=audienceProjection(projection(editor.draft),editor.audience||'self');}for(const button of $('vp-editor')?.querySelectorAll?.('[data-vp-action="preview"]')||[])button.setAttribute('aria-pressed',String(button.dataset.mode===editor.previewMode));previewSummary();}
 function positionPreview(){
  // Scroll only the independently scrolling desktop pane. The main dialog,
  // active form control and mobile edit/preview tabs keep their positions.
  const pane=$('vp-editor')?.querySelector('.vp-preview-pane');
  if(!pane?.clientHeight||pane.scrollHeight<=pane.clientHeight)return;
  const scene=editor?.section==='showcase'&&pane.querySelector('.vp-showcase');
  pane.scrollTop=scene?Math.max(0,scene.getBoundingClientRect().bottom-pane.getBoundingClientRect().bottom+pane.scrollTop+14):0;
 }
 function selectSection(section){if(!editor||!SECTIONS.some(([id])=>id===section))return;const form=$('vp-editor');if(form)updatePreview(form);editor.section=section;if(form)form.dataset.section=section;for(const [id]of SECTIONS){const panel=$('vp-section-'+id);if(panel)panel.hidden=id!==section;}for(const button of form?.querySelectorAll?.('[data-vp-action="section"]')||[]){const selected=button.dataset.section===section;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;}editorStatus();if(section==='decorations'||section==='showcase')mountStudioExtras(editor);positionPreview();}
 function selectPreview(mode){if(!editor||!PREVIEWS.some(([id])=>id===mode))return;updatePreview($('vp-editor'));editor.previewMode=mode;if(mode==='audience'&&editor.audience==='self'){editor.audience='friend';const select=$('vp-preview-audience');if(select)select.value='friend';}renderStudioPreview();}
 function setMobilePane(pane){if(!editor)return;editor.mobilePane=pane==='preview'?'preview':'edit';const form=$('vp-editor');if(form)form.dataset.mobilePane=editor.mobilePane;for(const button of form?.querySelectorAll?.('[data-vp-action="mobile-pane"]')||[])button.setAttribute('aria-pressed',String(button.dataset.pane===editor.mobilePane));}
 function preset(field,value){if(!editor)return;const allowed={avatar:['moon','orbit','spark','leaf','ghost'],banner:['midnight','blueprint','eclipse','noise','orchid'],accent:['ice','lilac','jade','oxide','gold'],nameStyle:['plain','serif','mono'],profileFrame:['none','line','halo']};if(field==='accent'){value=validProfileAccent(value);if(!value)return;}else if(!allowed[field]?.includes(value))return;const form=$('vp-editor');if(form)updatePreview(form);if(field==='avatar'||field==='banner'){
   const removedSaved=field==='banner'&&(editor.restoreBannerWithStyle||editor.draft.bannerMediaId&&editor.draft.bannerMediaId===editor.committed.bannerMediaId);
   usePreset(field);
   if(removedSaved)editor.restoreBannerWithStyle=true;
  }editor.draft[field]=value;const input=form?.querySelector(`[name="${field}"]`);if(input)input.value=value;updatePreview(form);syncStudioChoices();}
 function applyLook(look,snapshot){if(editor!==snapshot||identity!==snapshot.profile.id)return;const form=$('vp-editor');if(form)updatePreview(form);for(const field of ['avatar','banner','accent','nameStyle','profileFrame']){const allowed={nameStyle:['plain','serif','mono'],profileFrame:['none','line','halo'],avatar:['moon','orbit','spark','leaf','ghost'],banner:['midnight','blueprint','eclipse','noise','orchid'],accent:['ice','lilac','jade','oxide','gold']}[field];const value=field==='accent'?validProfileAccent(look[field]):allowed.includes(look[field])?look[field]:null;if(!value)continue;editor.draft[field]=value;const input=form?.querySelector(`[name="${field}"]`);if(input)input.value=['avatar','banner'].includes(field)&&editor.draft[field+'MediaId']?'':value;}updatePreview(form);syncStudioChoices();}
 function decorationChoices(){if(!editor)return;const root=$('vp-decoration-options');if(!root)return;const owned=editor.decorations||[];root.innerHTML=`<div class="vp-choices vp-decoration-choices" role="group" aria-label="Name decoration"><button type="button" class="vp-choice" data-vp-action="equip" data-item="" aria-pressed="${!editor.draft.equippedId}"><span>None</span></button>${owned.map(item=>`<button type="button" class="vp-choice" data-vp-action="equip" data-item="${esc(item.id)}" aria-pressed="${editor.draft.equippedId===item.id}"><span class="vp-choice-art">${art(item.id,true)}</span><span>${esc(item.name)}</span></button>`).join('')}</div>${owned.length?'':'<p class="vp-fine">No name decorations collected yet. You can collect free decorations in Collection; earned badges below have separate requirements.</p>'}`;}
 function observeStudioToolbar(snapshot){const form=$('vp-editor'),bar=form?.querySelector('.vp-editor-toolbar');if(!bar)return;const apply=()=>{if(editor!==snapshot||!form.isConnected)return;const height=Math.ceil(bar.getBoundingClientRect?.().height||0);if(height>0&&height!==snapshot.toolbarHeight){snapshot.toolbarHeight=height;form.style?.setProperty?.('--vp-toolbar-height',height+'px');}};apply();if(typeof ResizeObserver==='function'){snapshot.toolbarObserver=new ResizeObserver(apply);snapshot.toolbarObserver.observe(bar);}}
 function mountStudioExtras(snapshot){
  const valid=()=>editor===snapshot&&state().account?.id===snapshot.profile.id;
  const showcase=$('vp-showcase-editor');if(showcase&&!snapshot.showcase&&window.VoidProfileShowcase?.create){snapshot.showcase=window.VoidProfileShowcase.create({bridge:app,profile:snapshot.profile,draft:snapshot.draft,onChange:(value,settings)=>{if(!valid())return;Object.assign(snapshot.draft,settings,{showcaseSlots:value});dirty=!!snapshot.cropFile||!equal(clean(snapshot.draft),clean(snapshot.committed));patchPreview(snapshot.draft);editorStatus();}});snapshot.showcase.mount(showcase);}
  if(snapshot.section==='showcase')snapshot.showcase?.loadFinishes?.();
  const looks=$('vp-saved-looks');if(looks&&!snapshot.looksMounted&&window.VoidProfileLooks?.mount){snapshot.looksMounted=true;window.VoidProfileLooks.mount({root:looks,accountId:snapshot.profile.id,request:app.request,read:()=>({accent:snapshot.draft.accent,banner:snapshot.draft.banner,avatar:snapshot.draft.avatar,nameStyle:snapshot.draft.nameStyle,profileFrame:snapshot.draft.profileFrame}),apply:value=>applyLook(value,snapshot)});}
  if(snapshot.section!=='decorations'||snapshot.loadingDecorations)return;
  if(snapshot.decorations){decorationChoices();return;}
  snapshot.loadingDecorations=true;
  Promise.all([app.request('/api/cosmetics/catalog'),app.request('/api/cosmetics/inventory')]).then(([catalog,inventory])=>{if(!valid()||!$('vp-editor')?.isConnected)return;const owned=new Set((inventory.owned||[]).map(item=>item.cosmetic_id));snapshot.decorations=(catalog.items||[]).filter(item=>item.type==='badge'&&owned.has(item.id));decorationChoices();}).catch(()=>{if(valid()){const node=$('vp-decoration-options');if(node)node.innerHTML='<p class="vp-fine">Decorations could not load. <button type="button" class="vh-text-button" data-vp-action="retry-decorations">Retry</button></p>';}}).finally(()=>{snapshot.loadingDecorations=false;});
 }
 function showEditor(profile,draft=clean(profile)){
  const previous=editor,same=previous?.profile?.id===profile.id&&arguments.length>1;previous?.showcase?.dispose?.();previous?.toolbarObserver?.disconnect?.();stopGIFs();window.VoidProfileMedia?.disposeAll();
  editor={profile,restoreBannerWithStyle:same&&previous.restoreBannerWithStyle,committed:same?previous.committed:clean(profile),draft:clean(draft),uploads:same?previous.uploads||new Map():new Map(),cropFile:same?previous.cropFile||null:null,cropKind:same?previous.cropKind||null:null,cropClientId:same?previous.cropClientId||null:null,mediaState:same?previous.mediaState||{phase:'idle'}:{phase:'idle'},saved:same&&previous.saved,section:same?previous.section||'identity':'identity',previewMode:same?previous.previewMode||'full':'full',audience:same?previous.audience||'self':'self',mobilePane:same?previous.mobilePane||'edit':'edit',decorations:same?previous.decorations:null,conflict:same?previous.conflict:null,preview:null,badgeSignature:JSON.stringify(profile.earnedBadges||[])};discardPrompt=false;dirty=!!editor.cropFile||!equal(clean(editor.draft),clean(editor.committed));draft=editor.draft;
  const avatarOptions=[['moon','Moon'],['orbit','Orbit'],['spark','Spark'],['leaf','Leaf'],['ghost','Ghost']],bannerOptions=[['midnight','Midnight'],['blueprint','Blueprint'],['eclipse','Eclipse'],['noise','Noise'],['orchid','Orchid']],accentOptions=[['ice','Ice'],['lilac','Lilac'],['jade','Jade'],['oxide','Oxide'],['gold','Gold']];
  const imageFields=kind=>`<div><h3>${kind==='avatar'?'Avatar':'Banner'}</h3><label class="vh-secondary vp-file-label">Upload image or GIF<input type="file" data-vp-file="${kind}" aria-label="Upload ${kind} image or GIF" accept="image/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.ico,.svg"></label><span id="vp-source-${kind}" class="vp-source-state">${draft[kind+'MediaId']?'Uploaded image':'Preset'}</span><label class="vh-field vp-select-fallback" hidden>Preset ${kind}<select name="${kind}"><option value="" data-vp-custom ${draft[kind+'MediaId']?'selected':'hidden'} disabled>Uploaded image</option>${options((kind==='avatar'?avatarOptions:bannerOptions).map(([id])=>id),draft[kind+'MediaId']?'':draft[kind])}</select></label>${kind==='avatar'?visualChoices('avatar',avatarOptions,draft.avatarMediaId?'':draft.avatar,'avatar'):''}<button id="vp-remove-${kind}" type="button" class="vh-text-button" data-vp-action="reset-${kind}" ${draft[kind+'MediaId']?'':'hidden'}>Remove uploaded ${kind}</button></div>`;
  const section=(id,label,body)=>`<section class="vp-studio-section" id="vp-section-${id}" role="tabpanel" aria-labelledby="vp-tab-${id}" ${editor.section===id?'':'hidden'}><header><h3>${label}</h3><button type="button" class="vh-text-button vp-section-reset" data-vp-action="reset-section" data-section="${id}" aria-label="Reset ${esc(SECTIONS.find(section=>section[0]===id)[1])} to saved values" hidden>Reset section</button></header>${body}</section>`;
  app.showDialog('Edit profile','Preview your changes, then save when you’re ready.',`<form class="vp-editor vp-studio" id="vp-editor" data-vp-form="profile" data-section="${editor.section}" data-mobile-pane="${editor.mobilePane}"><div class="vp-editor-toolbar"><div><p id="vp-save-state" class="vp-save-state" role="status">${dirty?'Unsaved changes':'All changes saved'}</p><p class="vp-error" id="vp-error" role="alert"></p></div><div class="vp-actions"><button class="vh-primary" type="submit" ${!dirty||busy?'disabled':''}>Save profile</button><button class="vh-secondary" type="button" data-vp-action="discard">Discard changes</button></div></div><div id="vp-conflict" hidden></div><div class="vp-mobile-panes" role="group" aria-label="Profile editor view"><button type="button" data-vp-action="mobile-pane" data-pane="edit" aria-pressed="${editor.mobilePane==='edit'}">Edit</button><button type="button" data-vp-action="mobile-pane" data-pane="preview" aria-pressed="${editor.mobilePane==='preview'}">Preview</button></div><div class="vp-studio-layout"><div class="vp-edit-pane"><nav class="vp-section-tabs" role="tablist" aria-label="Profile sections">${SECTIONS.map(([id,label])=>`<button type="button" id="vp-tab-${id}" data-vp-action="section" data-section="${id}" role="tab" aria-controls="vp-section-${id}" aria-selected="${editor.section===id}" tabindex="${editor.section===id?'0':'-1'}">${label}</button>`).join('')}</nav><div class="vp-section-stack">${section('identity','Your identity',`<p class="vp-fine">Your actual username stays readable and searchable. Account email and sign-in details never appear on your profile.</p><label class="vh-field">Display name<input name="displayName" dir="auto" value="${esc(draft.displayName)}" minlength="2" maxlength="32" required autocomplete="nickname"></label><label class="vh-field">Bio<textarea name="bio" dir="auto" rows="4" maxlength="240">${esc(draft.bio)}</textarea></label><label class="vh-field">Status<input name="status" dir="auto" value="${esc(draft.status)}" maxlength="80"></label><p class="vp-fine">Username: @${esc(profile.username||'')}</p>`)}${section('images','Avatar & banner',`<div class="vp-media-fields" aria-label="Profile images">${imageFields('avatar')}${imageFields('banner')}<p class="vp-fine">Images up to 8 MiB. Avatars use a square crop; banners use a 3:1 crop. Your avatar is basic identity for permitted friends and shared-community viewers. Your banner follows Profile details audience.</p><details class="vp-format-help"><summary>Supported image formats</summary><p>JPEG, PNG/APNG, GIF, WebP, AVIF, HEIC/HEIF, BMP, ICO, SVG and uncompressed TIFF. GIFs retain animation; other animated images become still photos. Still AVIF requires a compatible browser; animated AVIF is unsupported. SVG supports self-contained vector artwork. Larger or unsupported image variants show a clear error.</p></details></div><p id="vp-media-state" class="vp-media-state" role="status" tabindex="-1" hidden></p><button id="vp-cancel-image" type="button" class="vh-text-button" data-vp-action="cancel-image" hidden>Cancel image</button><div id="vp-crop-root" tabindex="-1"></div><div id="vp-gif-setting" ${gifMedia(projection(draft).avatarMedia)||gifMedia(projection(draft).bannerMedia)?'':'hidden'}><label class="vp-check"><input type="checkbox" name="animationEnabled" ${draft.animationEnabled?'checked':''}>Allow GIF playback on my profile</label><p class="vp-fine">GIFs start only when a viewer chooses Play. Reduced motion takes priority.</p></div>`)}${section('style','Profile style',`${lookChoices()}<h4>Accent</h4><input type="hidden" name="accent" value="${validProfileAccent(draft.accent)||'ice'}">${visualChoices('accent',accentOptions,draft.accent,'accent')}<label class="vp-custom-accent" for="vp-accent-picker"><span>Custom profile color</span><input type="color" id="vp-accent-picker" value="${accentColor(draft.accent)}" aria-describedby="vp-accent-code"><output id="vp-accent-code" for="vp-accent-picker">${accentColor(draft.accent).toUpperCase()}</output></label><h4>Banner preset</h4>${visualChoices('banner',bannerOptions,draft.bannerMediaId?'':draft.banner,'banner')}<p class="vp-fine">Choosing a banner preset removes your uploaded banner from the draft. Your saved profile changes only after Save.</p><h4>Name style</h4><select class="vp-select-fallback" hidden tabindex="-1" aria-hidden="true" name="nameStyle" aria-label="Name style">${options(['plain','serif','mono'],draft.nameStyle)}</select>${visualChoices('nameStyle',[['plain','Plain'],['serif','Serif'],['mono','Mono']],draft.nameStyle)}<h4>Profile frame</h4><select class="vp-select-fallback" hidden tabindex="-1" aria-hidden="true" name="profileFrame" aria-label="Profile frame">${options(['none','line','halo'],draft.profileFrame)}</select>${visualChoices('profileFrame',[['none','None'],['line','Line'],['halo','Halo']],draft.profileFrame)}<p class="vp-fine">Name treatments preserve your actual name. Frames appear on profile cards. Viewer readability and reduced-motion choices take priority.</p><div id="vp-saved-looks"></div>`)}${section('decorations','Decorations & earned badges',`<h4>Beside your name</h4><p class="vp-fine">Choose a collected free decoration. This is cosmetic and does not grant a role or achievement.</p><div id="vp-decoration-options" role="status">Loading your collected decorations…</div><div id="vp-badge-fields">${badgeFields(profile,draft.badgeOrder)}</div><p class="vp-fine">Earned badges record real published requirements. Inspect a badge to read its criteria and issuer.</p>`)}${section('showcase','Arrange your gifts','<div id="vp-showcase-editor" role="region" aria-label="Gift showcase editor"><p class="vp-fine">The editor is unavailable. Reopen the profile to retry. Removing a showcase item keeps it in your inventory.</p></div>')}${section('visibility','Choose your audience',`<label class="vh-field">Profile details<select name="detailsVisibility">${options(['shared','friends','private','public'],draft.detailsVisibility)}</select></label><p class="vp-fine">Controls your bio, status, banner, accent, name style, frame and earned badges. Basic name, username and permitted avatar can still appear to people who interact with you.</p><label class="vh-field">Gift collection & showcase<select name="collectionVisibility">${options(['shared','friends','private','public'],draft.collectionVisibility)}</select></label><dl class="vp-audience-help"><dt>Private</dt><dd>Only you can see this category.</dd><dt>Friends</dt><dd>Accepted friends.</dd><dt>Shared</dt><dd>Accepted friends and people in a shared community.</dd><dt>Public</dt><dd>Any signed-in viewer; this does not create an anonymous public page.</dd></dl><p class="vp-fine">Blocking always takes priority. Full profiles require an accepted friendship, shared community or Public details. A Public collection can be available separately. Use Audience view to check the result.</p><button type="button" class="vh-secondary" data-vp-action="preview-audience">Preview an audience</button>`)}</div></div><aside class="vp-preview-pane" aria-label="Live profile preview"><header><h3>Live preview</h3><label for="vp-preview-audience">View as</label><select id="vp-preview-audience" data-vp-audience aria-label="Preview audience">${[['self','Yourself'],['friend','Accepted friend'],['community','Community member'],['other','Other signed-in viewer'],['blocked','Blocked viewer']].map(([id,label])=>`<option value="${id}" ${editor.audience===id?'selected':''}>${label}</option>`).join('')}</select></header><nav class="vp-preview-tabs" role="group" aria-label="Preview context">${PREVIEWS.map(([id,label])=>`<button type="button" data-vp-action="preview" data-mode="${id}" aria-pressed="${editor.previewMode===id}">${label}</button>`).join('')}</nav><p id="vp-preview-summary" class="vp-fine"></p><div id="vp-live-preview">${previewHTML(draft)}</div></aside></div></form>`);
  editor.preview=audienceProjection(projection(draft),editor.audience||'self');syncImageControls();syncBadgeChoices($('vp-editor'));syncStudioChoices();previewSummary();editorStatus();mountStudioExtras(editor);observeStudioToolbar(editor);positionPreview();renderConflict();if(editor.cropFile)mountCrop(editor.cropFile,editor.cropKind,editor.cropClientId);
 }
 function focusShowcaseInstance(instanceId){if(!editor||typeof instanceId!=='string'||!instanceId||instanceId.length>200)return;selectSection('showcase');const snapshot=editor;if(typeof snapshot.showcase?.focusInstance==='function')Promise.resolve(snapshot.showcase.focusInstance(instanceId)).catch(reason=>{if(editor===snapshot)error(reason);});}
 async function edit({section:requestedSection,instanceId}={}){sync();if(busy&&editor){error(Error('Wait for the current profile save to finish.'));return;}if(dirty&&editor){showEditor(editor.profile,editor.draft||editor.pending||clean(editor.profile));if(requestedSection)selectSection(requestedSection);if(instanceId)focusShowcaseInstance(instanceId);return;}const current=guard(),ticket=app.showDialog('Edit profile','', '<div id="vp-editor-result" role="status">Loading saved profile…</div>');try{const [result]=await Promise.all([app.request('/api/profiles/me'),app.loadFeature?.('collection')]);if(!current()||ticket!==state().dialogGeneration)return;cached=result.profile;showEditor(result.profile);if(requestedSection)selectSection(requestedSection);if(instanceId)focusShowcaseInstance(instanceId);}catch(reason){
   if(!current()||ticket!==state().dialogGeneration)return;
   const node=$('vp-editor-result');if(node)node.innerHTML=`<p>The profile editor could not load.</p><button type="button" class="vh-secondary" data-vp-action="retry-editor" data-section="${esc(requestedSection||'identity')}" data-instance="${esc(instanceId||'')}">Retry</button>`;
   else error(reason);
  }}
 function formValue(form){
  const data=new FormData(form),draft=editor?.draft||{},read=(name,fallback)=>{const value=data.get(name);return value===null||value===undefined?fallback:value;};
  return {avatarMediaId:draft.avatarMediaId||null,bannerMediaId:draft.bannerMediaId||null,displayName:String(read('displayName',draft.displayName||'')),bio:String(read('bio',draft.bio||'')),status:String(read('status',draft.status||'')),avatar:String(data.get('avatar')||draft.avatar||'moon'),banner:String(data.get('banner')||draft.banner||'midnight'),accent:String(read('accent',draft.accent||'ice')),detailsVisibility:String(read('detailsVisibility',draft.detailsVisibility||'shared')),collectionVisibility:String(read('collectionVisibility',draft.collectionVisibility||'shared')),animationEnabled:data.get('animationEnabled')==='on',badgeOrder:[0,1,2].map(i=>data.get('badge'+i)).filter(Boolean),equippedId:draft.equippedId||null,nameStyle:String(read('nameStyle',draft.nameStyle||'plain')),profileFrame:String(read('profileFrame',draft.profileFrame||'none')),showcaseScene:draft.showcaseScene||'desk',showcaseFinish:draft.showcaseFinish||'graphite',showcaseSlots:slots({showcaseSlots:editor?.showcase?.value?.()||draft.showcaseSlots||[]})};
 }
 function updatePreview(form,presetField,textField){
  if(!editor||!form)return;
  const previous=editor.draft;
  if(textField&&previous[textField.name]===textField.value)return;
  const value=textField?{...previous,[textField.name]:textField.value}:formValue(form);
  if(!textField){
   for(const kind of ['avatar','banner'])if(presetField===kind||value[kind]!==previous[kind])usePreset(kind);
   value.avatarMediaId=editor.draft.avatarMediaId;value.bannerMediaId=editor.draft.bannerMediaId;
  }
  editor.draft=value;dirty=!!editor.cropFile||!equal(clean(value),clean(editor.committed));
  const conflict=editor.conflict;
  const revised=conflict?.fields.filter(name=>!equal(previous[name],value[name]))||[];
  if(revised.length){
   for(const name of revised){conflict.mine[name]=value[name];conflict.choices[name]='mine';}
   conflict.pending=conflict.pending.filter(name=>!revised.includes(name));
   renderConflict();
  }
  patchPreview(value);
  if(!textField){syncImageControls();syncBadgeChoices(form);syncStudioChoices();}
  editorStatus();
 }
 function writeDraftFields(form,value){
  if(!form)return;for(const name of ['displayName','bio','status','accent','detailsVisibility','collectionVisibility','nameStyle','profileFrame']){const field=form.querySelector(`[name="${name}"]`);if(field&&field.value!==value[name])field.value=value[name];}
  for(const kind of ['avatar','banner']){const field=form.querySelector(`[name="${kind}"]`);if(field)field.value=value[kind+'MediaId']?'':value[kind];}
  const animated=form.querySelector('[name="animationEnabled"]');if(animated)animated.checked=!!value.animationEnabled;
  for(let i=0;i<3;i++){const field=form.querySelector(`[name="badge${i}"]`);if(field)field.value=value.badgeOrder[i]||'';}
  syncBadgeChoices(form);
 }
 function changedPayload(value,base,profile){const fields=Object.keys(value).filter(name=>!equal(value[name],base[name])),payload={baseValues:{}};if(profile.revision!==undefined)payload.expectedRevision=profile.revision;for(const name of fields){payload[name]=value[name];payload.baseValues[name]=base[name];}return {fields,payload};}
 function shortValue(name,value){if(name.endsWith('MediaId'))return value?'Uploaded image':'Preset';if(name==='showcaseSlots')return value.length?value.map(slot=>'Slot '+slot.slot+(slot.showSender?' · sender shown':'')).join(', '):'No showcased gifts';if(name==='badgeOrder')return value.length?value.join(', '):'No displayed badges';if(value===null||value==='')return 'Empty';return typeof value==='boolean'?(value?'Enabled':'Disabled'):String(value).slice(0,240);}
 function renderConflict(){const root=$('vp-conflict');if(!root||!editor)return;const conflict=editor.conflict;root.hidden=!conflict;if(!conflict)return;root.innerHTML=`<section class="vp-conflict-panel" tabindex="-1"><h3>Changed on another device</h3><p>Your draft is still here. Choose which version to keep for each conflicting field, then Save profile.</p>${conflict.fields.map(name=>`<fieldset><legend>${esc(FIELD_LABELS[name]||name)}</legend><div><p><b>Your draft</b><span>${esc(shortValue(name,conflict.mine[name]))}</span></p><p><b>Saved version</b><span>${esc(shortValue(name,editor.committed[name]))}</span></p></div><button type="button" class="vh-secondary" data-vp-action="conflict-mine" data-field="${name}" aria-pressed="${conflict.choices[name]==='mine'}">Keep my ${esc((FIELD_LABELS[name]||name).toLowerCase())}</button><button type="button" class="vh-secondary" data-vp-action="conflict-saved" data-field="${name}" aria-pressed="${conflict.choices[name]==='saved'}">Use saved version</button></fieldset>`).join('')}<p role="status">${conflict.pending.length?conflict.pending.length+' field'+(conflict.pending.length===1?'':'s')+' still need a choice.':dirty?'Resolution ready. Save profile when you are ready to publish.':'Your draft matches the saved profile.'}</p></section>`;}
 function receiveConflict(profile,fields,form){if(!editor)return;const local=formValue(form),old=editor.committed,saved=clean(profile);for(const name of Object.keys(saved))if(equal(local[name],old[name]))local[name]=saved[name];editor.profile=profile;editor.committed=saved;editor.draft=local;const valid=fields.filter(name=>name in saved);editor.conflict={fields:valid,pending:[...valid],choices:{},mine:Object.fromEntries(valid.map(name=>[name,local[name]]))};refreshBadgeFields(local.badgeOrder);writeDraftFields(form,local);editor.showcase?.update?.({profile,draft:local,busy:false});dirty=!!editor.cropFile||!equal(clean(local),saved);renderConflict();patchPreview(local);syncImageControls();syncStudioChoices();syncBadgeChoices(form);editorStatus();error(Error('This profile changed on another device. Your edits are preserved; review the highlighted fields.'));}
 function resolveConflict(name,useSaved){if(!editor?.conflict?.fields.includes(name))return;const form=$('vp-editor');if(form)editor.draft=formValue(form);editor.draft[name]=JSON.parse(JSON.stringify(useSaved?editor.committed[name]:editor.conflict.mine[name]));editor.conflict.choices[name]=useSaved?'saved':'mine';editor.conflict.pending=editor.conflict.pending.filter(field=>field!==name);writeDraftFields(form,editor.draft);editor.showcase?.update?.({profile:editor.profile,draft:editor.draft,busy:false});dirty=!!editor.cropFile||!equal(clean(editor.draft),clean(editor.committed));renderConflict();patchPreview(editor.draft);syncImageControls();syncStudioChoices();editorStatus();
  syncBadgeChoices(form);
  if(!editor.conflict.pending.length){const notice=$('vp-error');if(notice)notice.textContent='';}
  const choice=useSaved?'conflict-saved':'conflict-mine';
  $('vp-conflict')?.querySelector?.('[data-vp-action="'+choice+'"][data-field="'+name+'"]')?.focus?.({preventScroll:true});
 }
 function applySavedProfile(profile,submitted,form,snapshot){
  const local=formValue(form),saved=clean(profile),attempted=Object.keys(submitted).filter(name=>!equal(submitted[name],snapshot.committed[name])),changedAgain=attempted.filter(name=>!savedMatches(name,saved[name],submitted[name]));if(changedAgain.length){receiveConflict(profile,changedAgain,form);return;}for(const name of Object.keys(saved))if(equal(local[name],submitted[name]))local[name]=saved[name];
  cached=profile;Object.assign(state().account,{displayName:profile.displayName,bio:profile.bio,status:profile.status,avatar:profile.avatar,avatarMedia:profile.avatarMedia,bannerMedia:profile.bannerMedia,nameStyle:profile.nameStyle,profileFrame:profile.profileFrame});
  snapshot.profile=profile;snapshot.committed=saved;snapshot.draft=local;snapshot.saved=true;snapshot.conflict=null;if(local.bannerMediaId===saved.bannerMediaId)snapshot.restoreBannerWithStyle=false;
  cancelStaged([profile.avatarMedia?.id,profile.bannerMedia?.id,local.avatarMediaId,local.bannerMediaId]);snapshot.uploads.delete(profile.avatarMedia?.id);snapshot.uploads.delete(profile.bannerMedia?.id);
  if(!snapshot.cropFile&&snapshot.mediaState?.phase!=='error'&&local.avatarMediaId===submitted.avatarMediaId&&local.bannerMediaId===submitted.bannerMediaId)snapshot.mediaState={phase:'idle'};
  refreshBadgeFields(local.badgeOrder);writeDraftFields(form,local);snapshot.showcase?.update?.({profile,draft:local,busy:false});dirty=!!snapshot.cropFile||!equal(clean(local),saved);renderConflict();patchPreview(local);syncImageControls();syncStudioChoices();syncBadgeChoices(form);
  const failure=$('vp-error');if(failure&&!snapshot.cropFile&&snapshot.mediaState?.phase!=='error')failure.textContent='';
  if(state().view==='you')app.render();else app.refreshChrome?.();app.announce(dirty?'Earlier profile changes saved. Your newer edits are still unsaved.':'Profile saved.');window.VoidCosmetics?.refresh?.();
 }
 async function save(form){
  if(busy||!editor)return;updatePreview(form);if(editor.cropFile){error(Error(editor.mediaState?.phase==='uploading'?'Wait for the image upload to finish before saving your profile.':'Upload or cancel the selected image before saving your profile.'));selectSection('images');focusMedia(editor.mediaState?.phase==='ready');return;}
  if(editor.conflict?.pending.length){error(Error('Choose a version for the conflicting fields before saving.'));$('vp-conflict')?.scrollIntoView?.({block:'start'});return;}if(!dirty)return;
  const current=guard(),ticket=state().dialogGeneration,snapshot=editor,submitted=clean(formValue(form)),base=clean(editor.committed),{fields,payload}=changedPayload(submitted,base,editor.profile),serial=++writeSerial,valid=()=>current()&&ticket===state().dialogGeneration&&editor===snapshot&&form.isConnected!==false;
  busy=true;writeVersion++;editorStatus();snapshot.showcase?.update?.({busy:true});
  try{const result=await app.request('/api/profiles/me',payload);if(valid())applySavedProfile(result.profile,submitted,form,snapshot);}
  catch(reason){if(!valid())return;let response=reason.response||reason.data;
   if(reason.code==='profile_conflict'){
    if(!response?.profile)try{response={...response,...await app.request('/api/profiles/me')};}catch(_){}
    if(!valid())return;if(response?.profile){const conflicts=response.conflicts||fields.filter(name=>!equal(clean(response.profile)[name],base[name])&&!equal(clean(response.profile)[name],submitted[name]));receiveConflict(response.profile,conflicts.length?conflicts:fields,form);}else error(Error('This profile changed on another device. Your draft is preserved. Reconnect and retry to review the saved version.'));return;
   }
   const uncertain=reason.status>=500||reason.name==='AbortError'||/timed out|connection|network|unreadable|failed to fetch/i.test(reason.message||'');
   if(uncertain){snapshot.reconciling=true;editorStatus();try{const result=await app.request('/api/profiles/me');if(!valid())return;const remote=clean(result.profile);if(fields.every(name=>savedMatches(name,remote[name],submitted[name]))){applySavedProfile(result.profile,submitted,form,snapshot);return;}const conflicts=fields.filter(name=>!equal(remote[name],base[name])&&!equal(remote[name],submitted[name]));if(conflicts.length){receiveConflict(result.profile,conflicts,form);return;}const local=formValue(form);for(const name of Object.keys(remote))if(equal(local[name],base[name]))local[name]=remote[name];snapshot.profile=result.profile;snapshot.committed=remote;snapshot.draft=local;writeDraftFields(form,local);snapshot.showcase?.update?.({profile:result.profile,draft:local,busy:false});patchPreview(local);syncImageControls();syncStudioChoices();error(Error((reason.message||'The save was not confirmed.')+' Your draft is preserved; the saved version was checked. Review and retry when ready.'));}catch(_){if(valid())error(Error('The save could not be confirmed. Your draft is still here. Reconnect and retry; do not discard it unless you intend to.'));}finally{snapshot.reconciling=false;}}
   else error(reason);
  }finally{if(serial===writeSerial)busy=false;if(valid()){snapshot.showcase?.update?.({busy:false});dirty=!!snapshot.cropFile||!equal(clean(snapshot.draft),clean(snapshot.committed));editorStatus();}}
 }
 function beforeCloseDialog(){if(editor?.suspended){showEditor(editor.profile,editor.draft);return false;}if(busy&&editor){error(Error('Wait for the current profile save to finish.'));return false;}if(!dirty||!editor)return true;if(discardPrompt)return false;const form=$('vp-editor');if(!form)return true;const value=formValue(form),profile=editor.profile;discardPrompt=true;editor.showcase?.dispose?.();stopGIFs();window.VoidProfileMedia?.disposeAll();app.showDialog('Discard profile changes?','Your newer edits have not been saved.', '<div class="vp-actions"><button class="vh-danger" data-vp-action="confirm-discard">Discard changes</button><button class="vh-secondary" data-vp-action="keep-editing">Keep editing</button></div>');editor.pending=value;editor.profile=profile;return false;}
 async function viewCollection(id,offset=0){const current=guard(),ticket=app.showDialog('Gift collection','The owner controls who can see this collection.', '<div id="vp-collection" role="status">Loading collection…</div>');try{const result=await app.request('/api/cosmetics/collections/'+encodeURIComponent(id)+'?offset='+offset);if(!current()||ticket!==state().dialogGeneration)return;const node=$('vp-collection');if(node)node.innerHTML=(result.scope==='legacy'?'<p class="vp-fine">Shared legacy gifts. The full collectible inventory is private.</p>':'')+(result.instances.map(item=>`<article class="vp-collection-item">${art(item.catalog_id)}<span>${esc(item.name||item.catalog_id.replace(/^gift-/,'').replaceAll('-',' '))}${item.model?.familyName?`<small>${esc(item.model.familyName)} · ${esc(item.model.tier)}</small>`: ''}</span></article>`).join('')||'<p class="vp-private">No gift instances in this collection.</p>');if(result.total>30)node?.insertAdjacentHTML('beforeend',`<div class="vp-actions"><button class="vh-secondary" data-vp-action="collection-page" data-account="${esc(id)}" data-offset="${Math.max(0,offset-30)}" ${offset?'':'disabled'}>Previous</button><span>${offset+1}–${Math.min(offset+30,result.total)} of ${result.total}</span><button class="vh-secondary" data-vp-action="collection-page" data-account="${esc(id)}" data-offset="${offset+30}" ${result.page.hasMore?'':'disabled'}>Next</button></div>`);}catch(reason){if(current()&&ticket===state().dialogGeneration){const node=$('vp-collection');if(node)node.textContent='This collection is private or unavailable.';}}}
 function inspectProfileItem(kind,id,profileId=identity,instanceId){
  const current=guard();if(!id)return;const inspect=kind==='badge'?window.VoidCosmetics?.openBadge:window.VoidCosmetics?.openItem;if(typeof inspect!=='function')return app.announce('Item details could not load. Refresh and try again.');const form=$('vp-editor'),snapshot=form?.isConnected?editor:null,restore=()=>{if(!current())return;if(snapshot&&editor===snapshot){showEditor(snapshot.profile,snapshot.draft);return;}return openProfile(profileId);};
  if(snapshot&&form?.isConnected){if(busy){error(Error('Wait for the current profile save to finish.'));return;}updatePreview(form);snapshot.suspended=true;snapshot.showcase?.dispose?.();stopGIFs();window.VoidProfileMedia?.disposeAll();}
  if(kind==='badge'){if(!window.VoidCosmetics?.openBadge)return app.announce('Badge details could not load. Refresh and try again.');return window.VoidCosmetics.openBadge(id,{profileId,returnTo:restore,returnLabel:snapshot?'Back to editor':'Back to profile'});}
  if(!window.VoidCosmetics?.openItem)return app.announce('Gift inspection could not load. Refresh and try again.');return window.VoidCosmetics.openItem(id,{instanceId,profileId,returnTo:restore,returnLabel:snapshot?'Back to editor':'Back to profile'});
 }
 function action(name,button){
  if(name==='tap-gift')return playGift(button);
  if(name==='retry-profile')return openProfile(button.dataset.account,button.dataset.compact==='true');
  if(name==='retry-editor')return edit({section:button.dataset.section,instanceId:button.dataset.instance});
  if(name==='move-badge')return moveBadge(button);
  if(name==='reset-section')return resetSection(button.dataset.section,$('vp-editor'));
  if(name==='choose-look'&&editor){const look=STUDIO_LOOKS.find(item=>item.id===button.dataset.look);if(look)applyLook(look,editor);return;}

  if(name==='section')return selectSection(button?.dataset?.section);if(name==='preview')return selectPreview(button?.dataset?.mode);if(name==='preview-audience'){selectPreview('audience');return setMobilePane('preview');}if(name==='mobile-pane')return setMobilePane(button?.dataset?.pane);if(name==='preset')return preset(button?.dataset?.field,button?.dataset?.value);
  if(name==='equip'&&editor){const id=button?.dataset?.item||null;if(id&&!editor.decorations?.some(item=>item.id===id))return;updatePreview($('vp-editor'));editor.draft.equippedId=id;dirty=!!editor.cropFile||!equal(clean(editor.draft),clean(editor.committed));syncStudioChoices();patchPreview(editor.draft);editorStatus();return;}
  if(name==='retry-decorations'&&editor){editor.decorations=null;return mountStudioExtras(editor);}if(name==='conflict-mine')return resolveConflict(button?.dataset?.field,false);if(name==='conflict-saved')return resolveConflict(button?.dataset?.field,true);
  if(name==='toggle-gifs')return toggleGIFs(button);if(name==='inspect-gift')return inspectProfileItem('gift',button?.dataset?.item,button?.dataset?.account||identity,button?.dataset?.instance);if(name==='inspect-badge')return inspectProfileItem('badge',button?.dataset?.badge,button?.dataset?.account||identity);if(name==='edit')return edit();if(name==='popover')return openProfile(identity,true);if(name==='full')return openProfile(button.dataset.account||identity);if(name==='collection-page')return viewCollection(button.dataset.account,Number(button.dataset.offset)||0);if(name==='collection')return viewCollection(button.dataset.account||identity);if(name==='cancel-image')return cancelImage();
  if(name==='discard'){if(beforeCloseDialog()){editor?.showcase?.dispose?.();window.VoidProfileMedia?.disposeAll();editor=null;app.closeDialog();}return;}if(name==='keep-editing'&&editor)return showEditor(editor.profile,editor.pending||editor.draft||clean(editor.profile));if((name==='reset-avatar'||name==='reset-banner')&&editor){usePreset(name.slice(6));updatePreview($('vp-editor'));return;}if(name==='badge-directory')return inspectProfileItem('badge','profile-authored',identity);
  if(name==='confirm-discard'){cancelStaged();editor?.showcase?.dispose?.();editor?.toolbarObserver?.disconnect?.();stopGIFs();window.VoidProfileMedia?.disposeAll();dirty=false;editor=null;discardPrompt=false;app.closeDialog();}
 }
 function init(bridge){if(app)return;app=bridge;sync();document.addEventListener('visibilitychange',()=>{if(document.hidden){stopScene();stopGIFs();}});document.addEventListener('close',event=>{if(event.target.id==='home-dialog'){stopScene();stopGIFs();}},true);window.addEventListener('voidline:theme',updateGIFControls);window.addEventListener('pagehide',()=>{stopScene();stopGIFs();editor?.showcase?.dispose?.();window.VoidProfileMedia?.disposeAll();});document.addEventListener('error',photoError,true);document.addEventListener('click',event=>{const button=event.target.closest('[data-vp-action],[data-vp-award]');if(!button||!state().account)return;event.preventDefault();if(button.dataset.vpAward)return Promise.resolve(inspectProfileItem('badge',button.dataset.vpAward,button.dataset.account||identity)).catch(error);Promise.resolve(action(button.dataset.vpAction,button)).catch(error);});document.addEventListener('submit',event=>{if(event.target.dataset.vpForm!=='profile'||!state().account)return;event.preventDefault();save(event.target);});document.addEventListener('change',event=>{if(event.target.hasAttribute?.('data-vp-audience')&&editor){updatePreview($('vp-editor'));editor.audience=['self','friend','community','other','blocked'].includes(event.target.value)?event.target.value:'self';renderStudioPreview();return;}if(event.target.dataset.vpFile&&state().account&&editor){const file=event.target.files?.[0];if(file)mountCrop(file,event.target.dataset.vpFile);event.target.value='';}});for(const type of ['input','change'])document.addEventListener(type,event=>{const target=event.target;if(target.id==='vp-accent-picker'&&editor&&state().account){preset('accent',target.value);return;}if(target.dataset.vpFile||target.dataset.crop||!target.name)return;const form=target.closest('[data-vp-form="profile"]');if(form&&state().account)updatePreview(form,['avatar','banner'].includes(target.name)?target.name:undefined,['displayName','bio','status'].includes(target.name)?target:null);});window.addEventListener('voidline:cosmetics-changed',event=>{sync();const editing=()=>!!$('vp-editor')?.isConnected;if(!identity||event.detail?.accountId!==identity||editing()||dirty)return;const current=guard(),version=writeVersion;app.request('/api/profiles/me').then(result=>{if(!current()||version!==writeVersion||editing()||dirty)return;cached=result.profile;Object.assign(state().account,{avatarMedia:cached.avatarMedia,bannerMedia:cached.bannerMedia});if(state().view==='you')app.render();}).catch(()=>{});});document.addEventListener('keydown',event=>{const button=event.target.closest?.('[data-vp-action="section"]');if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const index=SECTIONS.findIndex(([id])=>id===button.dataset.section),next=event.key==='Home'?0:event.key==='End'?SECTIONS.length-1:(index+(event.key==='ArrowRight'?1:-1)+SECTIONS.length)%SECTIONS.length;selectSection(SECTIONS[next][0]);$('vp-tab-'+SECTIONS[next][0])?.focus?.({preventScroll:true});});window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});}
 const extension={id:'profiles',init,profileHTML,openProfile,openPopover:id=>openProfile(id,true),hasUnsavedChanges:()=>dirty,beforeCloseDialog,handles:name=>name==='profile'||name==='profile-view',handleAction:name=>{if(name==='profile'){edit();return true;}if(name==='profile-view'){openProfile(identity);return true;}return false;},onAccount:refresh,onLock(){stopScene();editor?.showcase?.dispose?.();editor?.toolbarObserver?.disconnect?.();stopGIFs();identity='';epoch++;writeVersion++;writeSerial++;cached=null;editor=null;dirty=false;busy=false;discardPrompt=false;window.VoidProfileMedia?.disposeAll();}};
 async function draftGiftQuote(text,stillAvailable){
  const current=guard();
  if(busy||!stillAvailable()||typeof text!=='string'||!text.trim())return;
  await edit({section:'identity'});
  if(!current()||!stillAvailable()||busy||!editor)return;
  const field=$('vp-editor')?.elements.namedItem('bio');
  if(!field)return;
  const next=field.value.trim()?field.value+'\n'+text:text;
  field.focus();
  if(next.length>field.maxLength)return error(Error('Your bio needs more room for this dedication. Shorten it and try again. Your bio is unchanged.'));
  field.value=next;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  app.announce('Dedication added to your private draft. Check your profile audience before saving.');
 }
 window.VoidProfilesPanel=Object.freeze({extension,openProfile,edit,draftGiftQuote,profileCard,avatar,audienceProjection});
 function register(){if(window.VoidHome?.registerExtension)window.VoidHome.registerExtension(extension);}
 window.addEventListener('voidline:home-ready',register,{once:true});register();
})();
