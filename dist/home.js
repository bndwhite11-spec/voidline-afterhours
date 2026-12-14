/* VOIDLINE production entry. Account content remains locked until the server session resolves. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icons = {call:'M6 3h3l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v3a3 3 0 0 1-3.4 3C10 19.9 4.1 14 3 6.4A3 3 0 0 1 6 3Z',chats:'M4 4h16v12H9l-5 4V4Z',servers:'M4 4h16v5H4zm0 11h16v5H4zM8 9v6m8-6v6',you:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 22v-3a8 8 0 0 1 16 0v3',plus:'M12 4v16M4 12h16',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14m5 12 6 6',close:'m6 6 12 12M6 18 18 6',shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z',bookmark:'M6 3h12v18l-6-4-6 4V3Z',settings:'M4 7h16M4 17h16M8 4v6m8 4v6',signout:'M9 4H4v16h5m5-13 5 5-5 5M8 12h11',copy:'M8 8h12v13H8zM15 8V3H3v12h5',download:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5'};
  Object.assign(icons,{friends:'M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M16 5a4 4 0 0 1 0 8m2 1a6 6 0 0 1 4 6v1',collection:'m12 3 8 5-8 5-8-5 8-5Zm-8 9 8 5 8-5m-16 4 8 5 8-5',mic:'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0V4ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8',inbox:'M4 4h16v16H4zM4 13h5l2 3h2l2-3h5',reply:'m9 5-6 6 6 6v-4h5c3 0 5 2 7 5-1-7-4-10-12-10V5Z',edit:'m15 3 6 6M3 21l5-1L21 7l-4-4L4 16l-1 5Z',trash:'M4 6h16M8 6V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7',pin:'m15 3 6 6-4 1-3 4v4l-3-3-7 7m1-17 3 3h4l4-4',attach:'m8 13 7-7a4 4 0 0 1 6 6L10 23a6 6 0 0 1-8-8L13 4',smile:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9h.1M16 9h.1M8 14s1 3 4 3 4-3 4-3',thread:'M4 4h16v13H9l-5 4V4ZM8 8h8M8 12h5',more:'M4 12h.1M12 12h.1M20 12h.1'});
  const icon = name => `<svg class="vh-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name] || icons.shield}"/></svg>`;
  const offline = document.documentElement.dataset.offline === 'true' || location.protocol === 'file:';
  const state = {phase:'loading',config:null,account:null,session:null,authentication:null,csrf:'',communities:[],communityId:null,channelId:null,channels:[],members:[],messages:[],older:false,view:'chats',generation:0,dialogGeneration:0,error:'',loading:false,drawer:false,readPositions:new Map(),secure:null,secureStatus:null,secureRooms:[],secureInvitations:[],enrollmentConfig:null,secureRoomId:null,secureMessages:[],secureOutbox:[],secureDrafts:new Map(),secureLoading:false,secureError:'',verification:null,listFilter:'all',secureThreadRoot:null,secureActionBusy:false,secureDraftIssue:'',authView:'login',authBusy:false,credentialsBusy:false,accountRecovery:null,recoveryReturn:'home',nativeConversations:[],nativeId:null,nativeMeta:null,nativeMessages:[],nativeOlder:false,nativeCursor:0,nativeChangeCursor:0,nativeError:'',nativeConnection:'',nativeDrafts:new Map(),nativeAcknowledged:new Set(),nativeListLoaded:false,nativeListError:'',nativeListPage:{limit:50,offset:0,hasMore:false},nativeLoading:false,nativePollBusy:false,nativeMode:null,nativePermissions:{canSend:false},nativeListFilter:'all',nativeListCursors:[null],nativeListPageIndex:0,nativeListTotal:0,nativeListRefreshedAt:0,nativeListCheckedAt:0,nativeListActivityRevision:'',nativeListHasNewActivity:false,nativeCatchingUp:false,nativeRetryAt:0,nativePollFailures:0,nativeViewed:new Map(),nativeMentions:[]};
  let root,dialog,priorFocus,controller=null,secureScript=null,sessionEvents=null,toastTimer,renderedContext=null,passkeyScript=null,reauthContinuation=null,restoringRoute=false,routeStepDepth=0,resumeSerial=0,draftSerial=0,voiceSession=null;const mediaURLs=new Set();const extensions=[];let secureConnectionMarker=null,secureProviderAuth=null,verificationDialogTicket=null;let secureTimelineSerial=0,secureRoomsSerial=0;let nativePollSerial=0,nativeListSerial=0,nativeCatchupTimer=null,mentionSearchSerial=0,nativeRealtime=null,nativeRealtimeScope='',nativeLastCheck=0;const nativeQueues=new Map(),nativeQueueLoads=new Map(),nativeMarkupCache=new Map(),nativeScrollFeeds=new WeakSet();let nativeMarkupScope='',nativeTickTask=null,nativeSidebarRefresh=null;let writerHandoff=null,requestWriterSwitch=null,credentialSubmission=null;
  const composingInputs=new WeakSet();
  let suspendedSession=null,expiredDraft=null;
  let signupInspection=null,authSignoutPending=false;
  const mark = '<svg class="vh-mark" viewBox="0 0 240 240" aria-hidden="true"><path d="m112 18 28 16-64 38v88l36 21v35l-70-41V58z" fill="currentColor"/><path d="m128 41 70 41v89l-70 41v-35l36-21V95l-36-21z" fill="currentColor" opacity=".65"/><path d="m106 102 28-16v51l-28 16z" fill="currentColor"/></svg>';
  const secureReady=()=>state.secureStatus?.phase==='ready';
  // The offline download contains every asset inline. The live entry declares its
  // authenticated and optional assets in inert templates in the original cascade order.
  function needsFeature(name) {
    return window.VoidFeatures ? !window.VoidFeatures.ready(name) :
      !offline && document.documentElement.dataset.featureManifest === 'true';
  }
  function loadFeature(name) {
    if (!needsFeature(name)) return Promise.resolve();
    if (!window.VoidFeatures) return Promise.reject(Error('The component loader could not start. Reopen VOIDLINE and try again.'));
    return window.VoidFeatures.load(name);
  }
  const actionFeatures = Object.freeze({
    'encryption-status':'workspace',
    'cosmetics-collection':'collection', 'cosmetics-inbox':'collection', 'gift-collections':'collection',
    data:'export', 'review-local':'archive', 'native-attach':'media', 'native-voice':'media', 'voice-note':'media'
  });
  let featureIntent = 0;
  function prepareAction(name, button, feature, intent) {
    // A deliberate destination change supersedes a restored URL immediately,
    // including while both requests are awaiting the same feature bundle.
    const destination = name === 'you' || name === 'cosmetics-collection';
    const navigation = destination ? ++resumeSerial : null;
    if (destination) restoringRoute = false;
    const current = guard(), dialogVersion = state.dialogGeneration;
    const active = () => current() && intent === featureIntent && dialogVersion === state.dialogGeneration
      && (!destination || navigation === resumeSerial);
    announce('Loading ' + ({collection:'collection tools',media:'media tools',export:'export tools',archive:'archive tools'}[feature] || 'tools') + '…');
    return loadFeature(feature).then(() => {
      if (active()) { announce(''); return action(name, button); }
    }, error => { if (active()) announce(error.message); });
  }

  const extensionFor = action => extensions.find(module=>module.handles?.(action));
  function profileHTML(account) {return extensions.map(module=>module.profileHTML?.(account)).find(Boolean)||`<div class="vh-profile-preview" data-theme="${esc(account.theme||'obsidian')}"><span class="vh-avatar">${esc((account.displayName||'?').slice(0,1).toUpperCase())}</span><h2>${esc(account.displayName)}</h2><button class="vh-username" data-home="copy-username">@${esc(account.username)} ${icon('copy')}</button><p>${esc(account.bio||'Add a bio in your profile settings.')}</p>${account.status?`<small>${esc(account.status)}</small>`:''}</div>`;}
  const formats=[
    ['Bold','**','**'],['Italic','*','*'],['Strike','~~','~~'],['Code','`','`'],
    ['Code block','```\n','\n```'],['Quote','> ',''],['Spoiler','||','||'],['Link','https://','']
  ];
  const emojis=['👍','❤️','😂','🔥','🙌','🎉','👋','😊','👀','🤝','✨','🙏','😅','😢','✅','🌙'];
  function formatTools(){
    return `<details class="vh-format"><summary title="Formatting and emoji" aria-label="Formatting and emoji">Aa</summary>
      <div role="group" aria-label="Insert formatting">
        ${formats.map(([label],i)=>`<button type="button" data-format="${i}">${label}</button>`).join('')}
        ${emojis.map(emoji=>`<button type="button" data-insert="${emoji}">${emoji}</button>`).join('')}
      </div></details>`;
  }
  function insertFormat(input,index,emoji){
    if(!input||input.disabled||composingInputs.has(input))return;
    const start=input.selectionStart,end=input.selectionEnd;
    let text=input.value.slice(start,end);
    let [,before,after]=formats[index]||['',emoji,''];
    if(emoji)text='';
    if(before==='> '){
      if(start&&input.value[start-1]!=='\n')before='\n> ';
      text=text.replaceAll('\n','\n> ');
    }
    if(before==='https://'&&/^https?:\/\//i.test(text))before='';
    const insertion=before+text+after;
    if(input.value.length+insertion.length-(end-start)>input.maxLength)return announce('Shorten the message before adding formatting.');
    input.setRangeText(insertion,start,end,'end');
    input.focus();
    input.setSelectionRange(start+before.length,start+before.length+text.length);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function formatText(value) {
    const parts=String(value||'').split(/(```[\s\S]*?```|`[^`\n]+`)/g);
    return parts.map((part,i)=>{
      if(i%2)return part.startsWith('```')?`<pre><code>${esc(part.slice(3,-3).replace(/^\w*\n/,'').replace(/\n$/,''))}</code></pre>`:`<code>${esc(part.slice(1,-1))}</code>`;
      return part.split(/(https?:\/\/[^\s<>]+|\*\*[^*\n]+\*\*|\*[^*\n]+\*|~~[^~\n]+~~|\|\|[^|]+\|\||^> [^\n]+)/gmi).map((token,j)=>{
        if(!(j%2))return esc(token);
        if(/^https?:\/\//i.test(token)){try{const url=new URL(token);if(['https:','http:'].includes(url.protocol))return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(token)}</a>`;}catch(_){}}
        if(token.startsWith('**'))return `<strong>${esc(token.slice(2,-2))}</strong>`;
        if(token.startsWith('*'))return `<em>${esc(token.slice(1,-1))}</em>`;
        if(token.startsWith('~~'))return `<s>${esc(token.slice(2,-2))}</s>`;
        if(token.startsWith('> '))return `<span class="vh-quote">${esc(token.slice(2))}</span>`;
        if(token.startsWith('||'))return `<button type="button" class="vh-spoiler" aria-expanded="false"><span>Reveal spoiler</span><span hidden>${esc(token.slice(2,-2))}</span></button>`;
        return esc(token);
      }).join('');
    }).join('');
  }
  function pushRoute(hash,{replace=false}={}) {if(restoringRoute||credentialToken('verify-email')||credentialToken('reset-password')||signupLinkPresent())return;const value=location.pathname+location.search+hash;if(value===location.pathname+location.search+location.hash)return;const method=replace||typeof history.pushState!=='function'?'replaceState':'pushState';history[method](null,'',value);}
  function getConversationTargets(){return [...state.nativeConversations.map(c=>({kind:'native',targetId:c.id,name:nativeTitle(c),unread:Number(c.unreadCount)||0,isDirect:c.kind==='dm',lastMessage:c.lastMessage,updatedAt:c.updatedAt,avatar:c.kind==='dm'?c.participants?.find(p=>p.id!==state.account?.id):null,avatarKind:c.kind==='group'?'group':'person',favorite:!!c.favorite,pinned:!!c.pinned,archived:!!c.archived,muted:!!c.muted,folderId:c.folderId||null,serverFiltered:state.nativeListPage.scope==='account'&&state.nativeListFilter===currentFilter()})),...state.secureRooms.map(room=>({kind:'matrix',targetId:room.id,name:room.name,unread:Number(room.unreadCount)||0,isDirect:room.isDirect===true,lastMessage:room.lastMessage,updatedAt:room.updatedAt})),...state.channels.map(item=>({kind:'channel',targetId:item.id,name:item.name,communityId:state.communityId,unread:Number(item.unread_count)||0}))];}
  function currentFilter(){const filter=window.VoidOrganize?.getPreferences?.()?.listFilter||state.listFilter||'all';return state.view==='chats'&&filter==='communities'||state.view==='servers'&&filter==='dms'?'all':filter;}
  function filterTargets(targets){const filter=currentFilter(),native=targets.filter(t=>t.kind==='native'&&t.serverFiltered),others=targets.filter(t=>!(t.kind==='native'&&t.serverFiltered));const filtered=window.VoidOrganize?.filterTargets?window.VoidOrganize.filterTargets(others,filter):others.filter(target=>filter==='all'||filter==='unread'&&target.unread>0||filter==='dms'&&target.isDirect===true||filter==='communities'&&target.kind==='channel');return [...native,...filtered];}
  function filtersHTML(){const selected=currentFilter();return `<div class="vh-list-filters" role="group" aria-label="Conversation filter">${[['all','All'],['unread','Unread'],['favorites','Favorites'],...(state.view==='servers'?[]:[['dms','DMs']])].map(([id,label])=>`<button data-home="list-filter" data-filter="${id}" class="${selected===id?'is-active':''}" aria-pressed="${selected===id}">${label}</button>`).join('')}</div>`;}
  async function setListFilter(filter){if(!['all','unread','favorites','dms','communities','archived'].includes(filter)&&!/^folder:/.test(filter))return;state.listFilter=filter;if(filter==='communities'&&state.view!=='servers')view('servers');else if(filter==='dms'&&state.view==='servers')view('chats');if(window.VoidOrganize?.setFilter)await window.VoidOrganize.setFilter(filter);else await onConversationFilterChange(filter);render();}
  async function onConversationFilterChange(filter=currentFilter()){state.nativeListCursors=[null];state.nativeListPageIndex=0;state.nativeListFilter=filter;return refreshNativeConversations(true,0,{filter,reset:true});}
  const sidebarEntries = '[data-home-native], [data-home-room], [data-home-channel], [data-home-community]';
  function sidebarPosition() {
    const list = root?.querySelector?.('.vh-sidebar-scroll');
    if (!list || !list.scrollTop) return null;
    const top = list.getBoundingClientRect().top;
    const row = Array.from(list.querySelectorAll(sidebarEntries)).find(item => item.getBoundingClientRect().bottom > top);
    return {scope:list.dataset.list, scroll:list.scrollTop, key:row ? sidebarKey(row) : null, offset:row ? row.getBoundingClientRect().top - top : 0};
  }
  function sidebarKey(item) {
    for (const name of ['homeNative','homeRoom','homeChannel','homeCommunity']) {
      if (item.dataset[name]) return name + ':' + item.dataset[name];
    }
    return null;
  }
  function restoreSidebar(position) {
    if (!position) return;
    const list = root.querySelector('.vh-sidebar-scroll');
    if (!list || list.dataset.list !== position.scope) return;
    list.scrollTop = position.scroll;
    const row = Array.from(list.querySelectorAll(sidebarEntries)).find(item => sidebarKey(item) === position.key);
    if (row) list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top - position.offset;
  }
  function refreshChrome() {
    const aside = state.account && root?.querySelector?.('.vh-sidebar');
    if (!aside || aside.contains(document.activeElement)) return;
    const position = sidebarPosition(), template = document.createElement('template');
    template.innerHTML = sidebar();
    if (template.content?.firstElementChild) {
      aside.replaceWith(template.content.firstElementChild);
      restoreSidebar(position);
    }
  }
  function restoreActionFocus(key){if(!key)return;document.querySelector?.(`[data-secure-action="${key.action}"][data-event="${key.id}"]`)?.focus?.({preventScroll:true});}

  const community = () => state.communities.find(c=>c.id===state.communityId);
  const channel = () => state.channels.find(c=>c.id===state.channelId);
  const guard = () => {const generation=state.generation,id=state.account?.id;return ()=>generation===state.generation&&id===state.account?.id;};
  function announce(text) { const n=$('home-announcer');if(n)n.textContent=text;const toast=$('home-toast');if(toast){clearTimeout(toastTimer);toast.textContent=text;toast.hidden=false;toastTimer=setTimeout(()=>{toast.hidden=true;},6500);} }
  function navKey() {return 'voidline.account.navigation.v1.'+state.account.id;}
  function remember() {if(!state.account)return;try{sessionStorage.setItem(navKey(),JSON.stringify({view:state.view,communityId:state.communityId,channelId:state.channelId,roomId:state.secureRoomId,nativeConversationId:state.nativeId}));}catch(_){/* navigation is optional */}}
  async function request(path,body) {
    const current=guard();
    const options={method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'}};
    if(body!==undefined){options.headers['content-type']='application/json';options.headers['x-voidline-auth']='1';options.headers['x-voidline-csrf']=state.csrf;options.body=JSON.stringify({...body,expectedAccountId:state.account?.id});}
    const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),15000);options.signal=timeout.signal;
    try{
      const response=await fetch(path,options);let data;try{data=await response.json();}catch(_){throw Error('The server returned an unreadable response. Please retry.');}
      if(!response.ok){const error=Error(data.error?.message||'This action could not finish. Please retry.');error.code=data.error?.code;error.status=response.status;error.response=data;
        if((response.status===401||error.code==='account_suspended')&&state.account&&current()&&!['reauthentication_required','invalid_credentials','invalid_password','invalid_recovery','recovery_failed','mfa_required','passkey_verification_required','passkey_required'].includes(error.code)){
          const expired=response.status===401&&state.session?.expiresAt>0&&state.session.expiresAt<=Date.now();
          expiredDraft=expired?currentUnsentText():null;
          lock();state.phase='welcome';state.error=error.code==='account_suspended'?'This account is suspended. Sign-in access is restricted.':'Your session expired. Sign in again to continue.';render();}
        throw error;
      }return data;
    }catch(error){if(error.name==='AbortError')throw Error('The connection timed out. Your information has not been cleared.');throw error;}
    finally{clearTimeout(timer);}
  }
  function lock({suspend=false}={}) {
    if(state.account)state.authView='login';
    window.VoidTheme?.reset?.();if(!window.VoidTheme)for(const node of[document.documentElement,document.body]){node.dataset.vhSimpleProfiles='false';node.classList?.remove('vh-high-contrast','vh-reduced-motion');}writerHandoff=null;requestWriterSwitch=null;secureConnectionMarker=null;clearNativeState(suspend);for(const module of extensions)module.onLock?.();state.accountRecovery=null;
    clearLoginChallenge();pendingEmailCode=null;state.generation++;state.dialogGeneration++;reviewedAttachment=null;if(recoveryAcknowledgement){recoveryAcknowledgement(false);recoveryAcknowledgement=null;}controller?.abort();controller=null;
    const secure=state.secure;state.secure=null;state.secureStatus=null;state.secureRooms=[];state.secureInvitations=[];state.secureRoomId=null;state.secureThreadRoot=null;state.secureMessages=[];state.secureOutbox=[];state.securePermissions={};state.secureDraftIssue='';state.secureDrafts.clear();state.verification=null;if(secure?.disconnect)Promise.resolve(secure.disconnect({revokeSession:false})).catch(()=>{});
    if(reauthContinuation){reauthContinuation.reject(Error('Account verification was cancelled.'));reauthContinuation=null;}
    state.account=null;state.session=null;state.authentication=null;state.csrf='';state.communities=[];state.channels=[];state.members=[];state.messages=[];state.communityId=null;state.channelId=null;state.readPositions.clear();state.error='';state.drawer=false;closeDialog(false);if(dialog)dialog.innerHTML='';
  }
  function brand() {return '<span class="vh-wordmark">'+mark+'<span><b>VOIDLINE</b><small>AFTERHOURS</small></span></span>';}
  function topbar() {return `<header class="vh-topbar"><button data-home="home" aria-label="Voidline home">${brand()}</button>${state.account && state.phase!=='loading'?`<button class="vh-quick-search" data-home="search">${icon('search')}<span>Search Voidline</span><kbd>Ctrl / ⌘ K</kbd></button>${writerHandoff?'<button id="home-tab-switch" class="vh-text-button" data-home="secure-handoff-review">Tab switch request</button>':''}<button class="vh-icon-button" data-home="you" aria-label="Account settings">${icon('you')}</button>`:'<span class="vh-edition">CHATS · SERVERS · YOUR PEOPLE</span>'}</header>`;}
  function googleAuthHTML(){if(!state.config?.google?.configured)return '';const returnTo=location.pathname+location.search+(credentialToken('verify-email')?'#you':location.hash);return `<div class="vh-auth-separator"><span>or</span></div><a class="vh-google" href="${esc((state.config.google.signInPath||'/api/auth/google/start')+'?returnTo='+encodeURIComponent(returnTo))}" target="_top">Continue with Google</a>${credentialToken('verify-email')?'<p class="vh-field-help">After signing in with Google, reopen your email link to confirm it.</p>':''}`;}
  const passwordServerErrors=new WeakMap();
  function passwordField(label,name,autocomplete='current-password',confirm=false) {
    const id='home-'+name,mode=name==='passwordConfirm'?'confirm':autocomplete==='new-password'?'new':'current';
    const feedback=mode==='new'?`<div class="vh-password-feedback" id="${id}-feedback" data-password-feedback data-strength="empty"><div class="vh-password-meter" aria-hidden="true"><span class="vh-password-meter-fill"></span></div><div class="vh-password-caption"><span class="vh-password-strength" data-password-strength role="status" aria-live="polite" aria-atomic="true">Password strength</span><span class="vh-password-length" data-password-length>12 character minimum</span></div><p class="vh-password-hint" data-password-hint>Try a few unrelated words. Use 12–128 characters.</p></div>`:`<p class="vh-field-feedback" id="${id}-feedback" data-password-feedback aria-live="polite" aria-atomic="true">${mode==='confirm'?'Re-enter your password.':''}</p>`;
    return `<label class="vh-field" for="${id}">${label}<div class="vh-password-field"><input id="${id}" name="${name}" type="password" autocomplete="${autocomplete}" minlength="12" maxlength="128" data-password-input data-password-mode="${mode}" aria-describedby="${id}-feedback" ${confirm?'':'required'}><button class="vh-text-button" type="button" data-home="toggle-password" data-input="${id}" aria-controls="${id}" aria-pressed="false">Show</button></div>${feedback}</label>`;
  }
  // Guidance stays on this device and never changes the server's password policy.
  function passwordStrength(value) {
    const length=value.length;
    if(!length)return {level:'empty',label:'Password strength',hint:'Try a few unrelated words. Use 12–128 characters.'};
    if(length<12)return {level:'short',label:'Too short',hint:`Add ${12-length} more ${length===11?'character':'characters'} to reach the minimum.`};
    if(length>128)return {level:'short',label:'Too long',hint:'Use no more than 128 characters.'};
    const normalized=value.normalize('NFKC').toLowerCase(),compact=normalized.replace(/[^\p{L}\p{N}]/gu,''),unique=new Set(normalized.replace(/\s/gu,'')).size;
    const predictable=unique<5||/^(.{1,32})\1+$/u.test(normalized)||!!compact&&/^(.{1,32})\1+$/u.test(compact)||/(?:012345|123456|234567|345678|456789|987654|abcdef|qwerty|asdfgh|zxcvbn)/.test(compact)||/^(?:password|p[a4@]ssw[o0]rd|letmein|welcome|admin|iloveyou|voidline)\d*$/i.test(compact);
    if(predictable)return {level:'weak',label:'Easy to guess',hint:'Try unrelated words instead of common or repeated patterns.'};
    const varied=/[\p{L}]/u.test(value)&&/[\p{N}\p{P}\p{S}]/u.test(value);
    if((length>=16&&unique>=8)||(length>=14&&unique>=10&&varied))return {level:'strong',label:'Strong password',hint:'Long and varied. Keep it unique to this account.'};
    return {level:'fair',label:'Good start',hint:'Add another word to make your password stronger.'};
  }
  function updatePasswordFeedback(input,{validate=false,message=''}={}) {
    const mode=input?.dataset?.passwordMode;if(!mode)return true;
    const field=input.closest('.vh-field'),feedback=field?.querySelector('[data-password-feedback]');if(!feedback)return true;
    if(message)passwordServerErrors.set(input,message);
    message=passwordServerErrors.get(input)||'';
    if(validate)input.dataset.passwordValidated='true';
    const value=input.value,checked=input.dataset.passwordValidated==='true';let invalid=false,matched=false;
    if(mode==='new'){
      const result=passwordStrength(value),level=message?'weak':result.level;
      feedback.dataset.strength=level;input.dataset.strength=level;
      const label=feedback.querySelector('[data-password-strength]');if(label.textContent!==(message?'Choose another password':result.label))label.textContent=message?'Choose another password':result.label;
      feedback.querySelector('[data-password-length]').textContent=value.length?`${value.length} ${value.length===1?'character':'characters'}`:'12 character minimum';
      feedback.querySelector('[data-password-hint]').textContent=message||(checked&&!value?'Enter a password to continue.':result.hint);
      invalid=!!message||checked&&(value.length<12||value.length>128);
    }else if(mode==='confirm'){
      const primary=input.form?.querySelector('[data-password-mode="new"]'),password=primary?.value||'';
      matched=!!value&&password.length>=12&&password.length<=128&&value===password;
      invalid=checked&&!matched;
      feedback.textContent=matched?'Passwords match':invalid?(value?'Your passwords don’t match yet.':'Re-enter your password to continue.'):'Re-enter your password.';
      input.dataset.strength=matched?'strong':invalid?'short':'empty';
    }else{
      invalid=!!message||checked&&(value.length<12||value.length>128);
      feedback.textContent=message||(invalid?(!value?'Enter your password.':value.length<12?'Your password needs at least 12 characters.':'Use no more than 128 characters.'):'');
      input.dataset.strength=invalid?'short':'empty';
    }
    feedback.classList.toggle('is-error',invalid);feedback.classList.toggle('is-success',matched);
    field.querySelector('.vh-password-field')?.classList.toggle('is-invalid',invalid);
    field.querySelector('.vh-password-field')?.classList.toggle('is-valid',matched);
    if(invalid)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
    return !invalid;
  }
  function passwordInputChanged(input,{edited=true}={}) {
    if(!input?.dataset?.passwordMode)return;
    if(edited)passwordServerErrors.delete(input);
    updatePasswordFeedback(input);
    if(input.dataset.passwordMode==='new'){
      const confirmation=input.form?.querySelector('[data-password-mode="confirm"]');if(confirmation)updatePasswordFeedback(confirmation);
    }
  }
  function validatePasswordFields(form) {
    let firstInvalid;
    for(const input of form.querySelectorAll?.('[data-password-input]')||[])if(!updatePasswordFeedback(input,{validate:true})&&!firstInvalid)firstInvalid=input;
    firstInvalid?.focus();return !firstInvalid;
  }
  function credentialToken(kind){const token=new URLSearchParams((location.hash||'').slice(1)).get(kind);return token&&/^[a-f0-9]{64}$/.test(token)?token:null;}
  function takeGoogleFailure(){
    const params=new URLSearchParams(location.search||'');
    if(!params.has('auth_error'))return '';
    const code=params.get('auth_error');
    params.delete('auth_error');
    const query=params.toString();
    history.replaceState(null,'',location.pathname+(query?'?'+query:'')+location.hash);
    switch(code){
      case 'cancelled':return 'Google sign-in was cancelled. Try again or use your password.';
      case 'expired':return 'Google sign-in expired. Start again from this page.';
      case 'provider_unavailable':return 'Google sign-in is temporarily unavailable. Try again later.';
      case 'invalid_response':return 'Google sign-in could not be verified. Please try again.';
      default:return '';
    }
  }
  function resetLinkPresent(){return new URLSearchParams((location.hash||'').slice(1)).has('reset-password');}
  function clearResetLink(){history.replaceState(null,'',location.pathname+location.search);}
  function finishSignupLink(){
    const invite=credentialToken('join');
    history.replaceState(null,'',location.pathname+location.search+(invite?'#join='+invite:''));
    signupInspection=null;
  }
  function signupLinkPresent(){return new URLSearchParams((location.hash||'').slice(1)).has('signup-email');}
  function signupLinkWelcome(){
    const token=credentialToken('signup-email'),inspection=signupInspection?.token===token?signupInspection:null,failed=!token||inspection?.status==='error';
    const title=failed?'This link could not be verified':'Checking your email link';
    return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-intro">${authIllustration()}<h1>${title}</h1><p>${failed?'Signup links expire after 10 minutes and can only be used once.':'Keep this tab open while we check the link.'}</p></section><section class="vh-auth-card" aria-label="${title}">${failed?`<p class="vh-error" role="alert">${esc(inspection?.error||'This signup link is invalid. Request a new one to continue.')}</p><button class="vh-primary" data-home="auth-restart-signup">Request a new link</button>${token?'<button class="vh-text-button" data-home="auth-retry-signup">Try this link again</button>':''}`:'<p role="status" aria-live="polite">Verifying signup link…</p>'}<div class="vh-auth-footer"><button class="vh-text-button" data-home="auth-login">Back to login</button></div></section></main>`;
  }
  async function inspectSignup(){
    if(state.account||!signupLinkPresent())return;
    const token=credentialToken('signup-email');if(!token){signupInspection=null;state.phase='welcome';render();return;}
    const current=guard(),inspection={token,status:'loading'};signupInspection=inspection;state.phase='welcome';state.error='';render();
    try{const result=await request('/api/auth/register/email/inspect',{emailToken:token});if(!current()||state.account||credentialToken('signup-email')!==token||signupInspection!==inspection)return;
      if(typeof result.email!=='string'||!Number.isFinite(Number(result.expiresAt)))throw Error('This link could not be verified. Request a new one.');
      Object.assign(inspection,{status:'ready',email:result.email,expiresAt:result.expiresAt});render();
    }catch(error){if(current()&&!state.account&&signupInspection===inspection&&credentialToken('signup-email')===token){Object.assign(inspection,{status:'error',error:error.message});render();}}
  }
  function authLinkPrompt(){
    if(!state.account||authSignoutPending)return;
    const signup=signupLinkPresent();
    if(!signup&&!resetLinkPresent())return;
    if(!signup&&!credentialToken('reset-password')){
      clearResetLink();announce('This reset link is invalid. Request a new link from the login page.');return;
    }
    const flow=signup?'signup':'reset';
    const title=signup?'Create another account?':'Continue with password reset?';
    const explanation=signup?'You are already signed in. To use this signup link, first sign out of your current account. Its conversations and profile will remain on that account.':'Sign out first to use this link. The password will only change for the account that requested the link, after you submit a new password.';
    showDialog(title,explanation,`${formError}<button class="vh-primary" data-home="${flow}-signout-continue">Sign out and ${signup?'continue signup':'reset password'}</button><button class="vh-secondary" data-home="${flow}-keep-account">Stay on this account</button>`);
  }
  async function authSignoutContinue(kind){
    if(authSignoutPending||!state.account)return;
    const token=credentialToken(kind);
    if(!token)return announce('This link is invalid. Request a new link.');
    authSignoutPending=true;
    for(const button of dialog.querySelectorAll('button'))button.disabled=true;
    dialog.setAttribute('aria-busy','true');announce('Signing out…');
    try{await logout({kind,token,ticket:state.dialogGeneration});}
    finally{authSignoutPending=false;dialog.removeAttribute('aria-busy');}
  }
  function passwordMethods(){return state.authentication?.methods||['password'];}
  function authIllustration(){return `<div class="vh-auth-art" aria-hidden="true"><svg viewBox="0 0 480 320" focusable="false"><defs><linearGradient id="vh-auth-metal" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#f1f0e8"/><stop offset=".28" stop-color="#aeb8bf"/><stop offset=".44" stop-color="#e6ebeb"/><stop offset=".49" stop-color="#667580"/><stop offset="1" stop-color="#a6b1b7"/></linearGradient><linearGradient id="vh-auth-edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#48535e"/><stop offset=".5" stop-color="#242e37"/><stop offset="1" stop-color="#596772"/></linearGradient><linearGradient id="vh-auth-paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2ddcf"/><stop offset="1" stop-color="#bdb9ab"/></linearGradient></defs><path d="M33 269h414" stroke="#2b313a"/><ellipse cx="248" cy="255" rx="155" ry="18" fill="#000" opacity=".24"/><g transform="rotate(-5 245 235)"><path d="m80 212 240-19 60 56-240 24Z" fill="#7a7c77"/><path d="m80 207 241-19 60 56-241 24Z" fill="url(#vh-auth-paper)" stroke="#f3ecdb" stroke-width="1.2"/><path d="m321 188-5 39 65 17Z" fill="#c6c4b8"/><path d="m316 227 22-14 43 31" fill="none" stroke="#928f83"/><path d="m105 222 62-5m-55 14 43-3" stroke="#656b65" stroke-width="1.3"/><text x="123" y="254" fill="#414a43" font-size="10" font-family="ui-monospace,monospace" letter-spacing="1.7">AFTERHOURS</text><path d="m245 249 43-4" stroke="#68745c" stroke-width="3"/></g><path d="M95 234c-36-10-49 17-23 28 16 7 34-9 24-18-11-10-28 5-21 10" fill="none" stroke="#697780" stroke-width="5"/><path d="M95 232c-36-10-49 17-23 28 16 7 34-9 24-18-11-10-28 5-21 10" fill="none" stroke="#c1c9cc" stroke-width="2"/><g transform="translate(155 6) rotate(-7 100 120)"><path d="m106 22 29 17-68 40v94l39 23v31l-75-43V65Z" fill="url(#vh-auth-edge)" stroke="#121a21" stroke-width="2"/><path d="m98 12 29 17-68 40v94l39 23v31l-75-43V55Z" fill="url(#vh-auth-metal)" stroke="#cbd2d3" stroke-width="1"/><path d="m23 55 8 10v119l-8-10Z" fill="#677780"/><path d="m59 69 8 10v94l-8-10Z" fill="#364650"/><path d="m98 186 8 10v31l-8-10Z" fill="#36434e"/><path d="m114 37 75 44v94l-75 44v-31l39-23V92l-39-24Z" fill="url(#vh-auth-edge)" stroke="#121a21" stroke-width="2"/><path d="m106 27 75 44v94l-75 44v-31l39-23V82l-39-24Z" fill="url(#vh-auth-metal)" stroke="#cbd2d3" stroke-width="1"/><path d="m181 71 8 10v94l-8-10Z" fill="#35424c"/><path d="m106 178 8 10v31l-8-10Z" fill="#53616c"/><path d="m83 92 30-17v55l-30 18Z" fill="url(#vh-auth-edge)" stroke="#111a20" stroke-width="1.3"/><path d="m77 84 30-17v55l-30 18Z" fill="url(#vh-auth-metal)" stroke="#cbd2d3" stroke-width="1"/><path d="m107 67 6 8v55l-6-8Z" fill="#495964"/><path d="m25 56 72-41m11 15 70 41M60 70v90m48 20 34-20" fill="none" stroke="#f5f3e9" stroke-width="1" opacity=".7"/><path d="m31 94 9-5m-9 9 9-5m116 27 10-6m-10 11 10-6m-45 73 11-6" stroke="#5d6a71" stroke-width=".8" opacity=".6"/></g></svg></div>`;}
  let loginChallenge=null;
  const loginChallengeKey='voidline.pending-login-code.v1';
  function clearLoginChallenge(){
    loginChallenge=null;
    try{sessionStorage.removeItem(loginChallengeKey);}catch(_){}
  }
  function restoreLoginChallenge(){
    if(signupLinkPresent()||credentialToken('reset-password')||credentialToken('verify-email'))return;
    try{
      const stored=JSON.parse(sessionStorage.getItem(loginChallengeKey)||'null');
      if(stored&&typeof stored.challengeId==='string'&&stored.challengeId.length<=128&&Number.isFinite(stored.expiresAt)&&stored.expiresAt>Date.now())loginChallenge=stored;
      else clearLoginChallenge();
    }catch(_){}
  }
  function storeLoginChallenge(result){
    if(result.requiresEmailCode!==true||typeof result.challengeId!=='string'||!result.challengeId||!Number.isFinite(result.expiresAt))throw Error('The sign-in code could not be confirmed. Try signing in again.');
    loginChallenge={challengeId:result.challengeId,expiresAt:result.expiresAt,email:result.email||''};
    // Only a tab-scoped reference is needed to resume after switching to a mail app.
    try{sessionStorage.setItem(loginChallengeKey,JSON.stringify({challengeId:result.challengeId,expiresAt:result.expiresAt}));}catch(_){}
  }
  function loginCodePage(){
    const expired=loginChallenge.expiresAt<=Date.now();
    return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-intro">${authIllustration()}<h1>Check your email</h1><p>Enter the 8-digit code sent to ${loginChallenge.email?esc(loginChallenge.email):'your verified email'} to finish signing in.</p></section>
      <section class="vh-auth-card" aria-label="Verify sign-in"><form class="vh-form" data-home-form="login-email-code">
        <label class="vh-field">Sign-in code<input name="code" type="text" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="one-time-code" spellcheck="false" aria-describedby="login-code-expiry" required autofocus></label>
        <p class="vh-field-help" id="login-code-expiry">${expired?'This code has expired. Sign in again to request another.':'Expires at '+esc(time(loginChallenge.expiresAt))+'. Use your most recent code.'}</p>
        ${formError}<button class="vh-primary" type="submit"${expired?' disabled':''}>Verify and log in</button>
        <div class="vh-auth-footer"><button type="button" class="vh-text-button" data-home="login-code-resend"${expired?' disabled':''}>Send another code</button><button type="button" class="vh-text-button" data-home="login-code-back">Back to login</button></div>
      </form></section></main>`;
  }
  function welcome() {
    if(offline)return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-card"><span class="vh-eyebrow">OFFLINE COPY</span><h1>Your saved archive</h1><p>Account sign-in and online conversations are available in the hosted app.</p><a class="vh-primary" href="https://voidline-afterhours.pipedcactus1.chatgpt.site/" target="_blank" rel="noopener noreferrer">Open Voidline</a><button class="vh-secondary" data-home="data">Review previous local archive</button></section></main>`;
    if(signupLinkPresent()&&(signupInspection?.token!==credentialToken('signup-email')||signupInspection?.status!=='ready'))return signupLinkWelcome();
    if(loginChallenge&&!signupLinkPresent()&&!resetLinkPresent())return loginCodePage();
    if(resetLinkPresent()&&!credentialToken('reset-password')&&!signupLinkPresent()){
      return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-card"><h1>Invalid password reset link</h1><p class="vh-error" role="alert">Open the complete link in your email or request a new one.</p><button class="vh-primary" data-home="auth-request-reset">Request a new reset link</button><button class="vh-text-button" data-home="auth-cancel-reset">Back to login</button></section></main>`;
    }
    const strictEmail=state.config?.email?.registration==='verified-email',verifiedSignup=!!credentialToken('signup-email');
    const view=verifiedSignup?'register':state.authView,register=view==='register',recover=view==='recover',emailRequest=view==='email-recover',emailReset=!!credentialToken('reset-password');
    const emailStart=strictEmail&&register&&!verifiedSignup,legacyLogin=view==='legacy-login',emailLogin=strictEmail&&!legacyLogin&&!register&&!recover&&!emailReset&&!emailRequest;
    const signupUnavailable=emailStart&&!state.config.email.configured;
    const title=emailReset?'Choose a new password':register?'Create your account':recover||emailRequest?'Recover your account':'Welcome back';
    const copy=emailReset?'Use this link once within 10 minutes. Changing your password signs out other devices. Encrypted-message recovery is separate.':register?(verifiedSignup?'Your email link is ready. Choose a public username and a password.':emailStart?'Verify a private email address, then choose your public username and password.'+(inviteToken(location.href)?' The email link will include your community invitation.':''):'Choose a username and password to get started.'):emailRequest?'We can send a reset link to the verified private email on your account.':recover?'Use your most recent 64-character account recovery code. Resetting your password signs out other devices. Encrypted-message recovery is separate.':legacyLogin?'Use the username and password of an account that has no verified email yet.':'Log in to your chats, communities and profile.';
    const kind=emailReset?'email-reset':emailRequest?'email-request':emailStart?'signup-email-request':register?'register':recover?'recover':'login';
    const usernameField=emailReset?'':emailStart?'<label class="vh-field">Private email<input type="email" name="email" maxlength="254" autocomplete="email" autocapitalize="none" spellcheck="false" required autofocus></label>':`<label class="vh-field">${register||recover||legacyLogin?'Username':emailLogin?'Verified email':'Username or verified email'}${register?'<span>Public handle · 3–24 letters, numbers or underscores. Start with a letter.</span>':''}<input name="username" ${emailLogin?'type="email" inputmode="email"':''} autocomplete="username" autocapitalize="none" spellcheck="false" ${register||recover?'minlength="3" maxlength="24" pattern="[a-zA-Z][a-zA-Z0-9_]{2,23}"':'maxlength="254"'} required autofocus></label>`;
    return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-intro">${authIllustration()}<h1>${title}</h1><p>${copy}</p></section><section class="vh-auth-card" aria-label="${title}">${recover||emailRequest||emailReset?'':`<div class="vh-auth-tabs" role="group" aria-label="Account access"><button data-home="auth-login" class="${register?'':'is-active'}" aria-pressed="${!register}">Log in</button><button data-home="auth-register" class="${register?'is-active':''}" aria-pressed="${register}">Create account</button></div>`}${credentialToken('verify-email')?'<p class="vh-note">Sign in to the account that requested this email change, then confirm verification.</p>':''}${verifiedSignup?`<p class="vh-note">Email: <b>${esc(signupInspection.email)}</b><br>Your email stays private. Your username is public.</p>`:''}${signupUnavailable?'<p class="vh-note" role="status">New password accounts require email verification. Email delivery is temporarily unavailable. Existing accounts can still log in.</p>':`<form data-home-form="${kind}" class="vh-form">${usernameField}${register&&!emailStart?'<label class="vh-field">Display name<span>Shown on messages. Other people can use the same name.</span><input name="displayName" autocomplete="nickname" minlength="2" maxlength="32" required></label>':''}${recover?'<label class="vh-field">Recovery code<input name="recoveryCode" autocomplete="off" spellcheck="false" required minlength="64" maxlength="64"></label>':''}${emailStart||emailRequest?'':passwordField(register?'Password':recover||emailReset?'New password':'Password','password',register||recover||emailReset?'new-password':'current-password')}${(register&&!emailStart)||recover||emailReset?`${passwordField('Confirm password','passwordConfirm','new-password')}`:''}<p class="vh-error" data-form-error role="alert">${esc(state.error||'')}</p><button class="vh-primary" type="submit">${emailRequest?'Send reset link':emailStart?'Send verification link':register?'Create account':recover||emailReset?'Reset password':'Log in'}</button></form>`}${recover||emailRequest||emailReset||verifiedSignup?'':googleAuthHTML()}<div class="vh-auth-footer">${emailReset?'<button class="vh-text-button" data-home="auth-request-reset">Request a new reset link</button><button class="vh-text-button" data-home="auth-cancel-reset">Cancel reset and log in</button>':recover||emailRequest?`<button class="vh-text-button" data-home="auth-login">Back to login</button>${emailRequest?'<button class="vh-text-button" data-home="auth-recover">Use a saved recovery code</button>':state.config?.email?.configured?'<button class="vh-text-button" data-home="auth-email-recover">Use verified email instead</button>':''}`:register?(strictEmail?verifiedSignup?'<button class="vh-text-button" data-home="auth-restart-signup">Use another email or request a new link</button>':'<p>Your email stays private. People find you by your public username.</p>':'<p>Your username is public. No email or phone number is required.</p>'):`${legacyLogin?'<button class="vh-text-button" data-home="auth-login">Use verified email instead</button>':strictEmail?'<button class="vh-text-button" data-home="auth-legacy-login">Use a username for an older account</button>':''}<button class="vh-text-button" data-home="${state.config?.email?.configured&&!legacyLogin?'auth-email-recover':'auth-recover'}">Forgot your password?</button>`}</div><nav class="vh-auth-help" aria-label="Help and policies"><a href="/install.html" target="_blank" rel="noopener noreferrer" aria-label="Install VOIDLINE on iOS, Android or PC">Install app</a><a href="/help.html#privacy" target="_blank" rel="noopener noreferrer">Privacy</a><a href="/help.html#terms" target="_blank" rel="noopener noreferrer">Terms</a><a href="/help.html#recovery" target="_blank" rel="noopener noreferrer">Recovery help</a></nav></section></main>`;
  }
  function accountRecovery() {
    return `<main id="home-main" class="vh-auth" tabindex="-1"><section class="vh-auth-intro">${mark}<h1>Save your recovery code</h1><p>This code can reset your account password if you forget it. Keep it in your password manager or another safe place.</p></section><section class="vh-auth-card"><label class="vh-field">Recovery code<textarea id="home-account-recovery" class="vh-recovery-code" readonly spellcheck="false" rows="3">${esc(state.accountRecovery||'')}</textarea></label><p class="vh-note">It is shown once. This account code does not replace your separate encrypted-message recovery keys.</p><div class="vh-dialog-actions"><button class="vh-secondary" data-home="copy-account-recovery">${icon('copy')} Copy code</button><button class="vh-primary" data-home="finish-recovery">I saved it — continue</button></div></section></main>`;
  }
  // Registration and onboarding share one mounted handle field at a time.
  let handleCheck=null;
  function cancelHandleCheck(){
    if(!handleCheck)return;
    clearTimeout(handleCheck.timer);
    handleCheck.note.textContent='';
    handleCheck=null;
  }
  function checkHandle(input){
    const kind=input.form?.dataset.homeForm;
    if(!['register','onboarding'].includes(kind))return;
    cancelHandleCheck();
    if(input.form.dataset.busy||state.authBusy)return;
    const emailToken=kind==='register'?credentialToken('signup-email'):null;
    if(!emailToken&&!state.account)return;
    let note=input.parentElement.querySelector('[data-handle-status]');
    if(!note){
      note=document.createElement('span');note.dataset.handleStatus='';
      note.id='home-handle-status';note.setAttribute('role','status');
      input.setAttribute('aria-describedby',note.id);input.after(note);
    }
    const username=input.value.toLowerCase();
    note.dataset.result='';
    if(!/^[a-z][a-z0-9_]{2,23}$/.test(username)){
      note.textContent=username?'Start with a letter, then use letters, digits or underscores.':'';
      return;
    }
    note.textContent='Checking @'+username+'…';
    const check=handleCheck={note},current=guard();
    const active=()=>handleCheck===check&&current()&&input.isConnected&&!input.form?.dataset.busy&&!state.authBusy&&input.value.toLowerCase()===username&&(kind!=='register'||credentialToken('signup-email')===emailToken);
    check.timer=setTimeout(async()=>{
      if(!active())return;
      try{
        const result=await request('/api/auth/username/check',{username,emailToken});
        if(!active())return;
        note.dataset.result=result.available?'ok':'error';
        note.textContent=result.available?'@'+username+' is available right now.':'@'+username+' is taken. Try another handle.';
      }catch(error){
        if(active())
          note.textContent=error.code==='reserved_username'||error.code==='invalid_signup_link'?error.message:'Availability will be checked when you submit.';
      }finally{if(handleCheck===check)handleCheck=null;}
    },450);
  }
  function onboarding() {return `<main id="home-main" class="vh-onboarding" tabindex="-1"><h1>What should<br>we call you?</h1><p>Choose the name people see in your profile.</p><form data-home-form="onboarding" class="vh-form"><label class="vh-field">Username<span>Public handle · 3–24 lowercase letters, numbers or underscores. Start with a letter.</span><input name="username" autocomplete="username" pattern="[a-zA-Z][a-zA-Z0-9_]{2,23}" minlength="3" maxlength="24" required autofocus></label><label class="vh-field">Display name<span>Shown on messages. Other people can use the same name.</span><input name="displayName" maxlength="32" minlength="2" required autocomplete="nickname"></label><label class="vh-field">Avatar mark <span>Optional. You can change it later.</span><select name="avatar"><option value="moon">Moon</option><option value="orbit">Orbit</option><option value="spark">Spark</option><option value="leaf">Leaf</option><option value="ghost">Ghost</option></select></label><p class="vh-error" data-form-error role="alert"></p><button class="vh-primary" type="submit">Continue ${icon('arrow')}</button></form><nav class="vh-auth-help" aria-label="Help and policies"><a href="/install.html" target="_blank" rel="noopener noreferrer" aria-label="Install VOIDLINE on iOS, Android or PC">Install app</a><a href="/help.html#privacy" target="_blank" rel="noopener noreferrer">Privacy</a><a href="/help.html#terms" target="_blank" rel="noopener noreferrer">Terms</a><a href="/help.html#recovery" target="_blank" rel="noopener noreferrer">Recovery help</a></nav></main>`;}
  function emptyHome() {
    return `<section class="vh-empty vh-first-home">
      <span class="vh-empty-mark" aria-hidden="true">${icon('chats')}</span>
      <span class="vh-eyebrow">Your space, at your pace</span>
      <h1>No conversations yet.</h1><p>Find your people, make a space together, and keep the things you love close.</p>
      <div class="vh-empty-actions">
        <button class="vh-primary" data-home="friend">${icon('friends')} Add a friend</button>
        <button class="vh-secondary" data-home="new-message">${icon('chats')} Start a conversation</button>
      </div>
      <div class="vh-home-discover">
        <section class="vh-first-communities vh-home-card" aria-labelledby="home-community-heading">
          <span class="vh-home-card-icon" aria-hidden="true">${icon('servers')}</span>
          <h2 id="home-community-heading">A place for your circle</h2><p>Join a community you know, or build one around a shared interest.</p>
          <button class="vh-empty-row" data-home="join">Join with an invite</button>
          <button class="vh-empty-row" data-home="create">Create a community</button>
        </section>
        <section class="vh-home-card" aria-labelledby="home-collection-heading">
          <span class="vh-home-card-icon" aria-hidden="true">${icon('collection')}</span>
          <h2 id="home-collection-heading">Something that’s yours</h2><p>Explore gift families, compare their models, and see what you can earn.</p>
          <button class="vh-empty-row" data-home="cosmetics-collection">Explore collectibles</button>
          <button class="vh-empty-row" data-home="profile">Customize your profile</button>
        </section>
      </div>
      <div class="vh-empty-utilities"><button class="vh-text-button" data-home="saved">Open Saved</button><span>Conversations and collections appear here as you add them.</span></div>
    </section>`;
  }

  // Touch screens have no hover. A tap on a message shows its action bar, a tap
  // elsewhere hides it, and focus moved by the app never opens one.
  function touchMessageActions(event){
    let touch=false;try{touch=!!window.matchMedia?.('(hover: none)')?.matches;}catch(_){}
    if(!touch||typeof event?.target?.closest!=='function')return;
    const message=event.target.closest('.vh-feed .vh-message'),control=event.target.closest('button,a,summary,input,textarea,audio,video');
    for(const open of document.querySelectorAll?.('.vh-message.is-touched')||[])if(open!==message)open.classList.remove('is-touched');
    if(!message)return;
    if(control){if(control.closest('.vh-message-actions')&&control.tagName!=='SUMMARY')message.classList.remove('is-touched');return;}
    // Near the top of the feed there is no room above the message, so the bar hangs below it.
    if(message.classList.toggle('is-touched')){const feed=message.closest('.vh-feed'),room=message.getBoundingClientRect().top-(feed?.getBoundingClientRect().top||0);message.classList.toggle('is-bar-below',room<64);}
  }
  function dismissNativeMenus({except=null,restoreFocus=false}={}){
    let closed=0,returnTo=null;for(const menu of document.querySelectorAll?.('.vh-native-more[open]')||[]){if(menu===except)continue;if(restoreFocus&&menu.contains?.(document.activeElement))returnTo=menu.querySelector?.('summary');menu.open=false;menu.closest?.('.vh-message')?.classList.remove('is-touched','is-bar-below');closed++;}
    returnTo?.focus?.({preventScroll:true});return closed;
  }
  function nativeMenuClick(event){const menu=event.target.closest?.('.vh-native-more');dismissNativeMenus({except:menu});if(menu&&event.target.closest?.('button,a'))dismissNativeMenus({restoreFocus:true});}
  // Eight fixed avatar tones chosen from a stable hash of the account id, so
  // people are distinguishable at a glance. Styles live in CSS (strict CSP).
  function avatarTone(id){let hash=0;for(const character of String(id||''))hash=(hash*31+character.charCodeAt(0))>>>0;return hash%8;}
  // One short entrance when the open destination changes. A full re-render soon
  // after navigation (loading to loaded) continues the same animation by its
  // elapsed time instead of restarting it.
  let paneKey='',paneChangedAt=0;
  function paneMotion(){
    const key=state.phase!=='ready'?'':state.view+':'+(nativeKey()||state.secureRoomId||'');
    if(key!==paneKey){paneKey=key;paneChangedAt=Date.now();}
    const main=$('home-main'),elapsed=Date.now()-paneChangedAt;
    if(!key||typeof main?.animate!=='function'||elapsed>=220||document.documentElement?.classList?.contains('vh-reduced-motion'))return;
    try{if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;main.animate([{opacity:0,transform:Number(window.innerWidth)<=860?'translateX(18px)':'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,delay:-elapsed,easing:'cubic-bezier(.2,.7,.2,1)'});}catch(_){}
  }
  function avatarHTML(value,name=''){
    const profile=value&&typeof value==='object'?value:{avatar:value},hasMark=['moon','orbit','spark','leaf','ghost'].includes(profile.avatar),hasImage=/^\/api\/media\/[a-f0-9]{64}$/.test(profile.avatarMedia?.url||'');
    if(profile.profileAvailable!==false&&(hasMark||hasImage)&&window.VoidProfilesPanel?.avatar)return window.VoidProfilesPanel.avatar(profile);
    return esc(Array.from(String(name||'?').trim())[0]?.toUpperCase()||'?');
  }
  function identityNameStyle(value){const viewer=window.VoidTheme?.state?.()||{};return viewer.simpleProfiles||viewer.reducedCustomization||viewer.effectiveHighContrast||viewer.highContrast?'plain':['serif','mono'].includes(value)?value:'plain';}
  function groupAvatarHTML(){return '<svg class="vh-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M17 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5"/></svg>';}
  function conversationPreview(target,draft,flags){
    const mode=window.VoidOrganize?.getPreferences?.()?.notifications?.preview||(target.kind==='matrix'?'generic':'full'),full=mode==='full'||mode==='content';if(draft)return `<small class="vh-conversation-preview vh-draft-indicator">Draft${full?': '+esc(draft.slice(0,80)):''}</small>`;if(flags.muted)return '<small class="vh-conversation-preview">Muted</small>';if(!['native','matrix'].includes(target.kind))return '';const last=target.lastMessage;
    if(target.kind==='matrix'){if(!secureReady())return '<small class="vh-conversation-preview">Locked · unlock this encryption device</small>';if(!last)return '<small class="vh-conversation-preview">No recent messages loaded on this device</small>';if(last.unavailable||last.type==='unavailable')return '<small class="vh-conversation-preview">Message unavailable on this device</small>';if(last.type==='deleted')return '<small class="vh-conversation-preview">Message deleted</small>';const sender=last.sender===state.secureStatus?.userId?'You':last.senderName||last.sender||'Member',body=last.text||((last.attachment||last.type!=='text')?'Encrypted attachment':'Message');return `<small class="vh-conversation-preview">${full?esc((!target.isDirect?sender+': ':'')+String(body).slice(0,100)):mode==='sender'?esc(sender)+' sent a message':'Message preview hidden'}</small>`;}
    if(!last)return '<small class="vh-conversation-preview">No messages yet</small>';if(last.deleted_at)return '<small class="vh-conversation-preview">Message deleted</small>';const sender=last.author_id===state.account?.id?'You':last.author_name||'Member';return `<small class="vh-conversation-preview">${full?esc((!target.isDirect?sender+': ':'')+String(last.text||'Attachment').slice(0,100)):mode==='sender'?esc(sender)+' sent a message':'Message preview hidden'}</small>`;
  }
  function locationRows(targets) {
    const active=state.view==='servers'?state.channelId:(state.nativeId||state.secureRoomId);
    const visible=filterTargets(targets).sort((a,b)=>Number(window.VoidOrganize?.targetState?.(b)?.pinned??b.pinned??0)-Number(window.VoidOrganize?.targetState?.(a)?.pinned??a.pinned??0));
    const rows=visible.map(target=>{const flags=window.VoidOrganize?.targetState?.(target)||target,draft=target.kind==='matrix'?state.secureDrafts.get(target.targetId)?.text:target.kind==='native'?state.nativeDrafts.get('dm:'+target.targetId)?.text:state.nativeDrafts.get('channel:'+target.targetId)?.text;
      return `<div class="vh-context-row"><button class="vh-nav-item ${active===target.targetId?'is-active':''}" ${target.kind==='matrix'?`data-home-room="${esc(target.targetId)}"`:target.kind==='native'?`data-home-native="${esc(target.targetId)}"`:`data-home-channel="${esc(target.targetId)}"`} ${active===target.targetId?'aria-current="page"':''}><span class="${target.kind!=='channel'?'vh-avatar':'vh-channel-hash'}"${target.kind!=='channel'?` data-tone="${avatarTone(target.avatar?.id||target.targetId)}"`:''}>${target.kind!=='channel'?(target.avatarKind==='group'?groupAvatarHTML():avatarHTML(target.avatar,target.name)):'#'}</span><span class="vh-location-name"><span class="vh-conversation-title"><b dir="auto" data-name-style="${target.kind==='native'&&target.isDirect?identityNameStyle(target.avatar?.nameStyle):'plain'}">${esc(target.name)}</b>${target.updatedAt?`<time title="${esc(time(target.updatedAt))}">${esc(new Date(target.updatedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))}</time>`:''}</span>${conversationPreview(target,draft,flags)}${target.kind==='matrix'?'<small class="vh-list-security">Encrypted</small>':''}</span>${flags.pinned?'<span class="vh-pin-mark" title="Pinned conversation">⌖</span>':''}${flags.favorite?'<span class="vh-star-mark" title="Favorite">★</span>':''}${target.unread?`<span class="vh-unread-count">${Number(target.unread)}</span>`:''}</button><button class="vh-location-more" data-home="location-options" data-kind="${target.kind}" data-target="${esc(target.targetId)}" data-community="${esc(target.communityId||'')}" aria-label="Options for ${esc(target.name)}">•••</button></div>`;
    }).join('');return `<nav class="vh-nav-list" aria-label="${state.view==='servers'?'Channels':'Conversations'}">${rows}</nav>${!visible.length?'<div class="vh-filter-empty"><p>No conversations match this filter.</p><button class="vh-text-button" data-home="list-filter" data-filter="all">Show all</button></div>':''}${active&&!visible.some(target=>target.targetId===active)?'<p class="vh-filter-note">Your open conversation is outside this filter.</p>':''}`;
  }
  function sidebar() {
    const selected=community(),targets=getConversationTargets();
    let content;
    if(state.view==='servers'){
      content=selected?`<button class="vh-nav-item" data-home="server-list">${icon('back')} All communities</button><p class="vh-sidebar-description">${esc(selected.description||'An invitation-only community.')}</p>${filtersHTML()}${locationRows(targets.filter(target=>target.kind==='channel'))}${selected.role==='owner'?'<button class="vh-nav-item" data-home="add-channel">'+icon('plus')+'Create channel</button>':''}<button class="vh-nav-item" data-home="community-settings">${icon('settings')} Community settings</button>`:`<nav class="vh-nav-list" aria-label="Joined communities">${state.communities.map(item=>`<button class="vh-nav-item" data-home-community="${esc(item.id)}"><span class="vh-server-monogram">${esc(initials(item))}</span><span dir="auto">${esc(item.name)}</span></button>`).join('')}</nav>${state.communities.length?'':'<p class="vh-sidebar-description">No communities yet. Create one or join through an invitation.</p>'}<button class="vh-nav-item" data-home="join">${icon('plus')} Join a community</button>`;
    }else{
      const chats=targets.filter(target=>target.kind==='native'||target.kind==='matrix');
      content=`${filtersHTML()}${chats.length||currentFilter()!=='all'?locationRows(chats):state.nativeListError?'':state.nativeListLoaded?'<p class="vh-sidebar-quiet">Your chats will appear here.</p>':'<p class="vh-sidebar-quiet" role="status">Loading conversations…</p>'}${state.nativeListHasNewActivity?'<p class="vh-filter-note">New account activity is available. <button class="vh-text-button" data-home="native-list-retry">Refresh conversations</button></p>':''}${state.nativeListError?'<p class="vh-filter-note">Conversation list could not refresh. <button class="vh-text-button" data-home="native-list-retry">Retry</button></p>':''}${state.nativeListPage.offset||state.nativeListPage.hasMore?`<div class="vh-conversation-pages"><button class="vh-text-button" data-home="native-list-page" data-direction="previous" data-offset="${Math.max(0,state.nativeListPage.offset-50)}" ${state.nativeListPage.offset?'':'disabled'}>Previous</button><button class="vh-text-button" data-home="native-list-page" data-direction="next" data-offset="${state.nativeListPage.offset+50}" ${state.nativeListPage.hasMore?'':'disabled'}>More conversations</button></div>`:''}${secureReady()?`<button class="vh-text-button vh-advanced-link" data-home="new-secure-room">New encrypted conversation</button><button class="vh-text-button vh-advanced-link" data-home="secure-invitations">Encrypted invitations ${state.secureInvitations.length?'('+state.secureInvitations.length+')':''}</button>`:matrixConfig().configured?'<button class="vh-text-button vh-advanced-link" data-home="secure-connect">Encrypted messaging options</button>':''}`;
    }
    return `<aside class="vh-sidebar" aria-label="${state.view==='servers'?'Community navigation':'Conversations'}"><header><h2 dir="auto">${selected&&state.view==='servers'?esc(selected.name):state.view==='servers'?'Communities':'Messages'}</h2><button class="vh-icon-button" data-home="${state.view==='servers'?'create':'new-message'}" aria-label="${state.view==='servers'?'Create a community':'New message'}" title="${state.view==='servers'?'Create a community':'New message'}">${icon('plus')}</button></header><div class="vh-sidebar-scroll" data-list="${esc(JSON.stringify([state.account?.id,state.view,state.communityId,currentFilter(),state.nativeListPageIndex]))}">${content}<div class="vh-sidebar-tools">${extensions.some(module=>module.id==='organization')?'':`<button class="vh-nav-item" data-home="saved">${icon('bookmark')} Saved</button><button class="vh-nav-item" data-home="inbox">${icon('inbox')} Inbox</button>`}${extensions.map(module=>module.navHTML?.()||'').join('')}</div></div><footer><span class="vh-avatar" data-tone="${avatarTone(state.account.id)}">${avatarHTML(state.account,state.account.displayName)}</span><button data-home="you"><b>${esc(state.account.displayName)}</b><small>@${esc(state.account.username)}</small></button></footer><div class="vh-sidebar-resize" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize conversation list" title="Drag or use arrow keys to resize. Double-click or press Enter to reset." aria-valuemin="260" aria-valuemax="320" aria-valuenow="${sidebarWidth()}"></div></aside>`;
  }
  function accountPage() {return `<div class="vh-page-content"><header class="vh-page-header"><span class="vh-eyebrow">ACCOUNT</span><h1>Your profile</h1><p>Your identity, preferences, devices and data.</p></header>${profileHTML(state.account)}${profileToolsError && needsFeature('collection') ? '<p role="status">Profile decorations could not load. <button data-home="retry-profile-tools" class="vh-text-button">Retry decorations</button></p>' : ''}${extensions.map(module=>module.accountHTML?.()||'').join('')}<div class="vh-settings-list"><button data-home="profile">${icon('you')}<span><b>Profile</b><small>Display name, bio and avatar mark</small></span>${icon('arrow')}</button><button data-home="appearance">${icon('settings')}<span><b>Appearance & accessibility</b><small>Colors, message spacing, text size and motion</small></span>${icon('arrow')}</button><button data-home="change-password">${icon('shield')}<span><b>Password</b><small>Change your account password</small></span>${icon('arrow')}</button><button data-home="security">${icon('shield')}<span><b>Devices & security</b><small>Sessions, verification and recovery status</small></span>${icon('arrow')}</button><button data-home="encryption-status">${icon('shield')}<span><b>Encryption status</b><small>Connection, conversation and device protection</small></span>${icon('arrow')}</button><button data-home="saved">${icon('bookmark')}<span><b>Saved Messages</b><small>Your personal utility, separate from chats</small></span>${icon('arrow')}</button><button data-home="data">${icon('download')}<span><b>Data & previous archive</b><small>Deliberate recovery and export</small></span>${icon('arrow')}</button><button data-home="logout">${icon('signout')}<span><b>Sign out</b><small>Lock account content on this device</small></span></button></div></div>`;}
  function conversation(){return nativeConversationView();}
  function destinationEmpty(){
    if(state.view==='servers'){
      const joined=state.communities.length>0;
      const heading=community()?'Choose a channel':joined?'Choose a community':'No communities yet.';
      const description=community()?'Open a channel from the community list.':joined?'Select a community to see its channels.':'Accept an invitation or create a private space for your group.';
      return `<section class="vh-empty"><span class="vh-empty-mark" aria-hidden="true">${icon('servers')}</span><h1>${heading}</h1><p>${description}</p><div class="vh-empty-actions"><button class="vh-primary" data-home="join">Join with an invite</button><button class="vh-secondary" data-home="create">Create a community</button></div></section>`;
    }
    if(state.nativeListError)return `<section class="vh-empty"><h1>Messages could not refresh</h1><p>Check your connection and try again.</p><button class="vh-primary" data-home="native-list-retry">Retry</button></section>`;
    if(!state.nativeListLoaded)return '<section class="vh-empty" role="status"><h1>Loading conversations…</h1></section>';
    if(currentFilter()==='all'&&!state.secureRooms.length&&!state.nativeConversations.length&&!state.nativeListPage.offset)return emptyHome();
    return '<section class="vh-empty"><span class="vh-empty-mark" aria-hidden="true">'+icon('chats')+'</span><h1>Select a chat</h1><p>Choose a conversation from your list.</p><button class="vh-secondary" data-home="new-message">Start a conversation</button></section>';
  }
  const pageExtension = name => extensions.find(module=>module.pageId===name&&typeof module.pageHTML==='function');
  // Route-owned steps suppress history writes; a newer direct destination restores normal navigation.
  let profileToolsError = false;
  function loadProfileTools() {
    const account = state.account?.id;
    if (!account || !needsFeature('collection')) return;
    profileToolsError = false;
    return loadFeature('collection').then(() => {
      if (state.account?.id === account && state.view === 'you') render();
    }, () => {
      if (state.account?.id === account && state.view === 'you') {
        profileToolsError = true;
        render();
      }
    });
  }
  function setDestinationView(name){
    if(name==='you'&&state.view!=='you'&&window.VoidFeatures){
      void loadProfileTools();
      window.VoidCosmetics?.refresh?.(true);
      loadOwnerTools();
    }
    if(!routeStepDepth)restoringRoute=false;if(name!==state.view)pageExtension(state.view)?.onPageLeave?.();state.view=name;}
  function navigationCheckpoint(alive=()=>true){const current=guard(),ticket=state.dialogGeneration;return ()=>alive()&&current()&&ticket===state.dialogGeneration;}
  // Snapshot after the step starts so its own synchronous generation change is allowed.
  async function navigationStep(action,alive){let task;routeStepDepth++;try{task=action();}finally{routeStepDepth--;}const current=navigationCheckpoint(alive);await task;return current();}
  function extensionPageHTML(){const module=pageExtension(state.view);return module?module.pageHTML():'';}
  function initials(item){
    const label=item.icon||item.name||'';
    if(nameSegments){
      const first=[];
      for(const part of nameSegments.segment(label)){first.push(part.segment);if(first.length===2)break;}
      return first.join('');
    }
    return Array.from(label).slice(0,2).join('');
  }
  const nameSegments=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function shell() {
    const page=pageExtension(state.view),inConversation=!!(state.channelId||state.secureRoomId||state.nativeId);
    const listVisible=state.view==='servers'?state.communities.length>0:state.secureRooms.length+state.nativeConversations.length>0||currentFilter()!=='all'||!!state.nativeListPage.offset;
    const destinations=[
      {id:'chats',action:'chats',label:'Chats',glyph:'chats'},
      {id:'servers',action:'servers',label:'Communities',short:'Servers',glyph:'servers'},
      {action:'friend',label:'Friends',glyph:'friends',dialog:true},
      ...(pageExtension('collection')?[{id:'collection',action:'cosmetics-collection',label:'Collection',glyph:'collection'}]:[]),
      {id:'you',action:'you',label:'Profile',glyph:'you'}
    ];
    function navButton(item,mobile=false){
      const active=!!item.id&&item.id===state.view;
      return `<button data-home="${item.action}" aria-label="${item.label}" title="${item.label}" class="${item.id==='you'&&!mobile?'vh-rail-you ':''}${active?'is-active':''}" ${active?'aria-current="page"':''} ${item.dialog?'aria-haspopup="dialog"':''}>${icon(item.glyph)}${mobile?`<span>${item.short||item.label}</span>`:''}</button>`;
    }
    const communities=state.communities.map(c=>`<button class="vh-rail-server ${state.communityId===c.id?'is-active':''}" data-home-community="${esc(c.id)}" aria-label="Open ${esc(c.name)}" title="${esc(c.name)}"><span dir="auto">${esc(initials(c))}</span></button>`).join('');
    const content=page?extensionPageHTML():state.view==='you'?accountPage():state.view==='servers'&&state.channelId?conversation():state.view==='chats'&&state.nativeId?nativeConversationView():state.view==='chats'&&state.secureRoomId?secureConversation():destinationEmpty();
    return `<div class="vh-layout ${page?'is-extension-page':''} ${inConversation?'is-conversation':''}" data-view="${state.view}" data-has-locations="${listVisible}">
      <nav class="vh-rail" aria-label="Main navigation">${destinations.slice(0,-1).map(item=>navButton(item)).join('')}<span class="vh-rail-divider"></span>${communities}<button data-home="create" aria-label="Create a community" title="Create a community">${icon('plus')}</button>${navButton(destinations[destinations.length-1])}</nav>
      ${state.view!=='you'&&!page?sidebar():''}<main id="home-main" class="vh-main ${inConversation?'vh-conversation':''}" tabindex="-1">${content}</main>
    </div><nav class="vh-bottom-nav" aria-label="Main navigation">${destinations.map(item=>navButton(item,true)).join('')}</nav>`;
  }
  function render() {
    if(!root)return;refreshWriterHandoffControl();
    const previous=renderedContext,input=$('home-secure-input'),page=state.phase==='ready'?pageExtension(state.view):null,oldPage=page&&previous?.pageId===state.view&&previous?.accountId===state.account?.id?$('home-main'):null;
    const pagePosition=oldPage?{top:oldPage.scrollTop,left:oldPage.scrollLeft||0,focus:oldPage===document.activeElement||oldPage.contains?.(document.activeElement)?document.activeElement?.id:null,start:document.activeElement?.selectionStart,end:document.activeElement?.selectionEnd}:null;
    const nativeInput=$('home-native-input'),sameNative=state.phase==='ready'&&nativeKey()&&previous?.accountId===state.account?.id&&previous?.nativeKey===nativeKey()&&previous?.nativeCanSend===!!state.nativePermissions?.canSend&&previous?.nativeMode===state.nativeMode;
    if(nativeInput&&sameNative){captureNativeDraft();applyPreferences();paintNative();refreshChrome();return;}
    const sameConversation=state.phase==='ready'&&state.view==='chats'&&!!state.secureRoomId&&previous?.accountId===state.account?.id&&previous?.roomId===state.secureRoomId&&previous?.threadRootId===state.secureThreadRoot;
    if(input&&previous?.accountId===state.account?.id&&previous?.roomId){const draft=state.secureDrafts.get(draftKey(previous.roomId,previous.threadRootId));if(draft)draft.text=input.value;}
    // Inventory/friend refreshes must not interrupt typing or IME composition.
    // The conversation feed has its own targeted update path.
    if(sameConversation&&input){
      applyPreferences();
      refreshChrome();
      updateOutbox();return;
    }
    const feed=sameConversation?$('home-secure-feed'):null,position=feed?{top:feed.scrollTop,bottom:feed.scrollHeight-feed.clientHeight-feed.scrollTop<80}:null;
    cancelHandleCheck();
    const listPosition=sidebarPosition();
    root.setAttribute('aria-busy',String(state.phase==='loading'));
    const oldNativeFeed=$('home-native-feed');
    if(oldNativeFeed){
      const timeline=window.VoidNativeTimeline?.get(oldNativeFeed);
      if(previous?.nativeMode==='standard'&&previous.nativeKey&&previous.accountId===state.account?.id&&timeline?.readingPosition){
        const saved=timeline.readingPosition();
        state.readPositions.delete(previous.nativeKey);
        if(saved)state.readPositions.set(previous.nativeKey,saved);
      }
      timeline?.destroy();
    }
    root.innerHTML=topbar()+(state.phase==='loading'?'<main id="home-main" class="vh-boot" aria-busy="true">'+mark+'<p role="status">Opening Voidline…</p></main>':state.phase==='workspace-error'?'<main id="home-main" class="vh-boot"><h1>Couldn’t open your workspace</h1><p role="alert">'+esc(state.error)+'</p><button type="button" class="vh-primary" data-home="retry-workspace">Try again</button></main>':state.phase==='welcome'?welcome():state.phase==='account-recovery' ?accountRecovery():state.phase==='onboarding'?onboarding():shell());
    restoreSidebar(listPosition);
    renderedContext={accountId:state.account?.id||null,pageId:page?state.view:null,roomId:state.phase==='ready'&&state.view==='chats'?state.secureRoomId:null,threadRootId:state.secureThreadRoot,nativeKey:nativeKey(),nativeCanSend:!!state.nativePermissions?.canSend,nativeMode:state.nativeMode};
    if(state.account)applyPreferences();paneMotion();
    if(nativeKey()&&state.phase==='ready'&&!state.nativeLoading&&!state.loading){const nativeFeed=$('home-native-feed');if(nativeFeed)syncNativeFeed(nativeFeed);}
    syncNativeRealtime();
    if(pagePosition){const main=$('home-main');if(main){main.scrollTop=pagePosition.top;main.scrollLeft=pagePosition.left;}const focused=pagePosition.focus?document.getElementById(pagePosition.focus):null;if(focused&&main?.contains?.(focused)){focused.focus?.({preventScroll:true});if(Number.isInteger(pagePosition.start))try{focused.setSelectionRange?.(pagePosition.start,pagePosition.end);}catch{}}}
    if(position){const next=$('home-secure-feed');if(next)next.scrollTop=position.bottom?next.scrollHeight:position.top;}
  }
  function time(value) {const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'Time unavailable';}
  function closeDialog(restore=true){if(restore&&extensions.some(module=>module.beforeCloseDialog?.()===false))return false;if(restore&&dialog?.open&&dialog.querySelector('[data-home="signup-signout-continue"],[data-home="reset-signout-continue"]')){
    if(authSignoutPending)return false;
    if(signupLinkPresent())finishSignupLink();else if(resetLinkPresent())clearResetLink();
  }if(restore&&dialog?.open&&dialog.querySelector('[data-invite-preview]')&&inviteToken(location.href))history.replaceState(null,'','/chats#chats');state.attachmentUpload?.abort();state.attachmentUpload=null;cancelVoice();for(const url of mediaURLs)URL.revokeObjectURL(url);mediaURLs.clear();if(reauthContinuation){reauthContinuation.reject(Error('Password confirmation was cancelled.'));reauthContinuation=null;}if(secureProviderAuth){const pending=secureProviderAuth;secureProviderAuth=null;pending.resolve(null);}if(recoveryAcknowledgement){const resolve=recoveryAcknowledgement;recoveryAcknowledgement=null;resolve(false);}state.dialogGeneration++;if(dialog?.open)dialog.close();if(restore&&priorFocus?.isConnected)priorFocus.focus();priorFocus=null;}
  function showDialog(title,copy,html){if(secureProviderAuth){const pending=secureProviderAuth;secureProviderAuth=null;pending.resolve(null);}if(recoveryAcknowledgement){const resolve=recoveryAcknowledgement;recoveryAcknowledgement=null;resolve(false);}if(reauthContinuation&&reauthContinuation.ticket!==undefined){reauthContinuation.reject(Error('Password confirmation was replaced.'));reauthContinuation=null;}state.attachmentUpload?.abort();state.attachmentUpload=null;cancelVoice();for(const url of mediaURLs)URL.revokeObjectURL(url);mediaURLs.clear();state.dialogGeneration++;if(!dialog.open)priorFocus=document.activeElement;dialog.innerHTML=`<button class="vh-icon-button vh-dialog-close" data-home="close-dialog" aria-label="Close dialog">${icon('close')}</button><div class="vh-dialog-body"><h2 id="home-dialog-title">${esc(title)}</h2>${copy?`<p>${esc(copy)}</p>`:''}${html}</div>`;dialog.setAttribute('aria-labelledby','home-dialog-title');if(!dialog.open)dialog.showModal();const focusTicket=state.dialogGeneration;requestAnimationFrame(()=>{if(dialog.open&&focusTicket===state.dialogGeneration)(dialog.querySelector('[autofocus]')||dialog.querySelector('button,input'))?.focus();});return state.dialogGeneration;}
  function errorNode(error,form){if(form&&['weak_password','invalid_password'].includes(error.code)){const input=form.querySelector('[data-password-mode="new"]')||form.querySelector('[data-password-mode="current"]');if(input){updatePasswordFeedback(input,{validate:true,message:error.message});input.focus();return;}}if(error.code==='passkey_required'){showDialog('Passkey verification required','Your account is still signed in. In Devices & Security, verify with a registered passkey, then retry this action.',`${formError}<button class="vh-primary" data-home="passkey-verify">Verify with passkey</button><button class="vh-secondary" data-home="security">Devices & Security</button>`);return;}if(error.code==='reauthentication_required'){reauthenticateDialog();return;}const node=form?.querySelector('[data-form-error]')||dialog.querySelector('[data-form-error]');if(node)node.textContent=error.message;else announce(error.message);}
  const formError='<p class="vh-error" data-form-error role="alert"></p>';
  // Native standard messaging is a separate, explicitly acknowledged product mode.
  // Matrix room IDs, drafts, ciphertext and retries never enter these routes.
  function nativeKey(){return state.nativeId?'dm:'+state.nativeId:state.channelId?'channel:'+state.channelId:null;}
  function nativeRows(){return state.nativeId?state.nativeMessages:state.messages;}
  function nativePath(){return state.nativeId?'/api/messages/conversations/'+encodeURIComponent(state.nativeId):'/api/live/channels/'+encodeURIComponent(state.channelId);}
  function nativeStorageKey(key=nativeKey()){return state.account&&key?'voidline.standard.draft.v1.'+state.account.id+'.'+key:null;}
  function nativeDraft(key=nativeKey()){
    if(!key)return {text:'',replyToId:null,mentions:[],pending:null,busy:false,error:''};
    if(!state.nativeDrafts.has(key)){
      let saved=null;try{saved=JSON.parse(sessionStorage.getItem(nativeStorageKey(key))||'null');}catch(_){}
      const valid=saved&&typeof saved.text==='string'&&saved.text.length<=4000;
      const pending=valid&&saved.pending&&typeof saved.pending.clientId==='string'&&typeof saved.pending.text==='string'&&saved.pending.text.length<=4000?saved.pending:null;
      state.nativeDrafts.set(key,{text:valid?saved.text:'',replyToId:valid&&typeof saved.replyToId==='string'?saved.replyToId:null,pending,legacyPending:pending,mentions:valid&&Array.isArray(saved.mentions)?saved.mentions.filter(m=>m&&typeof m.id==='string'&&typeof m.username==='string'&&/^[a-z][a-z0-9_]{2,23}$/.test(m.username)).slice(0,20):[],busy:false,error:''});
    }
    return state.nativeDrafts.get(key);
  }
  function persistNativeDraft(key=nativeKey(),required=false){const draft=state.nativeDrafts.get(key),storage=nativeStorageKey(key);if(!draft||!storage)return false;try{sessionStorage.setItem(storage,JSON.stringify({text:draft.text,replyToId:draft.replyToId,pending:draft.legacyPending||null,mentions:draft.mentions||[]}));return true;}catch(_){if(required)throw Error('This browser could not preserve the send request. Nothing was sent; keep your draft and retry.');return false;}}
  function nativeQueue(key=nativeKey()){return nativeQueues.get(key)||[];}
  function updateNativeQueue(accountId,key,rows){if(state.account?.id!==accountId)return;nativeQueues.set(key,rows);const draft=nativeDraft(key),head=rows.find(item=>!['accepted','cancelled'].includes(item.status));draft.pending=head?.payload||null;draft.busy=head?.status==='sending';draft.error=head?.status==='failed'?head.error:'';if(nativeKey()===key)paintNative();}
  async function restoreNativeQueue(key=nativeKey()){
    const accountId=state.account?.id;if(!key||!accountId||!window.VoidNativeOutbox)return;if(nativeQueueLoads.has(key))return nativeQueueLoads.get(key);
    const task=(async()=>{const draft=nativeDraft(key),legacy=draft.legacyPending||(!nativeQueues.has(key)?draft.pending:null);if(legacy){await window.VoidNativeOutbox.importUnconfirmed(accountId,key,legacy);if(state.account?.id!==accountId)return;draft.legacyPending=null;persistNativeDraft(key);}const rows=await window.VoidNativeOutbox.recover(accountId,key);updateNativeQueue(accountId,key,rows);window.VoidNativeOutbox.prune(accountId,key).catch(()=>{});})();nativeQueueLoads.set(key,task);try{await task;}catch(error){nativeQueueLoads.delete(key);if(state.account?.id===accountId){nativeDraft(key).error=error.message;if(nativeKey()===key)paintNative();}throw error;}
  }
  function refreshNativeSidebar(accountId,sessionId){
    const current=()=>state.account?.id===accountId&&state.session?.id===sessionId&&state.phase==='ready';if(!current())return;
    if(nativeSidebarRefresh?.accountId===accountId&&nativeSidebarRefresh?.sessionId===sessionId){nativeSidebarRefresh.dirty=true;return;}
    const refresh={accountId,sessionId,dirty:true};nativeSidebarRefresh=refresh;
    // Sidebar latency is optional presentation work. It cannot hold the next
    // durable outgoing request behind an already acknowledged message.
    Promise.resolve().then(async()=>{do{refresh.dirty=false;if(!current()||nativeSidebarRefresh!==refresh)return;await refreshNativeConversations(false,undefined,{isCurrent:current});if(!current()||nativeSidebarRefresh!==refresh)return;refreshChrome();}while(refresh.dirty);}).catch(()=>{}).finally(()=>{if(nativeSidebarRefresh===refresh){nativeSidebarRefresh=null;if(refresh.dirty&&current())refreshNativeSidebar(accountId,sessionId);}});
  }
  async function drainNativeQueue(key=nativeKey()){
    const accountId=state.account?.id,sessionId=state.session?.id;if(!accountId||!key||!window.VoidNativeOutbox||state.credentialsBusy||navigator.onLine===false)return;const current=()=>state.account?.id===accountId&&state.session?.id===sessionId&&!state.credentialsBusy;
    const [kind,id]=key.split(':'),path=kind==='dm'?'/api/messages/conversations/'+encodeURIComponent(id):'/api/live/channels/'+encodeURIComponent(id);
    const run=()=>window.VoidNativeOutbox.drain({accountId,target:key,isCurrent:current,onChange:rows=>updateNativeQueue(accountId,key,rows),send:async payload=>{if(!current())throw Error('The account session changed before sending.');const result=await request(path+'/messages',{...payload,acknowledgeStandard:true});return result.message;},onAccepted:message=>{if(!current())return;if(nativeKey()===key){mergeNative([message]);state.nativeError='';paintNative();}refreshNativeSidebar(accountId,sessionId);}});
    await run();if(current()&&(await window.VoidNativeOutbox.list(accountId,key)).some(item=>item.status==='queued')&&!nativeQueue(key).some(item=>item.status==='failed'))await run();
  }
  async function nativeOutboxAction(action,clientId){const key=nativeKey(),accountId=state.account?.id;if(!accountId||!key)return;await restoreNativeQueue(key);const item=nativeQueue(key).find(row=>row.payload.clientId===clientId)||nativeQueue(key).find(row=>row.status==='failed');if(!item)return;if(action==='retry')await window.VoidNativeOutbox.retry(accountId,key,item.payload.clientId);else{if(item.status==='sending')return announce('A request already in flight cannot be cancelled. Wait for its acknowledgment.');await window.VoidNativeOutbox.cancel(accountId,key,item.payload.clientId);announce(item.attempts?'Request cancelled on this device. It may already exist on the server; refresh before composing a replacement.':'Queued message cancelled before sending.');}updateNativeQueue(accountId,key,await window.VoidNativeOutbox.list(accountId,key));return drainNativeQueue(key);}
  function autoSizeComposer(input){if(!input?.style)return;input.style.height='auto';input.style.height=Math.min(160,Math.max(48,Number(input.scrollHeight)||48))+'px';input.style.overflowY=(Number(input.scrollHeight)||0)>160?'auto':'hidden';}
  function captureNativeDraft(){const input=$('home-native-input'),key=nativeKey();if(input&&key){nativeDraft(key).text=input.value;persistNativeDraft(key);autoSizeComposer(input);}}
  // The standard-messaging disclosure is acknowledged once per account on this
  // device. It is remembered in localStorage (memory only when storage is
  // unavailable) and covers every DM, group and channel for that account.
  function standardAcknowledged(){if(!state.account)return false;if(state.nativeAcknowledged.has('*'))return true;try{if(localStorage.getItem('voidline.standard.ack.v2.'+state.account.id)==='yes'){state.nativeAcknowledged.add('*');return true;}}catch(_){}return false;}
  function nativeAllowed(){return !!nativeKey()&&standardAcknowledged();}
  function setNativeAllowed(){if(!state.account)return;state.nativeAcknowledged.add('*');try{localStorage.setItem('voidline.standard.ack.v2.'+state.account.id,'yes');}catch(_){} }
  function standardExplanation(){return '<b>Standard messaging</b><p>Messages are sent over HTTPS and stored by VOIDLINE. Only permitted participants can access them through the app, but the service can read their content. This mode is not end-to-end encrypted.</p><p>Drafts stay in this tab. The outgoing queue is saved on this device and survives reloads; signing out clears its content. Failed requests pause later messages until you retry or cancel. Cancellation cannot undo a request already accepted by the server. Encrypted Matrix conversations remain separate.</p>';}
  function standardConsent(){showDialog('Use standard messaging?', 'You only need to confirm this once on this device.',`<div class="vh-note vh-standard-disclosure">${standardExplanation()}</div><form data-home-form="native-consent" data-target="${esc(nativeKey())}"><label class="vh-check"><input type="checkbox" name="acknowledge" required>I understand how standard messages are stored.</label>${formError}<button class="vh-primary" type="submit">Start messaging</button></form>`);}
  function friendPicker(initial=''){
    return `<section class="vh-picker">
      <input type="hidden" name="usernames" value="${esc(String(initial).replace(/^@/,''))}">
      <label class="vh-field">Find friends<input type="search" autocomplete="off" placeholder="Name or @username" maxlength="64" autofocus></label>
      <div class="vh-mention-chips"></div>
      <small role="status"></small><div class="vh-picker-results"></div>
    </section>`;
  }
  function bindFriendPicker(container,members=[]){
    const picker=container.querySelector?.('.vh-picker');
    if(!picker)return;
    const field=picker.querySelector('[name=usernames]'),search=picker.querySelector('[type=search]');
    const results=picker.querySelector('.vh-picker-results'),chips=picker.querySelector('.vh-mention-chips');
    const count=picker.querySelector('small'),current=guard(),limit=16-(members.length||1);
    const selected=new Set(field.value?[field.value]:[]);
    let serial=0,timer;
    function sync(){
      field.value=[...selected].join(',');
      count.textContent=(16-limit+selected.size)+' of 16 participants, including you'+(selected.size>=limit?' · Group full':'');
      chips.innerHTML=[...selected].map(name=>`<button type="button" data-remove="${esc(name)}" aria-label="Remove @${esc(name)}">@${esc(name)} ×</button>`).join('');
      results.querySelectorAll('[data-friend]').forEach(button=>{
        const active=selected.has(button.dataset.friend);
        button.setAttribute('aria-pressed',String(active));
        button.disabled=!active&&selected.size>=limit;
        button.lastElementChild.textContent=active?'✓':'+';
      });
    }
    async function load(offset=0){
      const ticket=++serial;
      if(!picker.isConnected||!current())return;
      if(!offset)results.innerHTML='';
      results.querySelector('[data-page]')?.remove();
      results.insertAdjacentHTML('beforeend','<small role="status">Finding friends…</small>');
      try{
        const page=await request('/api/social/picker',{search:search.value,offset});
        if(!current()||!picker.isConnected||ticket!==serial)return;
        results.lastElementChild.remove();
        for(const person of page.friends){
          if(members.some(m=>m.id===person.accountId))continue;
          results.insertAdjacentHTML('beforeend',`<button type="button" data-friend="${esc(person.username)}">
            <span class="vh-avatar" data-tone="${avatarTone(person.accountId)}">${avatarHTML(person,person.displayName)}</span>
            <span><b dir="auto">${esc(person.displayName)}</b><small>@${esc(person.username)}</small></span><span aria-hidden="true"></span></button>`);
        }
        if(page.more)results.insertAdjacentHTML('beforeend',`<button type="button" data-page="${offset+20}">Show more friends</button>`);
        if(!results.children.length)results.textContent=search.value?'No matching friends. Try a different name.':'No friends available to add.';
        sync();
      }catch{
        if(!current()||ticket!==serial)return;
        results.lastElementChild?.remove();
        results.insertAdjacentHTML('beforeend',`<button type="button" data-page="${offset}">Couldn’t load friends · Retry</button>`);
      }
    }
    picker.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.dataset.page)return load(Number(button.dataset.page));
      const name=button.dataset.friend||button.dataset.remove;
      if(selected.has(name))selected.delete(name);
      else if(name&&selected.size<limit)selected.add(name);
      sync();
      if(button.dataset.remove)search.focus();
    });
    search.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();results.querySelector('[data-friend]')?.focus();}};
    search.oninput=()=>{clearTimeout(timer);serial++;results.textContent='Finding friends…';timer=setTimeout(()=>load(),240);};
    sync();
    if(limit>0)load();else search.disabled=true;
  }
  function newNativeConversation(username=''){
    const requestId=crypto.randomUUID();
    showDialog('New message','Choose accepted friends. Select one for a direct message or several for a group.',`<form data-home-form="native-create" data-client="${requestId}" class="vh-form">${friendPicker(username)}<label class="vh-field">Group name<span>Optional. Leave blank for a direct message.</span><input name="name" maxlength="64" placeholder="Afterhours circle"></label>${standardAcknowledged()?'<p class="vh-standard-brief">Standard messaging · stored by VOIDLINE, not end-to-end encrypted.</p><input type="hidden" name="acknowledge" value="on">':`<div class="vh-note vh-standard-disclosure">${standardExplanation()}</div><label class="vh-check"><input type="checkbox" name="acknowledge" required>I choose standard messaging. Ask me only once on this device.</label>`}${formError}<div class="vh-dialog-actions"><button class="vh-primary" type="submit">Start conversation</button><button class="vh-secondary" type="button" data-home="friend">Find a friend first</button></div>${matrixConfig().configured?'<button class="vh-text-button" type="button" data-home="secure-connect">Use encrypted messaging with this account</button>':''}</form>`);
    bindFriendPicker(dialog);
  }
  async function createNativeConversation(form,data){
    if(data.acknowledge!=='on')throw Error('Review and acknowledge standard messaging before creating a conversation.');
    const usernames=[...new Set(String(data.usernames||'').split(/[\s,]+/).map(name=>name.replace(/^@/,'').toLowerCase()).filter(Boolean))];
    if(!usernames.length||usernames.length>15||usernames.some(name=>!/^[a-z][a-z0-9_]{2,23}$/.test(name)))throw Error('Use 1–15 exact usernames of accepted friends.');
    const current=guard(),ticket=state.dialogGeneration;
    const result=await request('/api/messages/conversations',{kind:usernames.length===1&&!String(data.name||'').trim()?'dm':'group',usernames,name:String(data.name||'').trim(),clientId:form.dataset.client,acknowledgeStandard:true});
    if(!current()||ticket!==state.dialogGeneration)return;
    if(result.conversation?.securityMode!=='standard')throw Error('The server did not confirm standard messaging. Nothing has been sent.');
    state.nativeConversations=[...state.nativeConversations.filter(c=>c.id!==result.conversation.id),result.conversation];setNativeAllowed('dm:'+result.conversation.id);const accountId=state.account?.id;closeDialog();await openNativeConversation(result.conversation.id);if(state.account?.id===accountId&&state.nativeId===result.conversation.id){await refreshNativeConversations(false,0,{reset:true});refreshChrome();}
  }
  async function refreshNativeConversations(redraw=false,offset=state.nativeListPage.offset,options={}){
    if(!state.account||state.phase!=='ready')return false;const current=guard(),filter=options.filter??currentFilter(),serial=++nativeListSerial;
    const changed=filter!==state.nativeListFilter||options.reset;if(changed){offset=0;state.nativeListCursors=[null];state.nativeListPageIndex=0;}
    const cursor=options.cursor!==undefined?options.cursor:changed?null:state.nativeListCursors[state.nativeListPageIndex]||null;
    const params=new URLSearchParams();if(filter!=='all')params.set('filter',filter);if(cursor){params.set('limit','50');params.set('cursor',cursor);}else if(offset){params.set('limit','50');params.set('offset',String(offset));}else if(filter!=='all')params.set('limit','50');
    try{const result=await request('/api/messages/conversations'+(params.size?'?'+params:''));if(!current()||serial!==nativeListSerial||options.isCurrent&&!options.isCurrent())return false;
      const seen=new Set();state.nativeConversations=(result.conversations||[]).filter(c=>c.securityMode==='standard'&&!seen.has(c.id)&&seen.add(c.id));state.nativeListError='';state.nativeListLoaded=true;state.nativeListFilter=filter;if(!cursor&&!offset){state.nativeListRefreshedAt=Date.now();state.nativeListHasNewActivity=false;}state.nativeListTotal=Number(result.total)||0;state.nativeListPage=result.page||{limit:50,offset,hasMore:false};
      state.nativeListCheckedAt=Date.now();if(result.page?.currentCursor||result.page?.cursor)state.nativeListCursors[state.nativeListPageIndex]=result.page.currentCursor||result.page.cursor;
      const selected=state.nativeConversations.find(c=>c.id===state.nativeId);if(selected){state.nativeMeta=selected;if(selected.capabilities)state.nativePermissions={...state.nativePermissions,canSend:selected.capabilities.canSend!==false};}if(redraw)render();return true;
    }catch(error){if(current()&&serial===nativeListSerial&&(!options.isCurrent||options.isCurrent())){state.nativeListError=error.message;state.nativeListLoaded=true;state.nativeListCheckedAt=Date.now();if(redraw)render();}return false;}
  }
  async function nativeConversationPage(button){
    const direction=button?.dataset?.direction;
    if(direction==='next'&&state.nativeListPage.nextCursor){const before=state.nativeListPageIndex,next=before+1;state.nativeListCursors[next]=state.nativeListPage.nextCursor;state.nativeListPageIndex=next;const loaded=await refreshNativeConversations(true,next*50,{cursor:state.nativeListCursors[next]});if(!loaded)state.nativeListPageIndex=before;return loaded;}
    if(direction==='previous'&&state.nativeListPageIndex>0){const before=state.nativeListPageIndex;state.nativeListPageIndex--;const loaded=await refreshNativeConversations(true,state.nativeListPageIndex*50,{cursor:state.nativeListCursors[state.nativeListPageIndex]||null});if(!loaded)state.nativeListPageIndex=before;return loaded;}
    return refreshNativeConversations(true,Math.max(0,Number(button?.dataset?.offset)||0));
  }
  function nativeTitle(c){return c?.title||c?.name||c?.participants?.filter(p=>p.id!==state.account?.id).map(p=>p.displayName||'@'+p.username).join(', ')||'Conversation';}
  function nativeAttachmentHTML(message){if(message.deleted_at)return '';const files=(message.attachments||[]).filter(file=>file&&typeof file.url==='string'&&/^\/api\/media\/[a-f0-9]{64}$/.test(file.url));if(!files.length)return '';return `<div class="vh-message-attachments">${files.map(file=>`<div class="vh-message-attachment">${/^image\/(jpeg|png|webp)$/.test(file.contentType)?`<a href="${esc(file.url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(file.url)}" loading="lazy" alt="${esc(file.filename||'Shared image')}" ${file.width&&file.height?`width="${Number(file.width)}" height="${Number(file.height)}"`:''}></a>`:/^audio\/(webm|ogg|mp4|mpeg|wav)(;.*)?$/.test(file.contentType)?`<audio controls preload="metadata" src="${esc(file.url)}" aria-label="${esc(file.filename||'Voice note')}"></audio>`:''}<a href="${esc(file.url)}" download="${esc(file.filename||'attachment')}">${esc(file.filename||'Attachment')}</a><small>${Math.max(1,Math.ceil(Number(file.bytes)/1024))} KB · Standard file stored by VOIDLINE</small></div>`).join('')}</div>`;}
  function nativeMessageHTML(message,{grouped=false,source=null,fresh=false}={}){
    const mine=message.author_id===state.account?.id,canModerate=!state.nativeId&&(state.nativePermissions?.canManageMessages??['owner','moderator'].includes(community()?.role)),author=message.author_name||'Deleted account';
    const actions=message.deleted_at?'':`<div class="vh-message-actions"><button data-native-action="reply" data-event="${esc(message.id)}" aria-label="Reply to message">${icon('reply')}<span>Reply</span></button><button data-native-action="react" data-event="${esc(message.id)}" aria-label="React to message">${icon('smile')}<span>React</span></button><details class="vh-native-more"><summary aria-label="More message actions">${icon('more')}<span>More</span></summary><div role="group" aria-label="Message actions"><button data-native-action="copy" data-event="${esc(message.id)}" aria-label="Copy message">${icon('copy')}<span>Copy</span></button><button data-native-action="link" data-event="${esc(message.id)}" aria-label="Copy message link">${icon('copy')}<span>Link</span></button>${canModerate?`<button data-native-action="pin" data-event="${esc(message.id)}" aria-pressed="${!!message.pinned}">${message.pinned?'Unpin':'Pin'}</button>`:''}<button data-native-action="bookmark" data-event="${esc(message.id)}" aria-pressed="${!!message.saved}" aria-label="${message.saved?'Remove bookmark':'Save message privately'}">${icon('bookmark')}<span>${message.saved?'Saved':'Save'}</span></button><button data-native-action="report" data-event="${esc(message.id)}" aria-label="Report this message">${icon('shield')}<span>Report</span></button>${mine?`<button data-native-action="edit" data-event="${esc(message.id)}">${icon('edit')}<span>Edit</span></button>`:''}${mine||canModerate?`<button data-native-action="delete" data-event="${esc(message.id)}">${icon('trash')}<span>Delete</span></button>`:''}</div></details></div>`;
    // is-own drives the right-aligned bubble in direct conversations; is-fresh
    // plays one short entrance for a message that has just arrived from someone else.
    return `<article class="vh-message${grouped?' vh-message-grouped':''}${mine?' is-own':''}${fresh?' is-fresh':''}" data-native-key="message:${esc(message.id)}" data-native-message="${esc(message.id)}" data-seq="${Number(message.seq)||0}" data-revision="${nativeRevision(message)}" tabindex="-1"><button class="vh-avatar vh-message-profile" data-tone="${avatarTone(message.author_id)}" data-native-action="profile" data-event="${esc(message.id)}" aria-label="View ${esc(author)}'s profile">${avatarHTML({avatar:message.author_avatar,profileAvailable:message.author_profile_available,avatarMedia:message.authorAvatarMedia||message.author_avatar_media||(/^[a-f0-9]{64}$/.test(message.author_avatar_media_id||'')?{url:'/api/media/'+message.author_avatar_media_id}:null)},author)}</button><div><header><button class="vh-author-button" data-name-style="${identityNameStyle(message.author_name_style)}" data-native-action="profile" data-event="${esc(message.id)}">${esc(author)}</button><time title="${esc(new Date(message.created_at).toLocaleString())}">${esc(new Date(message.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))}</time>${message.edited_at?'<small>edited</small>':''}${message.pinned?'<small>Pinned</small>':''}</header>${message.reply_to_id?`<button class="vh-reply-preview" data-native-action="jump" data-event="${esc(message.reply_to_id)}"><b>Reply to ${esc(source?.author_name||'a message')}</b><span>${esc(source?.deleted_at?'Deleted message':source?.text||'Source unavailable · open to check access')}</span></button>`:''}<div class="vh-message-text">${message.deleted_at?'<em>This message was deleted.</em>':formatText(message.text)}</div>${nativeAttachmentHTML(message)}${(message.reactions||[]).length?`<div class="vh-reactions">${message.reactions.map(r=>`<button data-native-action="reaction" data-event="${esc(message.id)}" data-emoji="${esc(r.emoji)}" aria-pressed="${!!r.mine}" aria-label="${esc(r.emoji)} reaction, ${Number(r.count)}">${esc(r.emoji)} ${Number(r.count)}</button>`).join('')}</div>`:''}${actions}</div></article>`;
  }
  function nativeTimelineItems(){
    const rows=nativeRows(),items=[],older=state.nativeId?state.nativeOlder:state.older,boundary=Number(state.nativeMeta?.readSeq)||0;
    const scope=String(state.account?.id||'')+':'+String(nativeKey()||'');if(scope!==nativeMarkupScope){nativeMarkupCache.clear();nativeMarkupScope=scope;}
    const byId=new Map(rows.map(message=>[message.id,message])),alive=new Set(),canModerate=!state.nativeId&&(state.nativePermissions?.canManageMessages??['owner','moderator'].includes(community()?.role));
    let day='',previous=null,unreadShown=false;
    if(older)items.push({key:'history',html:'<button class="vh-history-button" data-native-key="history" data-home="native-older">Load earlier messages</button>'});
    for(const message of rows){const date=new Date(message.created_at),nextDay=Number.isFinite(date.getTime())?[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-'):'unknown';
      if(nextDay!==day){day=nextDay;items.push({key:'day:'+day+':'+message.id,html:`<div class="vh-day-divider" data-native-key="day:${day}:${esc(message.id)}"><span>${nextDay==='unknown'?'Date unavailable':esc(date.toLocaleDateString([],{weekday:'short',month:'long',day:'numeric',year:'numeric'}))}</span></div>`});}
      if(!unreadShown&&state.nativeId&&state.nativeMeta?.unreadCount>0&&Number(message.seq)>boundary&&message.author_id!==state.account?.id){items.push({key:'unread',html:'<div class="vh-unread-divider" data-native-key="unread"><span>Unread messages</span></div>'});unreadShown=true;}
      const grouped=previous&&previous.author_id===message.author_id&&!previous.deleted_at&&!message.deleted_at&&new Date(previous.created_at).toDateString()===date.toDateString()&&Number(message.created_at)-Number(previous.created_at)<=300000;
      const source=message.reply_to_id?byId.get(message.reply_to_id):null,fresh=message.author_id!==state.account?.id&&Math.abs(Date.now()-date.getTime())<4000;
      // Keep text references rather than copying entire histories into JSON cache
      // keys. Small nested presentation fields include personal and media changes.
      const signature=[window.VoidProfilesPanel?.avatar,message.id,message.seq,nativeRevision(message),message.author_id,message.author_name,message.author_avatar,message.author_avatar_media_id,message.author_profile_available,identityNameStyle(message.author_name_style),message.created_at,message.edited_at,message.deleted_at,message.text,message.reply_to_id,!!message.saved,!!message.pinned,grouped,canModerate,fresh,source?.id,source?.author_name,source?.text,source?.deleted_at,JSON.stringify(message.reactions||[]),JSON.stringify(message.attachments||[]),JSON.stringify(message.authorAvatarMedia||message.author_avatar_media||null)];
      let cached=nativeMarkupCache.get(message.id);if(!cached||signature.some((value,index)=>value!==cached.signature[index])){cached={signature,html:nativeMessageHTML(message,{grouped,source,fresh})};nativeMarkupCache.set(message.id,cached);}
      alive.add(message.id);items.push({key:'message:'+message.id,html:cached.html});previous=message;
    }
    for(const id of nativeMarkupCache.keys())if(!alive.has(id))nativeMarkupCache.delete(id);
    const outgoing=nativeQueue().filter(item=>!['accepted','cancelled'].includes(item.status));for(const item of outgoing){const label={queued:'Queued · saved on this device',sending:'Pending · waiting for the server',failed:'Failed · not acknowledged'}[item.status]||'Unconfirmed';items.push({key:'pending:'+item.payload.clientId,html:`<article class="vh-message is-own vh-message-pending${Date.now()-Number(item.createdAt)<1500?' is-fresh':''}" data-native-key="pending:${esc(item.payload.clientId)}" data-native-pending="${esc(item.payload.clientId)}" data-outbox-state="${esc(item.status)}"><span class="vh-avatar" data-tone="${avatarTone(state.account?.id)}">${avatarHTML(state.account,state.account?.displayName)}</span><div><header><b>${esc(state.account?.displayName||'You')}</b><small>${label}</small></header><div class="vh-message-text">${formatText(item.payload.text)}${item.payload.attachmentIds?.length?'<small>Attachment · awaiting message acknowledgment</small>':''}</div>${item.error?`<p class="vh-outbox-error">${esc(item.error)}</p>`:''}<div class="vh-outbox-actions">${item.status==='failed'?`<button class="vh-text-button" data-home="native-outbox-retry" data-client="${esc(item.payload.clientId)}">Retry same request</button>`:''}${item.status!=='sending'?`<button class="vh-text-button" data-home="native-outbox-cancel" data-client="${esc(item.payload.clientId)}">Cancel ${item.attempts?'unconfirmed request':'queued message'}</button>`:''}</div></div></article>`});}
    if(!rows.length&&!outgoing.length)items.push({key:'empty',html:'<div class="vh-history-empty" data-native-key="empty"><h2>No messages yet</h2><p>Send the first message when you are ready.</p></div>'});return items;
  }
  function nativeFeedHTML(){return window.VoidNativeTimeline?'':nativeTimelineItems().map(item=>item.html).join('');}
  function updateNativeLatest(feed){if(feed!==$('home-native-feed'))return;const latest=$('home-native-latest');if(latest)latest.hidden=feed.scrollHeight-feed.clientHeight-feed.scrollTop<80;}
  function bindNativeScroll(feed){if(nativeScrollFeeds.has(feed))return;nativeScrollFeeds.add(feed);feed.addEventListener?.('scroll',()=>updateNativeLatest(feed),{passive:true});}
  function syncNativeFeed(feed,options={}){
    bindNativeScroll(feed);
    const items=nativeTimelineItems();if(window.VoidNativeTimeline&&typeof feed.replaceChildren==='function'){window.VoidNativeTimeline.update(feed,items,options);return;}
    if(typeof feed.querySelectorAll!=='function'||typeof feed.insertBefore!=='function'){const html=items.map(item=>item.html).join('');if(feed.innerHTML!==html)feed.innerHTML=html;return;}
    const existing=new Map(Array.from(feed.children).filter(node=>node.dataset?.nativeKey).map(node=>[node.dataset.nativeKey,node]));let cursor=feed.firstChild;const keep=new Set();
    for(const item of items){let node=existing.get(item.key);if(!node||node.__voidlineHTML!==item.html){const template=document.createElement('template');template.innerHTML=item.html;const fresh=template.content?.firstElementChild;if(!fresh)continue;
      if(node&&node.outerHTML===fresh.outerHTML){node.__voidlineHTML=item.html;}
      else if(node&&node.tagName===fresh.tagName){const menuWasOpen=!!node.querySelector?.('details[open]'),focused=node.contains?.(document.activeElement)?document.activeElement:null,focus=focused?.dataset?{action:focused.dataset.nativeAction,event:focused.dataset.event,emoji:focused.dataset.emoji}:null;node.className=fresh.className;node.innerHTML=fresh.innerHTML;for(const attribute of fresh.attributes||[])node.setAttribute(attribute.name,attribute.value);if(menuWasOpen){const menu=node.querySelector?.('details');if(menu)menu.open=true;}if(focus){const replacement=Array.from(node.querySelectorAll?.('button')||[]).find(button=>button.dataset.nativeAction===focus.action&&button.dataset.event===focus.event&&button.dataset.emoji===focus.emoji);(replacement||node).focus?.({preventScroll:true});}}
      else node=fresh;node.__voidlineHTML=item.html;
    }
    keep.add(node);if(node!==cursor)feed.insertBefore(node,cursor);cursor=node.nextSibling;
    }
    for(const node of Array.from(feed.children))if(!keep.has(node))node.remove();
  }
  function nativeContextHTML(){const draft=nativeDraft(),source=draft.replyToId&&nativeRows().find(m=>m.id===draft.replyToId);return `${draft.replyToId?`<span><b>Replying to ${esc(source?.author_name||'a message')}</b><small>${esc(source?.deleted_at?'Deleted source':source?.text||'Source unavailable')}</small></span><button class="vh-icon-button" data-home="native-cancel-reply" aria-label="Cancel reply">${icon('close')}</button>`:''}${(draft.mentions||[]).length?`<div class="vh-mention-chips" aria-label="People notified by this message"><span>Notify</span>${draft.mentions.map(person=>`<button type="button" data-home="native-remove-mention" data-account="${esc(person.id)}" aria-label="Do not notify @${esc(person.username)}">@${esc(person.username)} ×</button>`).join('')}</div>`:''}`;}
  function mentionDialog(){if(state.nativeId||!state.communityId)return announce('Person mentions are available in community channels.');captureNativeDraft();showDialog('Mention a community member','Choose a unique username. Only selected people receive a mention; typing an @name by itself does not notify anyone.',`<form class="vh-form" data-home-form="native-mention-search"><label class="vh-field">Find a person<input name="query" placeholder="Username or display name" maxlength="64" autocomplete="off" autofocus></label><button class="vh-primary" type="submit">Search members</button>${formError}</form><div id="home-mention-results" class="vh-result-list"></div>`);}
  async function searchMentionMembers(data){const current=guard(),ticket=state.dialogGeneration,serial=++mentionSearchSerial,communityId=state.communityId,result=await request('/api/live/communities/'+encodeURIComponent(communityId)+'/members?limit=30&query='+encodeURIComponent(String(data.query||'').slice(0,64)));if(!current()||ticket!==state.dialogGeneration||serial!==mentionSearchSerial||communityId!==state.communityId)return;const node=$('home-mention-results');if(node)node.innerHTML=(result.members||[]).filter(member=>member.mentionable!==false&&member.username).map(member=>`<button class="vh-search-result" data-home="native-add-mention" data-account="${esc(member.id)}" data-username="${esc(member.username)}"><span class="vh-avatar">${avatarHTML(member,member.display_name||member.displayName||member.username)}</span><b data-name-style="${identityNameStyle(member.nameStyle)}">${esc(member.display_name||member.displayName||member.username)}</b><small>@${esc(member.username)}</small></button>`).join('')||'<p>No matching community members.</p>';}
  function addNativeMention(button){const draft=nativeDraft(),id=button?.dataset?.account,username=button?.dataset?.username;if(state.nativeId||!id||!username)return;draft.mentions=draft.mentions||[];if(!draft.mentions.some(person=>person.id===id)){if(draft.mentions.length>=20)return announce('A message can notify up to 20 people.');draft.mentions.push({id,username});}const input=$('home-native-input'),text=(input?.value||draft.text||'');if(!text.includes('@'+username)&&text.length+username.length+3<=4000)draft.text=text+(text&&!/\s$/.test(text)?' ':'')+'@'+username+' ';persistNativeDraft();closeDialog();if(input){input.value=draft.text;input.focus();autoSizeComposer(input);}paintNative();}
  function nativeSendStatus(){const rows=nativeQueue().filter(item=>!['accepted','cancelled'].includes(item.status)),failed=rows.filter(item=>item.status==='failed').length;return failed?failed+' failed · later messages are queued until you retry or cancel':rows.length?rows.length+' outgoing · saved on this device · server acknowledgment pending':nativeDraft().error||'Standard · stored by VOIDLINE · not end-to-end encrypted';}
  function nativeComposer(){
    if(state.nativeMode!=='standard')return '<div class="vh-composer-blocked"><span>'+((state.nativeLoading||state.loading)?'Loading conversation permissions…':'This conversation is unavailable. Choose another conversation or retry.')+'</span></div>';
    if(!state.nativePermissions?.canSend)return '<div class="vh-composer-blocked"><span>You can read this channel. Posting is restricted by its permissions.</span></div>';
    if(!nativeAllowed())return `<div class="vh-composer-blocked vh-standard-entry">${icon('shield')}<div><b>Choose how to send</b><span>Standard messages are stored by VOIDLINE and are not end-to-end encrypted.</span></div><button class="vh-secondary" data-home="native-consent">Review standard messaging</button></div>`;
    const draft=nativeDraft();return `<div id="home-native-context" class="vh-composer-context" ${draft.replyToId||draft.mentions?.length?'':'hidden'}>${nativeContextHTML()}</div><form class="vh-secure-composer vh-native-composer" data-home-form="native-message"><label class="vh-sr-only" for="home-native-input">Write a standard message</label>${formatTools()}<textarea id="home-native-input" name="text" maxlength="4000" rows="2" placeholder="Write a message…">${esc(draft.text)}</textarea>${!state.nativeId?'<button class="vh-icon-button" type="button" data-home="native-mention" aria-label="Mention a community member">@</button>':''}${window.VoidNativeMedia||needsFeature('media')?'<button class="vh-icon-button" type="button" data-home="native-attach" aria-label="Attach a standard file">'+icon('attach')+'</button><button class="vh-icon-button" type="button" data-home="native-voice" aria-label="Record a standard voice note">'+icon('mic')+'</button>':''}<button class="vh-primary" type="submit">Send</button></form><div class="vh-compose-status vh-native-status"><span id="home-native-status" role="status">${esc(nativeSendStatus())}</span><button class="vh-text-button" data-home="native-retry" ${nativeQueue().some(item=>item.status==='failed')?'':'hidden'}>Retry send</button><button class="vh-text-button" data-home="native-clear" ${nativeQueue().some(item=>item.status==='failed')?'':'hidden'}>Discard pending send</button></div>`;
  }
  const giftNotes=Object.freeze({
    available(recipientId){
      return !!recipientId&&recipientId!==state.account?.id&&secureReady()&&!!state.secure?.canSendGiftNote?.()&&
        state.secureRooms.some(room=>room.isDirect&&room.memberCount===2);
    },
    async check({id,username,receipt}){
      const messenger=state.secure;
      if(!this.available(id))return false;
      try{
        const person=receipt?null:(await request('/api/encryption/recipient?username='+encodeURIComponent(username))).recipient;
        if(messenger!==state.secure||(!receipt&&person?.accountId!==id))return false;
        const verified=await messenger.verifyGiftChat({matrixUserId:person?.matrixUserId,receipt});
        return verified&&messenger===state.secure&&this.available(id);
      }catch{return false;}
    },
    async send(note){
      if(!this.available(note.recipientId))throw Error('A verified encrypted direct chat is required. Your note was not sent.');
      return state.secure.sendGiftNote(note);
    }
  });
  window.VoidGiftNotes=giftNotes;
  async function startConversationGift(){
    const current=guard(),id=state.nativeId,meta=state.nativeMeta;
    if(!id||meta?.kind!=='dm')return;
    const peer=meta.participants?.find(person=>person.id!==state.account.id);
    if(!peer?.username)return announce('This person is unavailable.');
    captureNativeDraft();
    if(needsFeature('collection'))await loadFeature('collection');
    if(!current()||state.nativeId!==id)return;
    if(!window.VoidCosmetics?.sendTo)return announce('Gift tools are unavailable. Try again.');
    return window.VoidCosmetics.sendTo(peer);
  }
  function privateGiftHTML(note,eventId,own){
    const share=!own&&!note.thankYou&&note.message.trim()?
      `<button type="button" class="vh-text-button" data-secure-action="review-gift-quote" data-event="${esc(eventId)}">Share dedication on profile…</button>`:'';

    const chars=Array.from(note.phrase||'');
    const lines=note.phrase?.includes('\n')?note.phrase.split('\n'):[chars.slice(0,12).join(''),chars.slice(12).join('')];
    const phrase=note.phrase?`<button type="button" class="vh-pager" data-secure-action="relight-pager" data-event="${esc(eventId)}" title="Relight the pager"><small>03:33 · decorative display</small><b dir="auto">${lines.map(esc).join('\n')}</b><small>Relight pager</small></button>`:'';
    return `<details class="vh-dedication"><summary>${note.thankYou?'Private thank-you':'Private gift dedication'}</summary>
      ${phrase}<div dir="auto">${esc(note.message)}</div><small>Gift receipt · ${esc(note.requestId)}</small>${share}</details>`;
  }
  function nativeConversationView(){
    const direct=!!state.nativeId,meta=direct?state.nativeMeta:channel(),error=state.nativeError||(!direct?state.error:''),loading=state.nativeLoading||(!direct&&state.loading);
    return `<header class="vh-page-header vh-conversation-header"><button class="vh-icon-button vh-mobile-back" data-home="${direct?'chats':'back-server'}" aria-label="Back to ${direct?'conversations':'channels'}">${icon('back')}</button><span class="vh-chat-avatar" aria-hidden="true">${direct?esc(String(nativeTitle(meta)||'Chat').slice(0,2).toUpperCase()):'#'}</span><div class="vh-conversation-heading"><span class="vh-eyebrow">${direct?(meta?.kind==='group'?'PRIVATE GROUP':'DIRECT MESSAGE'):esc(community()?.name||'Community')}</span><h1 id="home-native-title">${direct?esc(nativeTitle(meta)):'# '+esc(meta?.name||'Channel')}</h1></div><div class="vh-conversation-tools"><button class="vh-icon-button" data-home="native-participants" aria-label="Show participants" title="Participants">${icon('you')}</button><details class="vh-conversation-menu"><summary aria-label="Conversation options" title="Conversation options">${icon('more')}</summary><div>${direct?(meta?.kind==='dm'?'<button type="button" data-home="conversation-gift">Send a gift</button>':''):'<button type="button" data-home="channel-pins">Pinned messages</button>'}<button type="button" data-home="native-refresh">Refresh messages</button><button type="button" class="vh-mark-read" data-home="native-mark-read" title="Mark messages up to the last visible one as read" aria-label="Mark visible messages as read">Mark visible messages as read</button><button type="button" data-home="native-security">Conversation privacy</button></div></details></div></header><div class="vh-native-security"><span>${icon('shield')}<b>Standard messaging</b><span>Not end-to-end encrypted</span><small id="home-native-connection">${esc(state.nativeConnection||'Checking for conversation updates')}</small></span><button class="vh-text-button" data-home="native-security">Details</button></div><div id="home-native-feed" class="vh-feed${direct?' vh-feed-direct'+(meta?.kind==='group'?' vh-feed-group':''):''}" tabindex="0" role="log" aria-live="polite" aria-relevant="additions text" aria-atomic="false" aria-label="Standard conversation messages">${loading?'<p role="status">Loading messages…</p>':nativeFeedHTML()}</div><div id="home-native-error" class="vh-native-error" role="status" ${error?'':'hidden'}>${esc(error)}</div><button id="home-native-latest" class="vh-jump-latest" data-home="native-latest" hidden>Jump to latest</button>${nativeComposer()}`;
  }
  function nativeRevision(message){const value=Number(message?.revision??message?.change_seq??0);return Number.isSafeInteger(value)&&value>=0?value:0;}
  const nativeAuthorFields=['author_name','author_username','author_avatar','authorAvatarMedia','author_avatar_media','author_avatar_media_id','author_profile_available','author_name_style','authorRevision'];
  const nativeAuthorRestrictions=new Map();let nativeAuthorReadSequence=0;
  const beginNativeAuthorRead=()=>++nativeAuthorReadSequence;
  function nativeAuthorRevision(message){const value=Number(message?.authorRevision??0);return Number.isSafeInteger(value)&&value>=0?value:0;}
  function copyNativeAuthor(target,source){const next={...target};for(const field of nativeAuthorFields)if(Object.prototype.hasOwnProperty.call(source,field))next[field]=source[field];if(Object.prototype.hasOwnProperty.call(source,'authorAvatarMedia'))next.author_avatar_media=source.authorAvatarMedia;return next;}
  function nativeAuthorProjections(profiles,{authorRead=0}={}){
    const authors=new Map(),scope=state.account?.id+'|'+nativeKey()+'|';
    for(const profile of nativeRows()){const old=authors.get(profile.author_id);if(typeof profile.author_id==='string'&&(!old||nativeAuthorRevision(profile)>nativeAuthorRevision(old)))authors.set(profile.author_id,profile);}
    for(const profile of profiles||[]){if(typeof profile?.author_id!=='string')continue;const key=scope+profile.author_id,old=authors.get(profile.author_id),revision=nativeAuthorRevision(profile),previous=nativeAuthorRevision(old),mask=nativeAuthorRestrictions.get(key);
      if(profile.author_profile_available===false){
        // Restriction is authoritative even when deletion removed the profile
        // counter. Older permissive responses cannot undo this projection.
        const restricted={...profile,author_avatar:null,authorAvatarMedia:null,author_avatar_media:null,author_avatar_media_id:null,author_profile_available:false,author_name_style:'plain',authorRevision:Math.max(revision,previous)};
        nativeAuthorRestrictions.set(key,{barrier:nativeAuthorReadSequence,profile:restricted});authors.set(profile.author_id,restricted);continue;
      }
      if(mask){if(profile.author_profile_available===true&&authorRead>mask.barrier){nativeAuthorRestrictions.delete(key);authors.set(profile.author_id,{...profile,authorRevision:Math.max(revision,previous)});}continue;}
      if(!old||revision>previous||revision===previous&&(authorRead>0||revision===0))authors.set(profile.author_id,profile);
    }
    for(const[id,profile]of authors){const mask=nativeAuthorRestrictions.get(scope+id);if(mask)authors.set(id,{...mask.profile,authorRevision:Math.max(nativeAuthorRevision(mask.profile),nativeAuthorRevision(profile))});}
    return authors;
  }
  function applyNativeAuthorProjection(authors){const messages=nativeRows().map(message=>{const profile=authors.get(message.author_id);return profile?copyNativeAuthor(message,profile):message;});if(state.nativeId)state.nativeMessages=messages;else state.messages=messages;}
  function applyNativeAuthors(profiles,options){applyNativeAuthorProjection(nativeAuthorProjections(profiles,options));}
  function mergeNative(rows,options){
    const authors=nativeAuthorProjections(rows,options),map=new Map(nativeRows().map(message=>[message.id,message]));
    for(const message of rows||[]){if(!message?.id)continue;const old=map.get(message.id),revision=nativeRevision(message),previous=nativeRevision(old);
      const personal=Number(message.bookmarkRevision)||0,oldPersonal=Number(old?.bookmarkRevision)||0;
      if(old&&(revision<previous||revision===previous&&revision>0||old.deleted_at&&!message.deleted_at)){if(personal>oldPersonal)map.set(message.id,{...old,saved:!!message.saved,bookmarkRevision:personal});continue;}
      map.set(message.id,old&&oldPersonal>personal?{...message,saved:old.saved,bookmarkRevision:oldPersonal}:message);
    }
    const messages=[...map.values()].sort((a,b)=>Number(a.seq)-Number(b.seq)||String(a.id).localeCompare(String(b.id)));
    if(state.nativeId)state.nativeMessages=messages;else state.messages=messages;
    applyNativeAuthorProjection(authors);
  }
  function paintNative({forceBottom=false}={}){
    const feed=$('home-native-feed');if(!feed)return;const atBottom=feed.scrollHeight-feed.clientHeight-feed.scrollTop<80,top=feed.scrollTop;syncNativeFeed(feed,{forceBottom});if(!window.VoidNativeTimeline?.get(feed)){if(forceBottom||atBottom)feed.scrollTop=feed.scrollHeight;else feed.scrollTop=top;}
    updateNativeLatest(feed);
    const title=$('home-native-title');if(title&&state.nativeId)title.textContent=nativeTitle(state.nativeMeta);const status=$('home-native-status');if(status)status.textContent=nativeSendStatus();const connection=$('home-native-connection');if(connection)connection.textContent=state.nativeConnection||'Checking for conversation updates';
    const context=$('home-native-context');if(context){context.hidden=!nativeDraft().replyToId&&!nativeDraft().mentions?.length;const html=nativeContextHTML();if(context.innerHTML!==html)context.innerHTML=html;}
    const error=$('home-native-error');if(error){error.textContent=state.nativeError||'';error.hidden=!state.nativeError;}
    const retry=document.querySelector?.('[data-home="native-retry"]'),clear=document.querySelector?.('[data-home="native-clear"]');for(const node of[retry,clear])if(node)node.hidden=!nativeQueue().some(item=>item.status==='failed');
    const submit=document.querySelector?.('.vh-native-composer [type="submit"]');if(submit)submit.disabled=!!nativeDraft().enqueueBusy;autoSizeComposer($('home-native-input'));
  }
  let nativeRefreshPending=false;
  function scheduleNativeCatchup(){
    if(!nativeRefreshPending||document.hidden||state.nativeRetryAt||state.nativeMode!=='standard')return;
    const current=guard(),key=nativeKey();
    clearTimeout(nativeCatchupTimer);
    nativeCatchupTimer=setTimeout(()=>{
      if(current()&&nativeKey()===key&&!document.hidden&&nativeRefreshPending)return refreshNativeMessages();
    },40);
  }
  function beginNativeLoad(direct){
    // The previous request's guarded finally no longer owns either loading flag.
    nativePollSerial++;clearTimeout(nativeCatchupTimer);nativeLastCheck=0;nativeRefreshPending=false;
    state.nativeLoading=direct;state.loading=!direct;state.nativeConnection='Loading conversation';
    state.nativePollBusy=false;state.nativeRetryAt=0;state.nativePollFailures=0;state.nativeCatchingUp=false;
    state.nativeViewed.clear();state.nativeCursor=0;state.nativeChangeCursor=0;
  }
  function nativePageCursor(result,after=0){
    // Individual acknowledgements and edits may arrive ahead of unseen history.
    // Only a history page can advance the cursor across those gaps.
    return Math.max(after,Number(result.page?.after)||0,...(result.messages||[]).map(m=>Number(m.seq)||0));
  }
  async function openNativeConversation(id){
    if(!state.account||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))throw Error('Choose a valid Voidline conversation.');
    captureNativeDraft();captureSecureDraft();beginNativeLoad(true);state.generation++;const current=guard();setDestinationView('chats');state.nativeId=id;state.nativeMeta=state.nativeConversations.find(c=>c.id===id)||null;state.secureRoomId=null;state.secureMessages=[];state.channelId=null;state.communityId=null;state.nativeMessages=[];state.nativeError='';state.nativePermissions={canSend:false};state.nativeMode=null;render();remember();pushRoute('#messages/'+encodeURIComponent(id));
    try{const detail=await request('/api/messages/conversations/'+encodeURIComponent(id));if(!current()||state.nativeId!==id)return;const unread=Number(detail.conversation?.unreadCount)>0&&Number.isSafeInteger(detail.conversation?.readSeq),query=unread?'after='+detail.conversation.readSeq+'&limit=50':'limit=50',authorRead=beginNativeAuthorRead();const result=await request('/api/messages/conversations/'+encodeURIComponent(id)+'/messages?'+query);if(!current()||state.nativeId!==id)return;if(detail.conversation?.securityMode!=='standard'||result.securityMode!=='standard')throw Error('This route cannot open encrypted or unknown conversation types.');state.nativeMeta=detail.conversation;state.nativeMode='standard';state.nativePermissions={canSend:detail.conversation.capabilities?.canSend!==false};mergeNative(result.messages||[],{authorRead});state.nativeOlder=unread?detail.conversation.readSeq>0:!!result.hasMore;state.nativeCursor=nativePageCursor(result);state.nativeChangeCursor=Number(result.changeCursor)||0;state.nativeConnection='Last checked '+new Date().toLocaleTimeString()+' · live updates connecting';}
    catch(error){if(current()){state.nativeError=error.message;if(error.status===403||error.status===404){state.nativeMessages=[];state.nativePermissions={canSend:false};}}}
    finally{if(current()){state.nativeLoading=false;render();scheduleNativeCatchup();try{await restoreNativeQueue();if(nativeAllowed())drainNativeQueue().catch(error=>announce(error.message));}catch(_){}if(!current())return;
      const feed=$('home-native-feed');if(feed){
        if(window.VoidNativeTimeline?.get(feed)?.resumeReading?.(state.readPositions.get(nativeKey())))return;
        const firstUnread=state.nativeMeta?.unreadCount?nativeRows().find(m=>m.seq>Number(state.nativeMeta.readSeq||0)&&m.author_id!==state.account?.id):null;const anchor=firstUnread&&document.querySelector?.(`[data-native-message="${firstUnread.id}"]`);if(firstUnread&&window.VoidNativeTimeline?.get(feed))window.VoidNativeTimeline.get(feed).jump('message:'+firstUnread.id,{align:'start'});else if(anchor)anchor.scrollIntoView?.({block:'start'});else if(window.VoidNativeTimeline?.get(feed))window.VoidNativeTimeline.get(feed).latest();else feed.scrollTop=feed.scrollHeight;}}}
  }
  async function refreshNativeMessages(fromStream=false){
    const key=nativeKey();if(!state.account||!key)return;
    // A newer stream hint may land after the server took its snapshot. Coalesce
    // those hints and read again only once the in-flight cursor has committed.
    if(fromStream)nativeRefreshPending=true;
    if(state.nativePollBusy||state.nativeLoading||state.loading||Date.now()<state.nativeRetryAt)return;
    nativeRefreshPending=false;clearTimeout(nativeCatchupTimer);
    const current=guard(),path=nativePath(),direct=!!state.nativeId,serial=++nativePollSerial;state.nativePollBusy=true;let more=false,incoming=0;
    try{
      let after=Number(state.nativeCursor)||0,changeAfter=Number(state.nativeChangeCursor)||0;
      for(let page=0;page<6;page++){
        const authorRead=beginNativeAuthorRead();let result,changes=[],changePage;
        if(direct){result=await request(path+'/messages?after='+after+'&changesAfter='+changeAfter+'&limit=100');changes=result.changes||[];}
        else{const pair=await Promise.all([request(path+'/messages?after='+after+'&limit=100'),request(path+'/changes?after='+changeAfter+'&limit=100')]);result=pair[0];changePage=pair[1];changes=changePage.messages||[];}
        if(!current()||nativeKey()!==key||serial!==nativePollSerial)return;
        const knownIds=new Set(nativeRows().map(message=>message.id));incoming+=(result.messages||[]).filter(message=>!knownIds.has(message.id)&&message.author_id!==state.account?.id&&Number(message.seq)>after).length;mergeNative([...(result.messages||[]),...changes],{authorRead});if(direct)applyNativeAuthors(result.authorProfiles,{authorRead});
        if(!direct&&result.permissions){const changed=!!state.nativePermissions?.canSend!==!!result.permissions.canSend;captureNativeDraft();state.nativePermissions=result.permissions;if(changed)render();}
        const nextAfter=nativePageCursor(result,after);
        const nextChange=Math.max(changeAfter,Number(direct?result.changeCursor:changePage.cursor)||0);
        more=!!(result.hasMore||result.page?.hasMore||(direct?result.changesHasMore:changePage.hasMore));
        if(more&&nextAfter===after&&nextChange===changeAfter)throw Error('Update pages did not advance. Refresh to retry safely.');
        state.nativeCursor=nextAfter;state.nativeChangeCursor=nextChange;state.nativeCatchingUp=more;state.nativeError='';
        state.nativeConnection=more?'Catching up · '+(page+1)+' update pages processed':nativeRealtime?.state().phase==='live'?'Live updates connected':'Last checked '+new Date().toLocaleTimeString()+' · checking for updates';
        paintNative();after=nextAfter;changeAfter=nextChange;if(!more)break;
      }
      state.nativeRetryAt=0;state.nativePollFailures=0;nativeLastCheck=Date.now();if(incoming&&current()&&nativeKey()===key){const announcer=$('home-announcer');if(announcer)announcer.textContent=incoming+' new '+(incoming===1?'message':'messages')+' in this conversation.';}
    }catch(error){if(current()&&nativeKey()===key&&serial===nativePollSerial){state.nativeCatchingUp=false;state.nativePollFailures=Math.min(5,state.nativePollFailures+1);state.nativeRetryAt=Date.now()+Math.min(30000,1000*2**state.nativePollFailures);state.nativeError=error.message;state.nativeConnection='Connection interrupted · retrying while this conversation is open';if(error.status===403||error.status===404){if(direct)state.nativeMessages=[];else state.messages=[];state.nativePermissions={canSend:false};render();}else paintNative();}}
    finally{
      if(serial===nativePollSerial){
        state.nativePollBusy=false;
        if(current()&&nativeKey()===key){
          if(more)nativeRefreshPending=true;
          scheduleNativeCatchup();
        }
      }
    }
  }
  function visibleNativeSequence(){
    const key=nativeKey(),feed=$('home-native-feed');if(!key||!feed||document.hidden||document.hasFocus?.()===false||dialog?.open||typeof feed.getBoundingClientRect!=='function'||typeof feed.querySelectorAll!=='function')return 0;
    const viewport=feed.getBoundingClientRect(),top=Math.max(0,viewport.top),bottom=Math.min(Number(window.innerHeight)||viewport.bottom,viewport.bottom);if(bottom<=top)return 0;
    const known=new Map(nativeRows().map(message=>[message.id,message]));let seq=0;
    for(const node of feed.querySelectorAll('[data-native-message]')){const message=known.get(node.dataset.nativeMessage);if(!message||typeof node.getBoundingClientRect!=='function')continue;const rect=node.getBoundingClientRect(),height=Math.max(0,rect.bottom-rect.top),visible=Math.max(0,Math.min(bottom,rect.bottom)-Math.max(top,rect.top));
      if(height>0&&(visible/height>=.6||height>bottom-top&&visible>=Math.min(200,(bottom-top)*.6)))seq=Math.max(seq,Number(message.seq)||0);
    }
    if(seq)state.nativeViewed.set(key,Math.max(state.nativeViewed.get(key)||0,seq));return seq;
  }
  async function markNativeRead(){
    const seq=visibleNativeSequence(),current=guard(),key=nativeKey(),id=state.nativeId;if(!key||!seq)return false;
    const payload={seq};await request(id?nativePath()+'/read':'/api/live/read',id?payload:{...payload,channelId:state.channelId});
    if(!current()||nativeKey()!==key)return false;
    if(id){const conversation=state.nativeConversations.find(c=>c.id===id);if(conversation){conversation.readSeq=Math.max(Number(conversation.readSeq)||0,seq);if(seq>=Number(conversation.lastSeq||0))conversation.unreadCount=0;}}
    return true;
  }
  async function nativeOlderMessages(){const key=nativeKey(),rows=nativeRows();if(!rows.length||!(state.nativeId?state.nativeOlder:state.older))return;const current=guard(),feed=$('home-native-feed'),top=feed?.scrollTop||0,height=feed?.scrollHeight||0;try{const authorRead=beginNativeAuthorRead(),result=await request(nativePath()+'/messages?before='+rows[0].seq+'&limit=50');if(!current()||nativeKey()!==key)return;mergeNative(result.messages,{authorRead});if(state.nativeId)state.nativeOlder=!!result.hasMore;else state.older=!!result.page?.hasMore;paintNative();const next=$('home-native-feed');if(next&&!window.VoidNativeTimeline?.get(next))next.scrollTop=top+next.scrollHeight-height;}catch(error){if(current())announce(error.message);}}
  async function sendNative(retry=false){
    if(!retry&&composingInputs.has($('home-native-input')))return;
    if(retry)return nativeOutboxAction('retry');const key=nativeKey(),accountId=state.account?.id;if(!key||!nativeAllowed()||state.nativeMode!=='standard')return standardConsent();if(!state.nativePermissions?.canSend)return announce('You do not have permission to send in this conversation.');
    captureNativeDraft();const draft=nativeDraft(key);if(draft.enqueueBusy)return;const text=draft.text.trim();if(!text)return;if(text.length>4000)return announce('Messages can contain up to 4,000 characters.');draft.enqueueBusy=true;const enqueueOwner=crypto.randomUUID();draft.enqueueOwner=enqueueOwner;
    const payload={clientId:crypto.randomUUID(),text,replyToId:draft.replyToId||null,...(!state.nativeId?{mentionIds:(draft.mentions||[]).map(person=>person.id)}:{})};
    try{await restoreNativeQueue(key);if(state.account?.id!==accountId)return;await window.VoidNativeOutbox.enqueue(accountId,key,payload);if(state.account?.id!==accountId)return;if(draft.enqueueOwner===enqueueOwner){draft.enqueueBusy=false;draft.enqueueOwner=null;}draft.text=draft.text.trim()===text?'':draft.text;if(draft.replyToId===payload.replyToId)draft.replyToId=null;const sentMentions=new Set(payload.mentionIds||[]);draft.mentions=draft.mentions.filter(person=>!sentMentions.has(person.id));persistNativeDraft(key);if(nativeKey()===key){const input=$('home-native-input');if(input&&input.value.trim()===text)input.value='';}updateNativeQueue(accountId,key,await window.VoidNativeOutbox.list(accountId,key));await drainNativeQueue(key);}
    catch(error){if(state.account?.id===accountId){draft.error=error.message;announce(error.message);}}
    finally{if(draft.enqueueOwner===enqueueOwner){draft.enqueueBusy=false;draft.enqueueOwner=null;}if(state.account?.id===accountId&&nativeKey()===key)paintNative();}
  }
  async function queueNativeAttachment(asset,text=''){
    const key=nativeKey(),accountId=state.account?.id,sessionId=state.session?.id;
    const canAttach=()=>state.account?.id===accountId&&state.session?.id===sessionId&&nativeKey()===key&&state.nativeMode==='standard'&&state.nativePermissions?.canSend;
    if(!key||!nativeAllowed()||!canAttach())throw Error('Open a permitted Standard conversation before attaching a file.');
    if(!asset?.id)throw Error('The upload was not acknowledged.');
    const draft=nativeDraft(key),replyToId=draft.replyToId||null;
    await restoreNativeQueue(key);
    if(!canAttach())throw Error('The conversation or your permission changed before this file was queued.');
    const record=await window.VoidNativeOutbox.enqueue(accountId,key,{clientId:crypto.randomUUID(),text:String(text).slice(0,4000),replyToId,attachmentIds:[asset.id]});
    if(state.account?.id!==accountId||state.session?.id!==sessionId)return;
    if(draft.replyToId===replyToId){draft.replyToId=null;persistNativeDraft(key);}
    // The IndexedDB commit acknowledges Add to outbox. A delivery or refresh
    // failure belongs to this row and must never reopen the upload for sending.
    const rows=nativeQueue(key);
    if(!rows.some(row=>row.id===record.id))updateNativeQueue(accountId,key,[...rows,record]);
    drainNativeQueue(key).catch(()=>{if(canAttach())announce('Attachment queued. Delivery status will refresh when the outbox reconnects.');});
  }
  function nativeMedia(kind){
    const key=nativeKey(),accountId=state.account?.id,sessionId=state.session?.id;
    if(!nativeAllowed())return standardConsent();
    const isCurrent=()=>state.account?.id===accountId&&state.session?.id===sessionId&&nativeKey()===key&&state.nativeMode==='standard'&&state.nativePermissions?.canSend;
    if(!isCurrent())return announce('You do not have permission to attach files in this conversation.');
    if(!window.VoidNativeMedia)return announce('File uploads are unavailable.');
    return window.VoidNativeMedia.open({kind,accountId,conversationId:state.nativeId||null,channelId:state.nativeId?null:state.channelId,csrf:state.csrf,request,showDialog,closeDialog,announce,isCurrent,enqueueAttachment:(asset,text)=>{
      if(!isCurrent())throw Error('The conversation or your permission changed before attaching this file.');
      return queueNativeAttachment(asset,text);
    }});
  }
  async function jumpNative(messageId){
    const current=guard(),key=nativeKey();let message=nativeRows().find(m=>m.id===messageId);
    if(!message){
      const result=await request((state.nativeId?'/api/messages/messages/':'/api/live/messages/')+encodeURIComponent(messageId));if(!current()||nativeKey()!==key)return;message=result.message;
      if(!message||(state.nativeId?message.conversation_id!==state.nativeId:message.channel_id!==state.channelId))throw Error('This source belongs to a different conversation.');
      showDialog('Source message','This is an individual source preview. Surrounding history is not loaded; the conversation behind it stays in place.',`<article class="vh-source-preview"><header><b>${esc(message.author_name||'Resident')}</b><time>${esc(time(message.created_at))}</time></header><div class="vh-message-text">${message.deleted_at?'<em>This message was deleted.</em>':formatText(message.text)}</div></article><button class="vh-primary" data-home="close-dialog">Back to conversation</button>`);
    }else{const feed=$('home-native-feed');if(window.VoidNativeTimeline?.get(feed)?.jump('message:'+messageId)){pushRoute('#'+(state.nativeId?'messages/'+encodeURIComponent(state.nativeId):'servers/'+encodeURIComponent(state.communityId)+'/channels/'+encodeURIComponent(state.channelId))+'/messages/'+encodeURIComponent(messageId));return;}const node=document.querySelector?.(`[data-native-message="${String(messageId).replace(/["\\]/g,'')}"]`);node?.scrollIntoView?.({block:'center'});node?.focus?.({preventScroll:true});}
    pushRoute('#'+(state.nativeId?'messages/'+encodeURIComponent(state.nativeId):'servers/'+encodeURIComponent(state.communityId)+'/channels/'+encodeURIComponent(state.channelId))+'/messages/'+encodeURIComponent(messageId));
  }
  async function nativeAction(action,id,button){const message=nativeRows().find(m=>m.id===id),key=nativeKey(),ticket=state.dialogGeneration;if(!key)return;if(action==='jump')return jumpNative(id);if(!message)return;if(action==='profile')return window.VoidProfilesPanel?.openProfile?.(message.author_id,true)||announce('Profile details are unavailable.');if(!state.nativeId&&(action==='pin'||action==='bookmark')){
      if(!nativeAllowed())return standardConsent();
      const current=guard(),pin=action==='pin',active=!(pin?message.pinned:message.saved);
      button.disabled=true;
      try{
        const result=await request('/api/live/messages/'+encodeURIComponent(id)+(pin?'/pin':'/save'),{active,acknowledgeStandard:true});
        if(!current()||key!==nativeKey())return;
        if(result.message?.id!==id)throw Error('Message unavailable. Refresh this channel.');
        mergeNative([result.message]);
        const latest=nativeRows().find(row=>row.id===id);
        if(!pin&&latest)latest.saved=result.saved;
        paintNative();announce(pin?(active?'Pinned to channel.':'Unpinned.'):(active?'Saved privately.':'Bookmark removed.'));
      }finally{if(button.isConnected)button.disabled=false;}
      return;
    }
    if(action==='bookmark'){const current=guard(),saved=!message.saved,result=await request('/api/messages/messages/'+encodeURIComponent(id)+'/bookmark',{saved});if(!current()||nativeKey()!==key)return;const latest=nativeRows().find(row=>row.id===id);if(latest&&(Number(result.bookmarkRevision)||0)>=(Number(latest.bookmarkRevision)||0)){latest.saved=result.saved??saved;if(result.bookmarkRevision!==undefined)latest.bookmarkRevision=result.bookmarkRevision;}paintNative();return;}if(action==='copy')return copy(message.text||'','Message copied.');if(action==='link')return copy(location.origin+'/#'+(state.nativeId?'messages/'+encodeURIComponent(state.nativeId):'servers/'+encodeURIComponent(state.communityId)+'/channels/'+encodeURIComponent(state.channelId))+'/messages/'+encodeURIComponent(id),'Message link copied.');if(action==='reply'){nativeDraft().replyToId=id;persistNativeDraft();paintNative();$('home-native-input')?.focus();return;}
    if(!nativeAllowed())return standardConsent();
    if(action==='react')return showDialog('Add a reaction','Reactions are shared with this conversation.',`<div class="vh-emoji-picker">${['👍','❤️','🔥','😂','👀','✨'].map(emoji=>`<button data-native-action="reaction" data-event="${esc(id)}" data-emoji="${emoji}" aria-label="React ${emoji}">${emoji}</button>`).join('')}</div>`);
    if(action==='report')return window.VoidOrganize?.report?.(state.nativeId?'native-message':'message',id);if(action==='edit')return showDialog('Edit message','Changes synchronize with the conversation.',`<form class="vh-form" data-home-form="native-edit" data-message="${esc(id)}" data-target="${esc(key)}"><label class="vh-field">Message<textarea name="text" rows="4" maxlength="4000" required autofocus>${esc(message.text)}</textarea></label>${!state.nativeId&&(message.mention_ids||[]).length?'<label class="vh-check"><input type="checkbox" name="clearMentions">Clear existing mention notifications. Text changes alone do not choose new recipients.</label>':''}${formError}<button class="vh-primary" type="submit">Save edit</button></form>`);
    if(action==='delete')return showDialog('Delete message?','Its text will be replaced by a deletion marker for everyone.',`<form data-home-form="native-delete" data-message="${esc(id)}" data-target="${esc(key)}">${formError}<button class="vh-danger" type="submit">Delete message</button><button class="vh-secondary" type="button" data-home="close-dialog">Cancel</button></form>`);
    if(action==='reaction'){const current=guard(),emoji=button.dataset.emoji,active=!message.reactions?.find(r=>r.emoji===emoji)?.mine;if(button)button.disabled=true;try{const result=await request((state.nativeId?'/api/messages/messages/':'/api/live/messages/')+encodeURIComponent(id)+'/'+(state.nativeId?'react':'reaction'),{emoji,active,acknowledgeStandard:true});if(!current()||nativeKey()!==key)return;if(result.message?.id!==id)throw Error('The server did not acknowledge this message action. Refresh before retrying.');mergeNative([result.message]);if(ticket===state.dialogGeneration)closeDialog();paintNative();}finally{if(button?.isConnected)button.disabled=false;}}
  }
  async function nativeMutation(form,data,action){if(form.dataset.target!==nativeKey())throw Error('The conversation changed. Reopen the message action.');if(!nativeAllowed())throw Error('Review standard messaging before changing messages.');const current=guard(),key=nativeKey(),ticket=state.dialogGeneration;const result=await request((state.nativeId?'/api/messages/messages/':'/api/live/messages/')+encodeURIComponent(form.dataset.message)+'/'+action,{...(action==='edit'?{text:String(data.text||''),...(!state.nativeId&&data.clearMentions==='on'?{mentionIds:[]}:{})}:{}),acknowledgeStandard:true});if(!current()||nativeKey()!==key)return;if(result.message?.id!==form.dataset.message)throw Error('The server did not acknowledge this message change. Keep the editor and retry.');mergeNative([result.message]);if(ticket===state.dialogGeneration)closeDialog();paintNative();}
  async function nativeParticipants(){
    if(!state.nativeId)return members();const current=guard(),id=state.nativeId,ticket=showDialog('Conversation members','Standard conversation membership controls access to retained server history. New members can read earlier group history.',`<div id="home-native-members" class="vh-result-list" role="status">Loading members…</div>${formError}`);
    try{const result=await request('/api/messages/conversations/'+encodeURIComponent(id));if(!current()||id!==state.nativeId||ticket!==state.dialogGeneration)return;const conversation=result.conversation;state.nativeMeta=conversation;const capabilities=conversation.capabilities||{},group=conversation.kind==='group',members=conversation.participants||[],node=$('home-native-members');if(!node)return;
      node.innerHTML=members.map(person=>`<article class="vh-list-row"><button class="vh-avatar" data-home="native-profile" data-account="${esc(person.id)}" aria-label="View ${esc(person.displayName||person.username)}'s profile">${avatarHTML(person,person.displayName||person.username)}</button><div><b data-name-style="${identityNameStyle(person.nameStyle)}">${esc(person.displayName||person.username||'Deleted account')}</b><small>${person.username?'@'+esc(person.username):'Deleted account'}${person.role==='owner'?' · Group owner':''}${person.id===state.account?.id?' · you':''}</small></div>${group&&person.id!==state.account?.id&&person.role!=='owner'&&capabilities.canRemoveMembers?`<button class="vh-danger" data-home="native-remove-member" data-account="${esc(person.id)}" data-name="${esc(person.displayName||person.username)}">Remove</button>`:''}${group&&person.id!==state.account?.id&&capabilities.canTransferOwnership?`<button class="vh-secondary" data-home="native-transfer-owner" data-account="${esc(person.id)}" data-name="${esc(person.displayName||person.username)}">Make owner</button>`:''}</article>`).join('');
      if(group&&capabilities.canManage)node.insertAdjacentHTML('beforeend',`<form class="vh-form vh-group-form" data-home-form="native-group-settings" data-conversation="${esc(id)}"><label class="vh-field">Group name<input name="name" value="${esc(conversation.name)}" maxlength="64" required></label><button class="vh-secondary" type="submit">Save group name</button>${formError}</form>`);
      if(group&&capabilities.canAddMembers)node.insertAdjacentHTML('beforeend',`<form class="vh-form vh-group-form" data-home-form="native-group-add" data-conversation="${esc(id)}">${friendPicker()}<label class="vh-check"><input type="checkbox" name="acknowledgeHistory" required>I understand new members can read this group's earlier history.</label><button class="vh-secondary" type="submit">Add friends</button>${formError}</form>`);
      if(group&&capabilities.canAddMembers)bindFriendPicker(node,members);
      if(group)node.insertAdjacentHTML('beforeend',capabilities.canLeave?'<button class="vh-danger" data-home="native-leave-group">Leave this group</button>':'<p class="vh-note">Transfer group ownership to another member before leaving.</p>');
    }catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}
  }
  function nativeGroupConfirm(action,button){const conversation=state.nativeMeta;if(!state.nativeId||conversation?.kind!=='group')return;const target=button?.dataset?.account,name=button?.dataset?.name||'this member',copy=action==='leave'?'You will lose app access to this group and its retained history. Members keep messages already sent.':action==='remove'?'This removes their current group access. It cannot erase copies they already received.':'The selected member becomes the group owner. This grants no platform administration.';showDialog(action==='leave'?'Leave this group?':action==='remove'?'Remove '+name+'?':'Transfer group ownership to '+name+'?',copy,`<form data-home-form="native-group-${action}" data-conversation="${esc(state.nativeId)}" data-account="${esc(target||'')}">${formError}<button class="vh-danger" type="submit">${action==='leave'?'Leave group':action==='remove'?'Remove member':'Transfer ownership'}</button><button class="vh-secondary" type="button" data-home="native-participants">Cancel</button></form>`);}
  async function nativeGroupMutation(form,data,action){
    const id=form.dataset.conversation;if(id!==state.nativeId||state.nativeMeta?.kind!=='group')throw Error('Reopen the current group controls before continuing.');const capabilities=state.nativeMeta.capabilities||{},current=guard(),ticket=state.dialogGeneration;let path='/api/messages/conversations/'+encodeURIComponent(id),body={};
    if(action==='settings'){if(!capabilities.canManage)throw Error('Only the group manager can change its settings.');path+='/settings';body={name:String(data.name||'').trim()};}
    if(action==='add'){if(!capabilities.canAddMembers)throw Error('You cannot add group members.');if(data.acknowledgeHistory!=='on')throw Error('Review the earlier-history policy before adding a member.');const usernames=[...new Set(String(data.usernames||'').split(/[\s,]+/).map(value=>value.replace(/^@/,'').toLowerCase()).filter(Boolean))];if(!usernames.length||usernames.some(value=>!/^[a-z][a-z0-9_]{2,23}$/.test(value)))throw Error('Use exact accepted-friend usernames.');path+='/members';body={usernames,acknowledgeStandard:true,acknowledgeHistory:true};}
    if(action==='remove'){if(!capabilities.canRemoveMembers)throw Error('You cannot remove group members.');path+='/members/'+encodeURIComponent(form.dataset.account)+'/remove';}
    if(action==='transfer'){if(!capabilities.canTransferOwnership)throw Error('Only the group owner can transfer its management.');path+='/transfer';body={accountId:form.dataset.account};}
    if(action==='leave'){if(!capabilities.canLeave)throw Error('Transfer group ownership before leaving.');path+='/leave';}
    await request(path,body);if(!current()||id!==state.nativeId||ticket!==state.dialogGeneration)return;
    if(action==='leave'){closeDialog();view('chats');await refreshNativeConversations(true,0,{reset:true});announce('You left the group. Earlier copies held by its members remain.');return;}
    await nativeParticipants();await refreshNativeConversations(false,0,{reset:true});
  }
  function syncNativeRealtime(){
    const accountId=state.account?.id,scope=state.phase==='ready'&&accountId?accountId+':'+(nativeKey()||'account'):'';if(!window.VoidRealtime||scope===nativeRealtimeScope)return;nativeRealtimeScope='';nativeRealtime?.stop();nativeRealtime=null;nativeRealtimeScope=scope;if(!scope)return;
    const current=()=>state.account?.id===accountId&&nativeRealtimeScope===scope;
    nativeRealtime=window.VoidRealtime.create({conversationId:state.nativeId||null,channelId:state.nativeId?null:state.channelId||null,onStatus:status=>{if(current()&&state.nativeConnection!==status.copy){state.nativeConnection=status.copy;const label=$('home-native-connection');if(label)label.textContent=status.copy;}},onRevision:async revision=>{if(!current()||state.credentialsBusy)return;state.nativeRetryAt=0;if(nativeKey())await refreshNativeMessages(true);if(!current())return;await receiveAccountActivity({detail:{accountId,revision:'live:'+revision.accountRevision}});},onDenied:async()=>{if(!current())return;await checkSession();if(current()&&nativeKey()){state.nativeRetryAt=0;await refreshNativeMessages(true);}},poll:()=>current()&&!state.credentialsBusy&&nativeKey()?refreshNativeMessages(true):Promise.resolve()});
  }
  async function receiveAccountActivity(event){const detail=event?.detail||{};if(!state.account||detail.accountId!==state.account.id||state.phase!=='ready')return;const revision=String(detail.revision||[detail.nativeUnread,detail.communityUnread,detail.friendRequests,detail.giftRequests].join(':'));if(!revision||revision===state.nativeListActivityRevision)return;state.nativeListActivityRevision=revision;state.nativeListHasNewActivity=true;if(state.view==='chats'&&state.nativeListPageIndex===0)await refreshNativeConversations(false,0,{reset:true});refreshChrome();}
  async function nativeTick(){
    if(!state.account||state.phase!=='ready'||document.hidden||state.credentialsBusy||nativeTickTask)return;
    const task={},current=guard();nativeTickTask=task;
    try{
      syncNativeRealtime();const live=nativeRealtime?.state().phase==='live';
      if(nativeKey()&&(!live||nativeRefreshPending||state.nativeRetryAt||Date.now()-nativeLastCheck>=60000))await refreshNativeMessages();if(!current())return;
      if(nativeKey()&&nativeAllowed())drainNativeQueue().catch(()=>{});
      if(state.view==='chats'){
        const now=Date.now(),fresh=state.nativeListPageIndex===0&&(state.nativeListHasNewActivity||now-state.nativeListRefreshedAt>=60000);
        const interval=live&&!state.nativeListError?60000:5000,due=fresh||!state.nativeListLoaded||now-state.nativeListCheckedAt>=interval;
        if(due){await refreshNativeConversations(false,fresh?0:state.nativeListPage.offset,{reset:fresh});if(!current())return;if(nativeKey()&&renderedContext?.nativeCanSend!==!!state.nativePermissions?.canSend)render();else refreshChrome();}
      }
    }finally{if(nativeTickTask===task)nativeTickTask=null;}
  }
  function currentUnsentText(){
    const key=nativeKey(),draft=state.nativeDrafts.get(key);
    if(!state.account||!draft?.text.trim()||draft.enqueueBusy||draft.text.trim()===draft.pending?.text)return null;
    return {accountId:state.account.id,key,text:draft.text};
  }
  function purgeStoredStandard(account){
    if(!account)return;
    try{for(let i=sessionStorage.length-1;i>=0;i--){
      const key=sessionStorage.key(i);
      if(key?.startsWith('voidline.standard.draft.v1.'+account+'.')||key?.startsWith('voidline.standard.ack.v1.'+account+'.'))sessionStorage.removeItem(key);
    }}catch(_){}
    window.VoidNativeOutbox?.clearAccount(account).catch(()=>{});
  }
  function resolveSuspendedSession(data){
    const previous=suspendedSession;
    suspendedSession=null;
    if(previous&&(data?.account?.id!==previous.accountId||data?.session?.id!==previous.sessionId))purgeStoredStandard(previous.accountId);
  }
  function restoreExpiredDraft(){
    const saved=expiredDraft;
    expiredDraft=null;
    if(saved&&saved.accountId===state.account?.id){
      const draft=nativeDraft(saved.key);
      if(!draft.text){draft.text=saved.text;persistNativeDraft(saved.key);}
    }
  }
  function clearNativeState(suspend){
    nativeAuthorRestrictions.clear();
    if(!suspend)purgeStoredStandard(state.account?.id);
    nativeRealtimeScope='';nativeRealtime?.stop();nativeRealtime=null;nativeQueues.clear();nativeQueueLoads.clear();nativeMarkupCache.clear();nativeMarkupScope='';nativeTickTask=null;nativeSidebarRefresh=null;nativePollSerial++;nativeListSerial++;clearTimeout(nativeCatchupTimer);state.nativeViewed.clear();state.nativeCatchingUp=false;state.nativeRetryAt=0;state.nativePollFailures=0;state.nativeListCursors=[null];state.nativeListPageIndex=0;state.nativeListFilter='all';state.nativeListTotal=0;state.nativeListRefreshedAt=0;state.nativeListCheckedAt=0;state.nativeListActivityRevision='';state.nativeListHasNewActivity=false;state.nativeConversations=[];state.nativeId=null;state.nativeMeta=null;state.nativeMessages=[];state.nativeDrafts.clear();state.nativeAcknowledged.clear();state.nativeListLoaded=false;state.nativeListError='';state.nativeListPage={limit:50,offset:0,hasMore:false};state.nativeMode=null;state.nativePermissions={canSend:false};state.nativeError='';state.nativeLoading=false;state.nativePollBusy=false;
  }
  function createDialog(){
    showDialog('Create a community','Only you will be a member. Invite people when you are ready.',`<form data-home-form="create" class="vh-form">
      <label class="vh-field">Community name<input name="name" maxlength="64" required autofocus></label>
      <div class="vh-community-summary">${icon('servers')}<span>Invitation only · Starts with <b>#general</b></span></div>
      <details class="vh-community-options"><summary>Description and icon <span>Optional</span></summary>
        <label class="vh-field">Description<textarea name="description" maxlength="240" rows="2"></textarea></label>
        <label class="vh-field">Icon text <span>Up to 8 characters. Leave blank to use initials.</span><input name="icon" maxlength="8"></label>
      </details>${formError}<button class="vh-primary" type="submit">Create community</button></form>`);
  }
  function joinDialog(token=''){showDialog('Join a community','Paste an invitation to see which community it opens.',`<form data-home-form="preview-invite" data-invite-preview class="vh-form"><label class="vh-field">Invitation link or code<input name="token" value="${esc(token)}" required autocomplete="off" spellcheck="false" autofocus></label>${formError}<button class="vh-primary" type="submit">Review invitation</button></form>`);}
  function inviteToken(value){const input=String(value||'').trim();if(/^[a-f0-9]{64}$/.test(input))return input;try{const url=new URL(input);return /^#join=([a-f0-9]{64})$/.exec(url.hash)?.[1]||/^\/invite\/([a-f0-9]{64})\/?$/.exec(url.pathname)?.[1]||'';}catch(_){return '';}}
  function friendDialog(){return newNativeConversation();}
  async function previewInvite(token){
    const current=guard(),ticket=state.dialogGeneration;
    const data=await request('/api/live/invites/'+encodeURIComponent(token));
    if(!current()||ticket!==state.dialogGeneration)return;
    const invite=data.invite;
    const status=invite.alreadyMember?'You are already a member.':invite.expiresAt?'Invitation expires '+time(invite.expiresAt)+'.':'Invitation active.';
    showDialog(invite.name||invite.communityName||'Community invitation',invite.description||'Invitation-only community.',`<div class="vh-invite-preview" data-invite-preview>
      <p>${esc(status)}</p><p>Members can see your public identity. Standard channel messages are readable by the server.</p>
      <form data-home-form="join" data-token="${esc(token)}">${formError}<button class="vh-primary" type="submit" ${invite.state&&invite.state!=='active'&&!invite.alreadyMember?'disabled':''}>${invite.alreadyMember?'Open community':'Join this community'}</button> <button class="vh-secondary" type="button" data-home="join">Use another invite</button></form>
    </div>`);
  }
  async function previewInviteLink(token){
    const current=guard(),ticket=showDialog('Community invitation','','<p data-invite-preview role="status">Checking invitation…</p>');
    try{await previewInvite(token);}catch(error){
      if(!current()||ticket!==state.dialogGeneration)return;
      showDialog('Invitation unavailable',error.message||'This invitation could not be loaded.',`<div data-invite-preview><button class="vh-secondary" data-home="join">Enter an invitation</button></div>`);
    }
  }
  async function refreshCommunities(){const current=guard();const data=await request('/api/live/communities');if(!current())return false;state.communities=Array.isArray(data.communities)?data.communities:[];return true;}
  // Two-letter rail mark from a server name: "Test Lounge" -> "TL", "Voidline" -> "VO".
  function serverInitials(name){const words=String(name||'').trim().split(/\s+/).filter(Boolean);const letters=words.length>1?words.slice(0,2).map(word=>Array.from(word)[0]).join(''):Array.from(words[0]||'').slice(0,2).join('');return letters.toUpperCase()||'#';}
  function wideLayout(){return Number(window.innerWidth)>860;}
  // auto: on wide layouts a deliberate open lands in the first channel instead
  // of an empty "Choose a channel" page; narrow layouts keep the channel list.
  async function openCommunity(id,preferred=null,auto=false){if(!state.communities.some(c=>c.id===id))return;captureNativeDraft();state.nativeId=null;state.nativeMode=null;state.nativePermissions={canSend:false};state.generation++;const current=guard();setDestinationView('servers');state.secureRoomId=null;state.secureMessages=[];state.communityId=id;state.channelId=null;state.messages=[];state.members=[];state.channels=[];state.error='';render();try{const data=await request(`/api/live/communities/${encodeURIComponent(id)}/channels`);if(!current())return;state.channels=data.channels||[];render();remember();const next=preferred&&state.channels.some(c=>c.id===preferred)?preferred:auto&&wideLayout()?state.channels[0]?.id:null;if(next)await openChannel(next);}catch(error){if(current()){state.error=error.message;announce(error.message);}}}
  async function openChannel(id){
    if(!state.channels.some(c=>c.id===id))return;captureNativeDraft();const old=$('home-native-feed');if(old&&state.channelId)state.readPositions.set(state.channelId,old.scrollTop);beginNativeLoad(false);state.generation++;const current=guard();state.nativeId=null;state.channelId=id;setDestinationView('servers');state.messages=[];state.error='';state.nativeError='';state.nativeMode=null;state.nativePermissions={canSend:false};state.older=false;render();remember();pushRoute('#servers/'+encodeURIComponent(state.communityId)+'/channels/'+encodeURIComponent(id));
    try{const authorRead=beginNativeAuthorRead(),data=await request(`/api/live/channels/${encodeURIComponent(id)}/messages?limit=50`);if(!current())return;mergeNative(data.messages||[],{authorRead});state.older=!!data.page?.hasMore;state.nativeMode=data.securityMode==='standard'?'standard':null;state.nativePermissions=data.permissions||{canSend:false};state.nativeCursor=nativePageCursor(data);state.nativeChangeCursor=Number(data.changeCursor)||0;state.nativeConnection='Last checked '+new Date().toLocaleTimeString()+' · live updates connecting';}
    catch(error){if(current())state.nativeError=error.message;}
    finally{if(current()){state.loading=false;render();scheduleNativeCatchup();try{await restoreNativeQueue();if(nativeAllowed())drainNativeQueue().catch(error=>announce(error.message));}catch(_){}if(!current())return;
      const feed=$('home-native-feed');if(feed){
        const timeline=window.VoidNativeTimeline?.get(feed);
        if(timeline){if(!timeline.resumeReading?.(state.readPositions.get(nativeKey())))timeline.latest();}
        else feed.scrollTop=state.readPositions.get(id)??feed.scrollHeight;}}}
  }
  async function olderMessages(){return nativeOlderMessages();}
  function openPage(name){const module=pageExtension(name);if(!state.account||!module)return false;clearConversationSelection();view(name);Promise.resolve(module.onPage?.()).catch(error=>announce(error.message||'This page could not load.'));return true;}
  function refreshPage(name){if(state.phase!=='ready'||state.view!==name||!pageExtension(name))return false;const host=$('home-main');if(!host)return false;const x=host.scrollLeft||0,y=host.scrollTop||0,focused=document.activeElement,id=focused?.id;host.innerHTML=extensionPageHTML();host.scrollLeft=x;host.scrollTop=y;if(id)document.getElementById(id)?.focus?.({preventScroll:true});return true;}
  function view(name){captureNativeDraft();captureSecureDraft();state.nativeId=null;state.nativeMode=null;state.generation++;setDestinationView(name);state.secureRoomId=null;state.secureMessages=[];state.channelId=null;state.communityId=null;state.channels=[];state.messages=[];state.members=[];state.error='';closeDialog(false);render();remember();pushRoute('#'+name);$('home-main')?.focus();}
  async function security(){const current=guard();const ticket=showDialog('Devices & security.','Account sessions and encryption devices have different purposes.',`<div id="home-security" role="status">Loading your sessions…</div>${passwordMethods().includes('password')||state.authentication?.methods?.length?'<button class="vh-secondary" data-home="email-settings">'+(state.authentication?.needsVerifiedEmail?'Add a private email':'Manage sign-in email')+'</button>':''}${formError}`);try{const data=await request('/api/auth/devices');let passkeys={passkeys:[]};try{passkeys=await request('/api/security/passkeys');}catch(error){passkeys.error=error.message;}if(!current()||ticket!==state.dialogGeneration)return;const target=$('home-security');if(!target)return;target.innerHTML=`<button class="vh-secondary" data-home="encryption-status">Review encryption status</button><div class="vh-note"><b>${secureReady()?'Encrypted messaging connected':'Encrypted messaging not connected'}</b><p>${secureReady()?'Messaging identity: '+esc(state.secureStatus.userId)+' / '+esc(state.secureStatus.deviceId):'No encrypted messaging device is connected in this tab.'}</p><p>Voidline login sessions are separate from messaging devices. Revoking a session locks this app; it does not revoke a Matrix token used by another client.</p></div><div class="vh-dialog-actions">${secureReady()?'<button class="vh-secondary" data-home="secure-verify">Verify devices</button><button class="vh-secondary" data-home="secure-fingerprint">This device fingerprint</button><button class="vh-secondary" data-home="secure-recovery">Set up recovery</button><button class="vh-secondary" data-home="secure-restore">Restore backup</button><button class="vh-danger" data-home="secure-disconnect-confirm">Disconnect messaging</button>':'<button class="vh-primary" data-home="secure-connect">Connect encrypted messaging</button>'}</div><h3>Passkeys</h3><p>Use a device passkey for sensitive account and owner actions. Your password and message recovery remain separate.</p><div class="vh-dialog-actions"><button class="vh-secondary" data-home="passkey-enroll">Add passkey</button><button class="vh-secondary" data-home="passkey-verify">Verify with passkey</button></div><ul class="vh-passkey-list">${(passkeys.passkeys||[]).map(key=>`<li><b>${esc(key.name||'Passkey')}</b><span>Added ${esc(time(key.createdAt))}</span><button class="vh-danger" data-home="passkey-remove" data-key="${esc(key.id)}">Remove</button></li>`).join('')||(passkeys.error?'<li>'+esc(passkeys.error)+'</li>':'<li>No passkeys registered.</li>')}</ul><h3>Active sessions</h3><div class="vh-result-list">${(data.devices||[]).map(d=>`<article class="vh-list-row"><div><b>${esc(d.deviceName||'Browser session')}${d.current?' · this session':''}</b><p>Last active ${esc(time(d.lastActiveAt))}</p><small>Signed in ${esc(time(d.createdAt))}</small></div><button class="vh-danger" data-home-revoke="${esc(d.id)}">${d.current?'Sign out':'Revoke session'}</button></article>`).join('')}</div><button class="vh-secondary" data-home="reauthenticate">Confirm ${passwordMethods().includes('password')?'password':'Google identity'}</button><button class="vh-secondary" data-home="change-password">${passwordMethods().includes('password')?'Change password':'Add password'}</button>`;}catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}}
  function profileDialog(){const p=state.account;showDialog('Edit profile','Only the information you choose is visible to other server members.',`<form class="vh-form" data-home-form="profile"><label class="vh-field">Username<input value="${esc(p.username)}" readonly></label><label class="vh-field">Display name<span>Shown on messages. Other people can use the same name.</span><input name="displayName" value="${esc(p.displayName)}" minlength="2" maxlength="32" required></label><label class="vh-field">Bio<textarea name="bio" rows="3" maxlength="240">${esc(p.bio||'')}</textarea></label><label class="vh-field">Status<input name="status" value="${esc(p.status||'')}" maxlength="80"></label><div class="vh-form-grid"><label class="vh-field">Theme<select name="theme">${['obsidian','lilac','ice'].map(v=>`<option ${p.theme===v?'selected':''}>${v}</option>`).join('')}</select></label><label class="vh-field">Avatar mark<select name="avatar">${['moon','orbit','spark','leaf','ghost'].map(v=>`<option ${p.avatar===v?'selected':''}>${v}</option>`).join('')}</select></label></div>${formError}<p class="vh-note">No artifacts are granted for choosing a profile. Cosmetics do not confer staff roles.</p><button class="vh-primary" type="submit">Save profile</button></form>`);}
  function normalizeAppearance(value) {
    if (window.VoidTheme?.normalize) return window.VoidTheme.normalize(value);
    // The lightweight startup fallback keeps accessibility settings when the theme module is unavailable.
    const p = value || {};
    return {font:['15','17','19'].includes(p.font) ? p.font : '15', highContrast:p.highContrast === true,
      reducedMotion:p.reducedMotion === true, simpleProfiles:p.simpleProfiles === true,
      palette:'graphite', background:'#0e1013', accent:'#cbef84', density:'comfortable'};
  }
  function preferences() {
    let stored;
    try { stored=JSON.parse(localStorage.getItem('voidline.preferences.v1.'+state.account.id)); } catch (_) {}
    return normalizeAppearance(stored);
  }
  const openedAppearance = new WeakMap();
  function appearanceValues(data) {
    return normalizeAppearance({...data, highContrast:data.highContrast==='on',
      reducedMotion:data.reducedMotion==='on', simpleProfiles:data.simpleProfiles==='on'});
  }
  function colorField(name, label, value) {
    return `<div class="vh-color-pair"><input type="color" data-vh-picker="${name}" value="${esc(value)}" aria-label="Pick ${label.toLowerCase()}">
      <input name="${name}" id="vh-color-${name}" aria-label="${label} hex code" type="text" value="${esc(value)}"
        spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="7" required pattern="#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})"
        title="Use a color such as #8cabf7 or #abc"></div>`;
  }
  function appearance() {
    const p=preferences(), theme=window.VoidTheme;
    const palettes={graphite:'Graphite',midnight:'Midnight',forest:'Forest',light:'Light',custom:'Custom'};
    const accents=[['Lime','#cbef84'],['Ice','#8cabf7'],['Lilac','#c9b5f7'],['Jade','#81cfb4'],['Amber','#edb974']];
    const selectOptions=(items,value)=>Object.entries(items).map(([key,label])=>`<option value="${key}" ${value===key?'selected':''}>${label}</option>`).join('');
    showDialog('Appearance & accessibility','Choose how VOIDLINE looks on this device. These settings are private to your account.',`
      <form class="vh-form vh-appearance" data-home-form="appearance" data-owner-id="${esc(state.account.id)}">
        <div class="vh-appearance-layout"><div class="vh-appearance-settings">
          <fieldset class="vh-appearance-section"><legend>Background</legend>
            <div class="vh-theme-presets">${Object.entries(palettes).map(([key,label])=>`<label class="vh-theme-preset">
              <input type="radio" name="palette" value="${key}" ${p.palette===key?'checked':''}>
              <span class="vh-theme-chip" data-palette="${key}" aria-hidden="true"></span><span>${label}</span></label>`).join('')}</div>
            <div class="vh-custom-background" data-vh-custom ${p.palette==='custom'?'':'hidden'}>
              <label for="vh-color-background">Custom background</label>${colorField('background','Background',p.background)}</div>
          </fieldset>
          <fieldset class="vh-appearance-section"><legend>Accent color</legend>
            <div class="vh-accent-controls"><div class="vh-accent-presets" role="group" aria-label="Accent presets">${accents.map(([label,color])=>`<button type="button"
              data-vh-accent="${color}" aria-label="${label} accent" title="${label}" aria-pressed="${p.accent===color}"><span aria-hidden="true"></span></button>`).join('')}</div>
              ${colorField('accent','Accent',p.accent)}</div>
            <small>VOIDLINE adjusts colors for readable text and controls.</small>
          </fieldset>
          <div class="vh-reading-grid">
            <label class="vh-field">Text size<select name="font">${selectOptions({'15':'Standard','17':'Large','19':'Extra large'},p.font)}</select></label>
            <label class="vh-field">Message spacing<select name="density">${selectOptions({comfortable:'Comfortable',compact:'Compact'},p.density)}</select></label>
          </div>
          <fieldset class="vh-appearance-section vh-access-options"><legend>Accessibility</legend>
            <label class="vh-check"><input type="checkbox" name="highContrast" ${p.highContrast?'checked':''}>High contrast</label>
            <label class="vh-check"><input type="checkbox" name="reducedMotion" ${p.reducedMotion?'checked':''}>Reduce motion</label>
            <label class="vh-check"><input type="checkbox" name="simpleProfiles" ${p.simpleProfiles?'checked':''}>Simplify profile styles and decorations</label>
          </fieldset>
        </div><section class="vh-appearance-sample" aria-label="Conversation preview">
          <h3>Live preview</h3>
          <div class="vh-appearance-scene" data-vh-sample>
            <div class="vh-sample-header">${icon('chats')}<strong>Messages</strong></div>
            <div class="vh-sample-feed"><div class="vh-sample-message"><strong>${esc(state.account.displayName || state.account.username || 'You')}</strong><p>This is how your messages will look.</p></div>
              <div class="vh-sample-message"><span class="vh-sample-tag">You</span><p>A second line shows your spacing.</p></div></div>
          </div>
        </section></div>
        ${formError}<div class="vh-appearance-actions"><button type="button" class="vh-link" data-vh-defaults>Restore defaults</button>
          <button type="button" class="vh-secondary" data-home="close-dialog">Cancel</button><button type="submit" class="vh-primary">Apply appearance</button></div>
      </form>`);
    const form=dialog.querySelector('[data-home-form="appearance"]');
    if (!form) return;
    openedAppearance.set(form,p);
    const byName=name=>form.elements.namedItem(name);
    const picker=name=>form.querySelector('[data-vh-picker="'+name+'"]');
    const preview=()=>{
      const custom=byName('palette').value==='custom';
      form.querySelector('[data-vh-custom]').hidden=!custom;
      // Keep the last custom color when a preset is selected, and ignore a half-typed hidden value.
      byName('background').disabled=!custom;
      const values=Object.fromEntries(new FormData(form));
      if (!custom) values.background=byName('background').value;
      if (!byName('accent').validity.valid || (custom && !byName('background').validity.valid)) return;
      const draft=appearanceValues(values);
      picker('background').value=draft.background; picker('accent').value=draft.accent;
      form.querySelectorAll('[data-vh-accent]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.vhAccent===draft.accent)));
      theme?.preview?.(form.querySelector('[data-vh-sample]'),draft);
    };
    const update=event=>{
      if (event.target.dataset.vhPicker) byName(event.target.dataset.vhPicker).value=event.target.value;
      preview();
    };
    form.addEventListener('input',update);
    form.addEventListener('change',update);
    form.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if (button?.dataset.vhAccent) {
        byName('accent').value=button.dataset.vhAccent;
        preview();
      } else if (button?.hasAttribute('data-vh-defaults')) {
        for (const [key,value] of Object.entries(normalizeAppearance({}))) {
          const field=byName(key);
          if (!field) continue;
          if (typeof value==='boolean') field.checked=value; else field.value=value;
        }
        preview();
      }
    });
    preview();
  }
  function sidebarWidth(){try{return Math.max(260,Math.min(320,Number(localStorage.getItem('voidline.list-width.v1.'+state.account?.id))||288));}catch(_){return 288;}}
  function applySidebarWidth(value=sidebarWidth()){const width=Math.round(Math.max(260,Math.min(320,value)));document.documentElement.style?.setProperty('--vh-list-width',width+'px');document.querySelector?.('.vh-sidebar-resize')?.setAttribute('aria-valuenow',String(width));return width;}
  function saveSidebarWidth(value){const width=applySidebarWidth(value);try{localStorage.setItem('voidline.list-width.v1.'+state.account.id,String(width));}catch(_){}return width;}
  function applyPreferences(){const p=preferences();if(window.VoidTheme?.apply)window.VoidTheme.apply(p);else{for(const node of[document.documentElement,document.body]){node.dataset.vhFont=p.font;node.dataset.vhSimpleProfiles=String(p.simpleProfiles);node.classList?.toggle('vh-high-contrast',p.highContrast);node.classList?.toggle('vh-reduced-motion',p.reducedMotion);}}applySidebarWidth();}
  function dataDialog(){showDialog('Your data','Previous device-local archives are never uploaded into your account automatically.',`<div class="vh-note"><b>Previous local archive</b><p>Export the untouched records from this browser for review. Existing fixtures and genuine contributions remain in the original archive; this action does not turn samples into account conversations.</p><button class="vh-secondary" data-home="review-local">Review previous archive</button><button class="vh-secondary" data-home="export-local">Export previous local archive</button></div><p>Shared account data and previous unencrypted server history are preserved. Full account export is not available in this release. You can delete your account after transferring any servers you own.</p><a class="vh-secondary" href="downloads/voidline-source.zip" download>Download source</a><button class="vh-danger" data-home="delete-account">Delete account</button>`);}
  function exportLocal(){try{const keys=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key==='voidline.local.v1'||key==='voidline.archive.v3.base'||key?.startsWith('voidline.archive.v3.op.'))keys.push(key);}if(!keys.length)return announce('No previous local archive was found in this browser.');const records=Object.fromEntries(keys.map(key=>[key,localStorage.getItem(key)]));const data=JSON.stringify({format:'voidline-untouched-browser-records',version:1,records},null,2);const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='voidline-previous-local-archive.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);announce('Previous local records exported. Nothing was imported or uploaded.');}catch(_){announce('This browser could not read its previous archive. No records were changed.');}}
  async function saved(){const current=guard();const ticket=showDialog('Saved Messages.','A personal utility outside your conversation list.',`<div id="home-saved" role="status">Loading Saved…</div>${formError}`);try{const data=await request('/api/live/saved?limit=30&offset=0');if(!current()||ticket!==state.dialogGeneration)return;const n=$('home-saved');if(n)n.innerHTML=data.total?`<p class="vh-note">These ${Number(data.total)} saved records predate encrypted messaging.</p>`+(data.messages||[]).map(m=>`<article class="vh-list-row"><div><b>${esc(m.author_name||'Unavailable original')}</b><p>${m.unavailable?'The original is unavailable.':esc(m.text||'Deleted message')}</p></div></article>`).join(''):'<div class="vh-history-empty"><h3>Nothing saved yet.</h3><p>Your account starts with an empty personal space.</p></div>';}catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}}
  const staffRole=role=>['owner','moderator'].includes(role);
  const canManageMember=m=>m.id!==state.account?.id&&m.role!=='owner'&&
    (community()?.role==='owner'||community()?.role==='moderator'&&m.role==='member');
  function serverPath(section){return '/api/live/communities/'+encodeURIComponent(state.communityId)+'/'+section;}
  async function members(query='',offset=0){
    if(!state.communityId)return;
    const current=guard(),role=community()?.role;
    const ticket=showDialog('Server members','Owners manage roles, invitations and channels. Moderators can manage messages and time out or remove members.',`
      <form class="vh-form" data-home-form="find-members">
        <label class="vh-field">Name or @username<input type="search" name="query" maxlength="64" value="${esc(query)}"></label>
        <div class="vh-dialog-actions"><button class="vh-secondary" type="submit">Search members</button>
        ${staffRole(role)?'<button type="button" class="vh-secondary" data-home="server-audit">Audit history</button>':''}
        ${role==='owner'?'<button type="button" class="vh-secondary" data-home="server-invites">Invitations</button>':''}</div>
      </form><div id="home-members" role="status">Loading members…</div>${formError}`);
    try{
      const data=await request(serverPath('members')+(query||offset?'?limit=50&offset='+offset+'&query='+encodeURIComponent(query):''));
      if(!current()||ticket!==state.dialogGeneration)return;
      state.members=data.members||[];state.membersTotal=Number(data.total??state.members.length);
      const n=$('home-members');if(!n)return;
      n.innerHTML=(state.members.length?`<p>${offset+1}–${offset+state.members.length} of ${state.membersTotal} members</p>`:'<p>No matching members. Try a different name.</p>')+
        state.members.map(m=>`<article class="vh-list-row"><button class="vh-avatar" data-home="native-profile" data-account="${esc(m.id)}" aria-label="View ${esc(m.display_name||m.username||'member')}'s profile">${avatarHTML(m,m.display_name||m.username)}</button>
          <div><b data-name-style="${identityNameStyle(m.nameStyle)}">${esc(m.display_name||m.username||'Deleted account')}</b>
          <p>${m.username?'@'+esc(m.username)+' · ':''}${esc(m.role)}</p>
          ${m.timeout_until?`<p>Timed out until ${esc(time(m.timeout_until))}</p>`:''}</div>
          ${canManageMember(m)?`<button class="vh-secondary" data-home="manage-member" data-account="${esc(m.id)}">Manage</button>`:''}</article>`).join('')+
        serverPages('member-page',offset,state.membersTotal,query);
    }catch(error){if(current()&&ticket===state.dialogGeneration){const n=$('home-members');if(n)n.textContent='Use Search members to retry.';errorNode(error);}}
  }
  function serverPages(action,offset,total,query=''){
    const link=(page,label)=>`<button class="vh-secondary" data-home="${action}" data-query="${esc(query)}" data-offset="${page}">${label}</button>`;
    return `<div class="vh-dialog-actions">${offset?link(Math.max(0,offset-50),'Previous'):''}${total>offset+50?link(offset+50,'Next'):''}</div>`;
  }
  function manageMember(id){
    const m=state.members.find(person=>person.id===id);
    if(!m||!canManageMember(m))return members();
    const owner=community().role==='owner',next=m.role==='member'?'moderator':'member';
    const form=(action,label,description,fields='',danger=false)=>`<form class="vh-form vh-group-form" data-home-form="manage-member" data-id="${esc(state.communityId)}" data-account="${esc(id)}" data-change="${action}">
      <p>${description}</p>${fields}
      ${danger?`<label class="vh-check"><input type="checkbox" required>I confirm this change for @${esc(m.username)}.</label>`:''}
      ${formError}<button type="submit" class="${danger?'vh-danger':'vh-secondary'}">${label}</button></form>`;
    showDialog(m.display_name||m.username,'@'+m.username+' · '+m.role+' · '+community().name,
      '<button class="vh-text-button" data-home="members">Back to members</button>'+
      (owner?form(next,'Make '+next,next==='moderator'?'Allow announcement posts, message moderation, timeouts and member removal.':'Remove moderation and announcement privileges.'):'')+
      (m.timeout_until?form('restore','End timeout','Restore normal posting before '+esc(time(m.timeout_until))+'.'):
        form('timeout','Apply timeout','Restrict posting in this server. Separate encrypted rooms are unaffected.',
          '<label class="vh-field">Duration<select name="minutes"><option value="10">10 minutes</option><option value="60">1 hour</option><option value="1440">1 day</option><option value="10080">7 days</option></select></label><label class="vh-field">Reason<input name="reason" required maxlength="240"></label>'))+
      form('remove','Remove member','Revoke server access. They can return with a valid invitation.','',true)+
      (owner?form('transfer','Transfer ownership','You will lose owner controls. Only the new owner can transfer ownership back.','',true):''));
  }
  async function serverRecords(type,offset=0,query=''){
    const current=guard(),audit=type==='audit';
    const ticket=showDialog(audit?'Audit history':'Invitations',community()?.name||'',`
      <div class="vh-dialog-actions"><button class="vh-secondary" data-home="members">Members</button>
      ${audit?'':'<button class="vh-primary" data-home="create-invite">Create invitation</button>'}</div>
      ${audit?`<form class="vh-form" data-home-form="audit-search"><label class="vh-field">Action, actor ID or target ID<input type="search" name="query" value="${esc(query)}" maxlength="80"></label><button type="submit" class="vh-secondary">Search history</button></form>`:''}
      <div id="home-records" role="status">Loading…</div>${formError}`);
    try{
      const result=await request(serverPath(type)+(audit?'?limit=50&offset='+offset+'&query='+encodeURIComponent(query):''));
      if(!current()||ticket!==state.dialogGeneration)return;
      const records=$('home-records');if(!records)return;
      const rows=audit?result.events:result.invites;
      records.innerHTML=rows.map(row=>`<article class="vh-list-row"><div>
        <b>${audit?esc(row.action.replace(/^community\\./,'').replaceAll('.',' ')):esc(row.state)+' · '+Number(row.uses)+' / '+Number(row.max_uses)+' uses'}</b>
        <p>${esc(time(row.created_at))}</p>
        ${audit?`<p>Actor · ${esc(row.actor_id)}<br>Target · ${esc(row.target_type)} ${esc(row.target_id)}</p>
          ${row.detail?.minutes?`<p>${Number(row.detail.minutes)} minutes</p>`:''}${row.detail?.role?`<p>Role · ${esc(row.detail.role)}</p>`:''}`:`<p>Expires ${esc(time(row.expires_at))}</p>`}</div>
        ${!audit&&row.state==='active'?`<form data-home-form="revoke-invite" data-id="${esc(state.communityId)}" data-invite="${esc(row.id)}">
          <label class="vh-check"><input type="checkbox" required>Disable this link</label><button type="submit" class="vh-danger">Revoke</button>${formError}</form>`:''}</article>`).join('')||'<p>No records yet.</p>';
      if(audit)records.insertAdjacentHTML('beforeend',serverPages('server-audit',offset,result.total,query));
    }catch(error){if(current()&&ticket===state.dialogGeneration){const n=$('home-records');if(n)n.textContent='Return to Members to retry.';errorNode(error);}}
  }
  function settings(){const c=community();if(!c)return;showDialog(c.name,c.role==='owner'?'You own this server.':'Your role: '+c.role,`${c.role==='owner'?`<form class="vh-form" data-home-form="community-settings" data-id="${esc(c.id)}"><label class="vh-field">Name<input name="name" value="${esc(c.name)}" required maxlength="64"></label><label class="vh-field">Description<textarea name="description" maxlength="240">${esc(c.description||'')}</textarea></label><label class="vh-field">Icon text<input name="icon" maxlength="8" value="${esc(c.icon||'WL')}"></label>${formError}<button class="vh-primary" type="submit">Save server</button></form><div class="vh-dialog-actions"><button class="vh-secondary" data-home="server-invites">Invitations</button><button class="vh-secondary" data-home="members">View members</button></div>`:`<p>${esc(c.description||'An invitation-only space.')}</p><button class="vh-secondary" data-home="members">View members</button><button class="vh-danger" data-home="leave">Leave server</button>`}`);}
  function addChannel(){if(community()?.role!=='owner')return;showDialog('Create channel','Channels inherit their server membership. Standard messages are readable by VOIDLINE. Only owners and moderators can post announcements.',`<form class="vh-form" data-home-form="channel" data-id="${esc(state.communityId)}"><label class="vh-field">Channel name<input name="name" pattern="[a-z0-9][a-z0-9-]*" maxlength="32" required autofocus></label><label class="vh-field">Posting permissions<select name="kind"><option value="text">Members can post</option><option value="announcement">Staff announcements</option></select></label>${formError}<button class="vh-primary" type="submit">Create channel</button></form>`);}
  function createInvite(){showDialog('Create invitation','Invitation links grant access to this server and its existing history. Share only with the people you choose.',`<form class="vh-form" data-home-form="invite" data-id="${esc(state.communityId)}"><label class="vh-field">Maximum uses<input name="maxUses" type="number" min="1" max="100" value="1" required></label><label class="vh-field">Expires after<select name="expiresInHours"><option value="1">1 hour</option><option value="24">1 day</option><option value="168" selected>7 days</option></select></label>${formError}<button class="vh-primary" type="submit">Create invitation</button></form>`);}
  function quickSearch(){showDialog('Search Voidline','Only servers and channels your account can access appear here.',`<label class="vh-field">Search<input id="home-search" type="search" autofocus autocomplete="off" placeholder="A server or channel"></label><div id="home-search-results" class="vh-result-list"></div>`);searchResults('');}
  function searchResults(query){const term=query.toLocaleLowerCase().trim(),n=$('home-search-results');if(!n)return;const communities=state.communities.filter(c=>c.name.toLocaleLowerCase().includes(term)),channels=state.channels.filter(c=>c.name.toLocaleLowerCase().includes(term));n.innerHTML=communities.map(c=>`<button class="vh-nav-item" data-home-community="${esc(c.id)}">${icon('servers')}<span>${esc(c.name)}</span></button>`).join('')+channels.map(c=>`<button class="vh-nav-item" data-home-channel="${esc(c.id)}"><span>#</span><span>${esc(c.name)} <small>${esc(community()?.name)}</small></span></button>`).join('')+(!communities.length&&!channels.length?'<p>No accessible locations match. Create a server or join with an invite to begin.</p>':'')+'<p class="vh-fineprint">Channel results cover your open server. Message search will run on your device when encrypted messaging is available.</p>';}
  function authView(view) {if(state.authBusy)return;clearLoginChallenge();if(view!=='register'&&signupLinkPresent())finishSignupLink();state.authView=view;state.error='';state.generation++;render();$('home-main')?.focus();}
  function togglePassword(button) {const input=$(button.dataset.input);if(!input)return;const visible=input.type==='password';input.type=visible?'text':'password';button.textContent=visible?'Hide':'Show';button.setAttribute('aria-pressed',String(visible));input.focus();}
  async function acceptSession(data,{recovery=false,returnTo='home'}={}) {
    resolveSuspendedSession(data);lock();state.account=data.account;restoreExpiredDraft();state.session=data.session;state.authentication=data.authentication||null;state.csrf=data.csrfToken;state.error='';state.recoveryReturn=returnTo;for(const module of extensions)module.onAccount?.(state.account);
    if(recovery&&data.recoveryCode){state.accountRecovery=data.recoveryCode;state.phase='account-recovery';render();return;}
    await enterWorkspace();
  }

  async function loadOwnerTools() {
    if (!window.VoidFeatures || window.VoidAdmin || !state.account) return;
    const account = state.account.id, session = state.session?.id;
    const current = () => state.account?.id === account && state.session?.id === session;
    let access;
    try { access = await request('/api/admin/status'); }
    catch (_) { return; }
    if (!current() || !(access.isOwner || access.ownerConfigured === false)) return;
    try { await loadFeature('admin'); }
    catch (_) { if (current()) announce('Owner controls could not load. Reopen your profile to try again.'); }
  }
  async function enterWorkspace(acknowledgedRecovery=false) {
    const current=guard(),navigation=resumeSerial;
    if(needsFeature('workspace')){
      state.phase='loading';render();
      try { await loadFeature('workspace'); }
      catch(error){if(current()){state.phase='workspace-error';state.error=error.message;render();}return;}
      if(!current())return;
    }
    state.error='';state.accountRecovery=null;
    state.phase=!acknowledgedRecovery&&state.account.needsOnboarding?'onboarding':'ready';
    loadOwnerTools();
    if(state.phase!=='ready'){render();return;}
    if(acknowledgedRecovery&&state.recoveryReturn==='account'){return action('you');}
    await refreshCommunities();if(current()&&navigation===resumeSerial)await resume();
  }
  async function finishRecovery(){await enterWorkspace(true);}

  async function loadPasskeys(){if(window.VoidPasskeysClient)return window.VoidPasskeysClient;if(!passkeyScript)passkeyScript=new Promise((resolve,reject)=>{const script=document.createElement('script');script.type='module';script.src='/passkey-client.js';script.onload=()=>window.VoidPasskeysClient?resolve(window.VoidPasskeysClient):reject(Error('Passkey support could not initialize.'));script.onerror=()=>{script.remove();reject(Error('Passkey support could not load. Try again.'));};document.head.appendChild(script);}).catch(error=>{passkeyScript=null;throw error;});return passkeyScript;}
  async function passkeyStepUp(){const current=guard(),id=state.account?.id;if(!id)throw Error('Log in before verifying a passkey.');if(!navigator.credentials)throw Error('This browser does not support passkeys. Use a supported browser on a secure connection.');const module=await loadPasskeys();if(!current())throw Error('The account changed.');const challenge=await request('/api/security/passkeys/authenticate/options',{});if(!current())throw Error('The account changed.');let response;try{response=await module.authenticate(challenge.options);}catch(_){throw Error('Passkey verification was cancelled or could not complete.');}if(!current())throw Error('The account changed.');const result=await request('/api/security/passkeys/authenticate/verify',{challengeId:challenge.challengeId,response});if(!current()||result.verified!==true)throw Error('The server did not verify this passkey.');state.session={...state.session,...result.session,mfaVerifiedAt:result.mfaVerifiedAt};return result;}
  async function enrollPasskey(){const current=guard();if(!navigator.credentials)return announce('This browser does not support passkeys.');try{const module=await loadPasskeys();if(!current())return;const challenge=await request('/api/security/passkeys/register/options',{});if(!current())return;const response=await module.register(challenge.options);if(!current())return;const result=await request('/api/security/passkeys/register/verify',{challengeId:challenge.challengeId,response,name:'Voidline passkey'});if(!current())return;if(result.registered!==true)throw Error('The server did not register this passkey.');announce('Passkey registered.');await security();}catch(error){if(current())errorNode(error);}}
  async function removePasskey(id){const current=guard();try{if(!id)throw Error('Choose a registered passkey.');if(Number(state.session?.reauthenticatedAt||0)<Date.now()-10*60000)await reauthenticate();if(!current())return;await passkeyStepUp();if(!current())return;const result=await request('/api/security/passkeys/remove/'+encodeURIComponent(id),{});if(!current())return;if(result.removed!==true)throw Error('The server did not remove this passkey.');await checkSession();if(current()){await security();announce('Passkey removed. Sensitive actions require fresh verification.');}}catch(error){if(current())errorNode(error);}}
  async function reauthenticate(){if(!passwordMethods().includes('password')){reauthenticateDialog();throw Error('Confirm your linked Google identity, then retry this action.');}if(reauthContinuation)throw Error('A password confirmation is already open.');return new Promise((resolve,reject)=>{reauthContinuation={resolve,reject};reauthenticateDialog();if(reauthContinuation)reauthContinuation.ticket=state.dialogGeneration;});}

  function reauthenticateDialog(){if(!passwordMethods().includes('password')){showDialog('Confirm with Google','Sign in again with your linked Google account, then retry the sensitive action.',`<a class="vh-primary" target="_top" href="/api/auth/google/start?reauth=1&amp;returnTo=${esc(encodeURIComponent(location.pathname+location.search+'#you'))}">Continue with Google</a>`);return;}showDialog('Confirm your password','Enter your current password before changing session access.',`<form data-home-form="reauthenticate" class="vh-form">${passwordField('Current password','password')}${formError}<button class="vh-primary" type="submit">Confirm password</button></form>`);}
  function changePasswordDialog(){if(!passwordMethods().includes('password')){showDialog('Add a password','Confirm your Google identity first if requested. This creates a separate Voidline password and recovery code.',`<form data-home-form="password-set" class="vh-form">${passwordField('New password','newPassword','new-password')}${passwordField('Confirm password','passwordConfirm','new-password')}${formError}<button class="vh-primary" type="submit">Add password</button></form>`);return;}showDialog('Change password','Other account sessions will be signed out. Message encryption keys remain separate.',`<form data-home-form="password-change" class="vh-form">${passwordField('Current password','currentPassword')}${passwordField('New password','newPassword','new-password')}${passwordField('Confirm new password','passwordConfirm','new-password')}${formError}<button class="vh-primary" type="submit">Change password</button></form>`);}
  function deleteAccountDialog(){showDialog('Delete your account?','This removes your profile and password, leaves your servers and signs out your account sessions. Previous shared messages keep an anonymized author reference. Independent messaging accounts and older local archives are separate.',`<form data-home-form="delete-account" class="vh-form">${passwordField('Current password','password')}<label class="vh-check"><input name="confirmDelete" type="checkbox" required>I understand that this account cannot be recovered after deletion.</label>${formError}<button class="vh-danger" type="submit">Delete my account</button><button class="vh-secondary" type="button" data-home="close-dialog">Cancel</button></form>`);}
  let pendingEmailCode=null;
  async function emailSettings(changeAddress=false){
    const current=guard(),ticket=showDialog('Private sign-in email','Your sign-in and recovery address stays private.',`<div id="home-email-settings"><p role="status">Loading email settings…</p></div>${formError}`);
    try{
      const data=await request('/api/auth/email');
      if(!current()||ticket!==state.dialogGeneration)return;
      const legacy=!data.verifiedAt&&passwordMethods().includes('password');
      const pending=pendingEmailCode?.accountId===state.account?.id&&pendingEmailCode?.sessionId===state.session?.id?pendingEmailCode:null;
      if(legacy&&pending?.expiresAt>Date.now()&&changeAddress!==true){
        pendingEmailCode=pending;emailCodeDialog(pending);return;
      }
      const target=$('home-email-settings');
      if(!target)return;
      const status=data.verifiedAt?`<p><b>${esc(data.email)}</b> · Verified</p>`:'<p>You can keep using your username until your email is verified.</p>';
      target.innerHTML=status+(!legacy&&!data.verifiedAt?'<p>Email settings are managed by your sign-in provider.</p>':data.deliveryConfigured?`
        <form data-home-form="${legacy?'email-code-request':'email-change'}" class="vh-form">
          <label class="vh-field">${data.verifiedAt?'New private email':'Private email address'}<input type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="${esc(data.verifiedAt?'':data.email||'')}" required></label>
          ${formError}<button class="vh-primary" type="submit">${legacy?'Send verification code':'Send verification link'}</button>
        </form>`:'<p class="vh-note" role="status">Email delivery is temporarily unavailable. Try again later.</p>');
    }catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}
  }
  function emailCodeDialog(pending, message=''){
    showDialog('Enter your email code','Check '+pending.email+' for the 8-digit code. Enter it here to add this address to your account.',`
      <form class="vh-form" data-home-form="email-code-verify">
        <label class="vh-field">Verification code<input name="code" type="text" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="one-time-code" spellcheck="false" aria-describedby="email-code-expiry" autofocus required></label>
        <p id="email-code-expiry" class="vh-field-help">Expires at ${esc(time(pending.expiresAt))}. Use the most recent code.</p>
        ${message?'<p role="status">'+esc(message)+'</p>':''}
        ${formError}<button class="vh-primary" type="submit">Verify email</button>
        <div class="vh-dialog-actions"><button class="vh-secondary" type="button" data-home="email-code-resend" value="resend">Send a new code</button><button class="vh-secondary" type="button" data-home="email-code-change">Use a different address</button></div>
      </form>`);
  }
  async function emailCodePasskey(button){
    const current=guard(),ticket=state.dialogGeneration,form=button.form,node=form.querySelector('[data-form-error]');
    button.disabled=true;
    try{
      await passkeyStepUp();
      if(!current()||ticket!==state.dialogGeneration)return;
      button.remove();node.textContent='Passkey verified. Continue with your email.';
      form.querySelector('[type="submit"]').focus();
    }catch(error){if(current()&&ticket===state.dialogGeneration)node.textContent=error.message;}
    finally{button.disabled=false;}
  }
  function emailVerificationDialog(){showDialog('Verify your recovery email','Confirm this email change for the account you are signed in to. Email verification does not grant any platform permissions.',`${formError}<button class="vh-primary" data-home="email-confirm">Verify email</button><button class="vh-secondary" data-home="close-dialog">Later</button>`);}
  async function confirmEmail(){const token=credentialToken('verify-email'),current=guard(),ticket=state.dialogGeneration;if(!token)return announce('This email link is unavailable.');try{await request('/api/auth/email/verify',{token});if(!current()||ticket!==state.dialogGeneration)return;history.replaceState(null,'',location.pathname+location.search+'#you');closeDialog();if(state.authentication)state.authentication.needsVerifiedEmail=false;announce('Email verified. Use your email and password next time you sign in.');}catch(error){if(current())errorNode(error);}}
  let signingOut=null;
  async function logout({kind=null,token=null,ticket=null}={}){
    // Revocation follows the session through navigation, but never applies to
    // a replacement session, even when it belongs to the same account.
    const account=state.account?.id,session=state.session?.id;
    if(!account||(signingOut&&signingOut.account===account&&signingOut.session===session))return;
    const pending=signingOut={account,session};
    const current=()=>state.account?.id===account&&state.session?.id===session;
    try{
      await request('/api/auth/logout',{});if(!current())return;
      try{sessionEvents?.postMessage({type:'signed-out',accountId:account});}catch{}
      // lock() clears the UI immediately and disconnects encrypted services
      // without waiting for another network acknowledgement.
      try{captureSecureDraft();}catch{}
      const resumeLink=token&&ticket===state.dialogGeneration&&credentialToken(kind)===token;
      const signup=resumeLink&&kind==='signup-email',invite=signup&&credentialToken('join');
      const fragment=resumeLink?'#'+kind+'='+token+(invite?'&join='+invite:''):'';
      lock();state.phase='welcome';history.replaceState(null,'',location.pathname+location.search+fragment);
      render();announce('Signed out. Account content is locked.');
      if(signup)await inspectSignup();
    }catch(error){
      const retry=kind==='signup-email'?'signup-signout-continue':kind==='reset-password'?'reset-signout-continue':'logout';
      if(current())showDialog('Sign-out could not finish.','The server could not invalidate this session. Retry to sign out completely.',`<p class="vh-error">${esc(error.message)}</p><button class="vh-primary" data-home="${retry}">Retry sign out</button>`);
    }finally{if(signingOut===pending)signingOut=null;}
  }
  async function revoke(id){const current=guard();try{await request('/api/auth/devices/'+encodeURIComponent(id)+'/revoke',{});if(!current())return;if(id===state.session.id){sessionEvents?.postMessage({type:'signed-out',accountId:state.account.id});lock();state.phase='welcome';render();}else await security();}catch(error){if(current())errorNode(error);}}
  async function submit(form,submitter){if(form.dataset.homeForm==='native-message')return sendNative().catch(error=>announce(error.message));if(form.dataset.busy||!validatePasswordFields(form))return;if(['register','onboarding'].includes(form.dataset.homeForm))cancelHandleCheck();form.dataset.busy='true';form.setAttribute('aria-busy','true');const submitButton=form.querySelector('[type="submit"]'),priorSubmit=submitButton?.textContent;if(submitButton){submitButton.disabled=true;submitButton.setAttribute('aria-busy','true');}const data=Object.fromEntries(new FormData(form)),kind=form.dataset.homeForm,credentialOwner=['password-change','password-set','delete-account'].includes(kind)?{}:null;if(credentialOwner){state.generation++;state.credentialsBusy=true;credentialSubmission=credentialOwner;}const current=guard(),ticket=state.dialogGeneration;if(['login','register','recover','email-reset','email-request','signup-email-request'].includes(kind)){state.authBusy=true;if(submitButton)submitButton.textContent=kind==='register'?'Creating account…':kind==='signup-email-request'||kind==='email-request'?'Sending link…':kind==='recover'||kind==='email-reset'?'Resetting password…':'Logging in…';}const node=form.querySelector('[data-form-error]');if(node)node.textContent='';try{
    if(['login','register','recover'].includes(kind)){
      if(offline)throw Error('Open the online app to access your account.');
      if(kind!=='login'&&!/^[a-zA-Z][a-zA-Z0-9_]{2,23}$/.test(String(data.username||'').trim()))throw Error('Use a username with Public handle · 3–24 letters, numbers or underscores. Start with a letter.');
      if(typeof data.password!=='string'||data.password.length<12||data.password.length>128)throw Error('Use a password of 12–128 characters.');
      if(kind!=='login'&&data.password!==data.passwordConfirm)throw Error('The passwords do not match.');
      if(kind==='login'&&(!String(data.username||'').trim()||String(data.username).length>254))throw Error('Enter your username or verified email.');const payload={username:String(data.username).trim(),password:data.password};
      if(kind==='register'){if(state.account)throw Error('Sign out before creating another account.');payload.displayName=String(data.displayName||'').trim();const token=credentialToken('signup-email');if(token){if(signupInspection?.token!==token||signupInspection.status!=='ready')throw Error('Verify your email link before continuing.');payload.emailToken=token;}}
      if(kind==='recover')payload.recoveryCode=String(data.recoveryCode||'').trim();
      const result=await request('/api/auth/'+kind,payload);if(!current())return;
      form.reset?.();data.password='';data.passwordConfirm='';payload.password='';
      if(kind==='login'&&result.requiresEmailCode){storeLoginChallenge(result);state.phase='welcome';state.error='';render();root.querySelector('[name="code"]')?.focus();return;}
      if(kind==='register'&&payload.emailToken){finishSignupLink();}
      await acceptSession(result,{recovery:kind!=='login'});
      return;
    }
    if(kind==='signup-email-request'){
      const remaining=Math.ceil((Number(form.dataset.resendAt)-Date.now())/1000);
      if(remaining>0)throw Error('Check your inbox. You can resend in '+remaining+' seconds.');
      const invite=inviteToken(location.href);
      await request('/api/auth/register/email',{email:String(data.email||'').trim(),...(invite?{invite}:{})});if(!current())return;
      form.dataset.linkSent='yes';
      form.dataset.resendAt=String(Date.now()+30000);
      const message='Check your inbox and spam folder. Open the single-use link within 10 minutes.'+(invite?' Your invitation will open for review after setup.':'');
      const notice=form.querySelector('[data-form-error]');if(notice){notice.textContent=message;notice.setAttribute('role','status');notice.className='vh-note';}
      announce(message);return;
    }
    if(kind==='email-request'){
      const login=String(data.username||'').trim();
      if(node){node.setAttribute('role','alert');node.className='vh-error';}
      if(!login)throw Error('Enter your username or verified email.');
      if(form.dataset.resetLogin===login.toLowerCase()&&Date.now()<Number(form.dataset.resendAt))throw Error('Check your inbox. You can request another reset link in '+Math.ceil((Number(form.dataset.resendAt)-Date.now())/1000)+' seconds.');
      await request('/api/auth/password/reset/request',{login});if(!current())return;
      form.dataset.resetLogin=login.toLowerCase();form.dataset.resendAt=String(Date.now()+30000);
      const message='If this account has a verified recovery email, check your inbox and spam folder. The reset link is valid once for 10 minutes.';
      if(node){node.textContent=message;node.setAttribute('role','status');node.className='vh-note';}
      announce(message);return;
    }
    if(kind==='email-reset'){
      const token=credentialToken('reset-password');if(!token)throw Error('This reset link is unavailable. Request a new one.');if(data.password!==data.passwordConfirm)throw Error('The passwords do not match.');if(String(data.password||'').length<12||String(data.password||'').length>128)throw Error('Use a password of 12–128 characters.');const result=await request('/api/auth/password/reset',{token,password:data.password});if(!current())return;history.replaceState(null,'',location.pathname+location.search);await acceptSession(result,{recovery:true});return;
    }
    if(kind==='login-email-code'){
      const pending=loginChallenge;if(!pending||state.account)return;
      const resend=submitter?.dataset.home==='login-code-resend';
      if(pending.expiresAt<=Date.now())throw Error('This sign-in code expired. Go back to login to request a new code.');
      const code=String(data.code||'').trim();
      if(!resend&&!/^[0-9]{8}$/.test(code))throw Error('Enter the 8 digits from your email.');
      state.authBusy=true;const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>button.disabled=true);
      if(submitButton)submitButton.textContent=resend?'Sending code…':'Verifying…';
      try{
        const result=await request('/api/auth/login/code/'+(resend?'resend':'verify'),resend?{challengeId:pending.challengeId}:{challengeId:pending.challengeId,code});
        if(!current()||loginChallenge!==pending||state.account)return;
        if(resend){storeLoginChallenge(result);render();root.querySelector('[name="code"]')?.focus();announce('A new sign-in code was sent.');}
        else{
          if(!result.session?.id||!result.account?.id||!result.csrfToken)throw Error('Your sign-in could not be confirmed. Try again.');
          clearLoginChallenge();form.reset();await acceptSession(result);
        }
      }finally{state.authBusy=false;controls.forEach(button=>button.disabled=false);if(submitButton)submitButton.textContent=form.dataset.linkSent?'Resend verification link':priorSubmit;}
      return;
    }
    if(kind==='email-code-request'||kind==='email-code-verify'){
      const resend=submitter?.value==='resend',verify=kind==='email-code-verify'&&!resend;
      if(kind==='email-code-verify'&&(!pendingEmailCode||pendingEmailCode.accountId!==state.account?.id||pendingEmailCode.sessionId!==state.session?.id))throw Error('Request a new code to verify your email.');
      const payload=verify?{challengeId:pendingEmailCode.challengeId,code:String(data.code||'').trim()}:{email:resend?pendingEmailCode.email:String(data.email||'').trim()};
      if(verify&&!/^\d{8}$/.test(payload.code))throw Error('Enter the 8 digits from your email.');
      const unlock=form.elements.namedItem('emailPassword');
      const buttons=[...form.querySelectorAll('button[type="submit"],[data-home="email-code-resend"]')];buttons.forEach(button=>button.disabled=true);
      try{
        if(unlock){
          await request('/api/auth/reauthenticate',{password:unlock.value});unlock.value='';
          if(!current()||ticket!==state.dialogGeneration)return;
        }
        const result=await request('/api/auth/email/code/'+(verify?'verify':'request'),payload);
        if(!current()||ticket!==state.dialogGeneration)return;
        if(verify){
          if(result.verified!==true)throw Error('Verification could not be confirmed. Try again.');
          pendingEmailCode=null;
          state.authentication={...state.authentication,needsVerifiedEmail:false};
          render();
          showDialog('Email verified',result.email+' is now your private sign-in and recovery address. Use it with your existing password the next time you sign in.','<button class="vh-primary" data-home="close-dialog" autofocus>Done</button>');
        }else{
          if(!result.accepted||!result.challengeId||!result.email||!Number.isFinite(result.expiresAt))throw Error('Delivery could not be confirmed. Request a new code.');
          pendingEmailCode={accountId:state.account.id,sessionId:state.session.id,challengeId:result.challengeId,email:result.email,expiresAt:result.expiresAt};emailCodeDialog(pendingEmailCode,resend?'A new code was requested.':'');
        }
      }catch(error){
        if(!current()||ticket!==state.dialogGeneration)return;
        if(error.code==='passkey_required'){
          const node=form.querySelector('[data-form-error]');
          if(!form.querySelector('[data-home="email-code-passkey"]'))node.insertAdjacentHTML('afterend','<button type="button" class="vh-secondary" data-home="email-code-passkey">Verify passkey</button>');
          node.textContent=error.message;form.querySelector('[data-home="email-code-passkey"]').focus();return;
        }
        if(error.code!=='reauthentication_required')throw error;
        if(!unlock)form.querySelector('[data-form-error]').insertAdjacentHTML('beforebegin',passwordField('Confirm current password','emailPassword','current-password'));
        form.querySelector('[data-form-error]').textContent='Confirm your password and try again.';
        form.elements.namedItem('emailPassword').focus();
      }finally{buttons.forEach(button=>button.disabled=false);}
      return;
    }
    if(kind==='email-change'){
      await request('/api/auth/email/request',{email:String(data.email||'').trim()});if(!current()||ticket!==state.dialogGeneration)return;showDialog('Check your inbox','A verification link was sent. Your email is private and can be used for login and recovery only after verification.','<button class="vh-primary" data-home="close-dialog">Done</button>');return;
    }
    if(kind==='password-set'){
      if(data.newPassword!==data.passwordConfirm)throw Error('The passwords do not match.');if(String(data.newPassword||'').length<12||String(data.newPassword||'').length>128)throw Error('Use a password of 12–128 characters.');const result=await request('/api/auth/password/set',{password:data.newPassword});if(!current()||ticket!==state.dialogGeneration)return;closeDialog(false);state.account=result.account;state.session=result.session;state.csrf=result.csrfToken;state.authentication={...state.authentication,methods:[...new Set([...passwordMethods(),'password'])]};state.accountRecovery=result.recoveryCode||null;state.recoveryReturn='account';state.phase=state.accountRecovery?'account-recovery':'ready';render();return;
    }
    if(kind==='reauthenticate'){
      const result=await request('/api/auth/reauthenticate',{password:data.password});if(!current()||ticket!==state.dialogGeneration)return;if(result.reauthenticated!==true)throw Error('The server did not confirm your password.');if(result.reauthenticatedAt)state.session={...state.session,reauthenticatedAt:result.reauthenticatedAt};form.reset?.();data.password='';const continuation=reauthContinuation;reauthContinuation=null;closeDialog();if(continuation)continuation.resolve(true);else await security();announce('Password confirmed. You can now manage sensitive settings.');return;
    }
    if(kind==='password-change'){
      if(data.newPassword!==data.passwordConfirm)throw Error('The new passwords do not match.');
      if(String(data.newPassword||'').length<12||String(data.newPassword||'').length>128)throw Error('Use a new password of 12–128 characters.');
      const accountId=state.account?.id,sessionId=state.session?.id,migrationCurrent=()=>current()&&state.account?.id===accountId&&state.session?.id===sessionId&&ticket===state.dialogGeneration;
      const cryptoModule=await loadSecure();if(!migrationCurrent())return;if(typeof cryptoModule.prepareEncryptedPasswordChange!=='function')throw Error('Reload Voidline before changing your password so encrypted device credentials can be preserved.');
      const migration=await cryptoModule.prepareEncryptedPasswordChange({accountId,currentPassword:data.currentPassword,newPassword:data.newPassword,request,isCurrent:migrationCurrent});let result,warning='';
      const abortMigration=async()=>{try{await migration.abort();}catch(_){await migration.retain?.();}};
      if(!migrationCurrent()){await abortMigration();return;}
      try{result=await request('/api/auth/password/change',{currentPassword:data.currentPassword,newPassword:data.newPassword});}
      catch(error){if(error.status>=400&&error.status<500)await abortMigration();else await migration.retain?.();throw error;}
      try{await migration.commit();}catch(_){await migration.retain?.();warning=' Prepared encrypted credentials were retained. Unlock messaging with your new password; do not reset your encryption identity.';}
      data.currentPassword='';data.newPassword='';data.passwordConfirm='';if(!migrationCurrent())return;form.reset?.();if(ticket===state.dialogGeneration)closeDialog(false);state.account=result.account;state.session=result.session;state.csrf=result.csrfToken;state.accountRecovery=result.recoveryCode||null;state.recoveryReturn='account';state.phase=state.accountRecovery?'account-recovery':'ready';for(const module of extensions)module.onAccount?.(state.account);render();announce('Password changed. Other account sessions have been signed out.'+warning);return;
    }
    if(kind==='delete-account'){
      if(data.confirmDelete!=='on')throw Error('Confirm account deletion before continuing.');
      const result=await request('/api/auth/account/delete',{password:data.password});if(!current()||ticket!==state.dialogGeneration)return;if(result.deleted!==true)throw Error('The server did not confirm account deletion.');form.reset?.();data.password='';const id=state.account.id;sessionEvents?.postMessage({type:'signed-out',accountId:id});await disconnectSecure(false);if(!current())return;try{localStorage.removeItem?.('voidline.preferences.v1.'+id);}catch(_){}lock();state.phase='welcome';state.authView='login';state.error='';render();history.replaceState(null,'',location.pathname);announce('Account deleted. Your other messaging accounts and previous local archive were not deleted.');return;
    }
    if(kind.startsWith('native-group-')){await nativeGroupMutation(form,data,kind.slice('native-group-'.length));return;}
    if(kind==='native-mention-search'){await searchMentionMembers(data);return;}
    if(kind==='native-create'){await createNativeConversation(form,data);return;}
    if(kind==='native-consent'){if(data.acknowledge!=='on'||form.dataset.target!==nativeKey())throw Error('Review the current standard conversation first.');setNativeAllowed();closeDialog();render();await restoreNativeQueue();drainNativeQueue().catch(error=>announce(error.message));return;}
    if(kind==='native-message'){await sendNative();return;}
    if(kind==='native-edit'||kind==='native-delete'){await nativeMutation(form,data,kind==='native-edit'?'edit':'delete');return;}
    if(kind==='secure-device-search'){await searchEncryptedDevices(data);return;}
    if(kind==='secure-device-revoke'){await confirmSecureDeviceRevocation(form);return;}
    if(kind==='secure-invite-member'){await mutateSecureMembership(form,data,'invite');return;}if(kind.startsWith('secure-member-')){await mutateSecureMembership(form,data,kind.slice('secure-member-'.length));return;}
    if(kind==='secure-enroll'){await connectEncryptedEnrollment(form,data);return;}
    if(kind==='secure-connect'){await connectSecure(form,data);return;}
    if(kind==='secure-create'){await createSecureRoom(form,data);return;}
    if(kind==='secure-fingerprint'){await verifySecureFingerprint(data);return;}
    if(kind==='secure-restore'){await restoreSecureRecovery(data);return;}
    if(kind==='secure-message'){await sendSecure();return;}if(kind==='secure-edit'){const messenger=state.secure;await messenger.edit(state.secureRoomId,form.dataset.event,String(data.text||''),{clientId:crypto.randomUUID()});if(current()&&ticket===state.dialogGeneration&&messenger===state.secure){closeDialog();await refreshSecureMessages();announce('Message edited.');}return;}
    if(kind==='onboarding'){const result=await request('/api/auth/onboarding',data);if(!current())return;state.account=result.account;for(const module of extensions)module.onAccount?.(state.account);state.phase='ready';await refreshCommunities();if(current())await resume();return;}
    if(kind==='create'){if(!String(data.icon||'').trim())data.icon=serverInitials(data.name);const result=await request('/api/live/communities',data);if(!current()||ticket!==state.dialogGeneration)return;await refreshCommunities();if(!current())return;closeDialog();await openCommunity(result.community.id,result.channel?.id);return;}
    if(kind==='preview-invite'){const token=inviteToken(data.token);if(!token)throw Error('Paste a complete Voidline invitation link or its 64-character code.');await previewInvite(token);return;}
    if(kind==='join'){
      const accountId=state.account.id,result=await request('/api/live/invites/claim',{token:form.dataset.token});
      if(!current()||ticket!==state.dialogGeneration)return;
      await refreshCommunities();if(!current()||ticket!==state.dialogGeneration)return;
      closeDialog(false);
      const id=result.membership.communityId;
      // Consume a deep invitation before automatic channel navigation can push
      // another browser history entry carrying the private invitation token.
      if(inviteToken(location.href))history.replaceState(null,'','/chats#servers/'+encodeURIComponent(id));
      await openCommunity(id,null,true);
      if(state.account?.id===accountId&&state.view==='servers'&&state.communityId===id){
        history.replaceState(null,'','/chats#servers/'+encodeURIComponent(id)+(state.channelId?'/channels/'+encodeURIComponent(state.channelId):''));
      }
      return;
    }
    if(kind==='profile'){const result=await request('/api/live/profile',data);if(!current()||ticket!==state.dialogGeneration)return;state.account={...state.account,...result.account};for(const module of extensions)module.onAccount?.(state.account);closeDialog();render();announce('Profile saved.');return;}
    if(kind==='appearance'){
      if(!state.account || (form.dataset.ownerId && form.dataset.ownerId!==state.account.id))throw Error('Reopen Appearance for your current account.');
      if(data.palette!=='custom' && form.elements?.namedItem('background')) data.background=form.elements.namedItem('background').value;
      const draft=appearanceValues(data), initial=openedAppearance.get(form), next=preferences();
      for (const [field,value] of Object.entries(draft)) {
        if (!initial || value!==initial[field]) next[field]=value;
      }
      try{localStorage.setItem('voidline.preferences.v1.'+state.account.id,JSON.stringify(next));}
      catch(_){throw Error('Could not save appearance on this device. Your choices are still here.');}
      closeDialog();applyPreferences();announce('Appearance saved.');return;
    }
    if(kind==='audit-search')return serverRecords('audit',0,String(data.query||'').trim());
    if(kind==='find-members')return members(String(data.query||'').trim());
    if(kind==='revoke-invite'||kind==='manage-member'){
      if(form.dataset.id!==state.communityId)throw Error('The server changed. Reopen Members.');
      if(submitButton)submitButton.textContent='Saving…';
      try{
        if(kind==='revoke-invite'){
          await request(serverPath('invites/'+encodeURIComponent(form.dataset.invite)+'/revoke'),{});
          if(current()&&ticket===state.dialogGeneration)return serverRecords('invites');
          return;
        }
        const {account,change}=form.dataset;
        const target=encodeURIComponent(account);
        if(change==='transfer')await request(serverPath('transfer'),{accountId:account});
        else if(change==='timeout'||change==='restore')await request(serverPath('timeouts/'+target),change==='restore'?{remove:true}:{minutes:Number(data.minutes),reason:data.reason});
        else await request(serverPath('members/'+target),change==='remove'?{remove:true}:{role:change});
        if(!current())return;
        if(change==='transfer'){community().role='member';await refreshCommunities();if(current())refreshChrome();}
        if(current()&&ticket===state.dialogGeneration){announce('Server membership updated.');return members();}
        return;
      }finally{if(submitButton)submitButton.textContent=priorSubmit;}
    }
    if(kind==='community-settings'){await request(`/api/live/communities/${encodeURIComponent(form.dataset.id)}/settings`,data);if(!current()||ticket!==state.dialogGeneration)return;await refreshCommunities();if(current()){closeDialog();render();}return;}
    if(kind==='channel'){const result=await request(`/api/live/communities/${encodeURIComponent(form.dataset.id)}/channels`,data);if(!current()||ticket!==state.dialogGeneration)return;const id=form.dataset.id;closeDialog();await openCommunity(id,result.channel.id);return;}
    if(kind==='invite'){const result=await request(`/api/live/communities/${encodeURIComponent(form.dataset.id)}/invites`,{maxUses:Number(data.maxUses),expiresInHours:Number(data.expiresInHours)});if(!current()||ticket!==state.dialogGeneration)return;const url=location.origin+location.pathname+'#join='+result.invite.token;showDialog('Invitation created','Copy this link and share it yourself. It is shown only once.',`<label class="vh-field">Invitation link<input id="home-invite-copy" value="${esc(url)}" readonly></label><p>Expires ${esc(time(result.invite.expiresAt))} · ${Number(result.invite.maxUses)} uses</p><button class="vh-primary" data-home="copy-invite">${icon('copy')}Copy invitation</button>`);return;}
    if(kind==='leave'){await request(`/api/live/communities/${encodeURIComponent(form.dataset.id)}/leave`,{});if(!current()||ticket!==state.dialogGeneration)return;await refreshCommunities();if(current())view('servers');}
  }catch(error){
    if(kind==='login'&&error.code==='invalid_credentials'&&state.config?.email?.registration==='verified-email'){
      error.message=state.authView==='legacy-login'
        ?'The username or password is incorrect. If you have a verified email, choose “Use verified email instead”.'
        :'The verified email or password is incorrect. Check the address or reset your password. For an older account without a verified email, use your username.';
    }
    if(current()&&kind==='register'&&error.code==='invalid_signup_link'&&signupLinkPresent()){signupInspection={token:credentialToken('signup-email'),status:'error',error:error.message};render();}else if(current()&&(form.isConnected||kind==='onboarding'))errorNode(error,form);}finally{if(credentialOwner&&credentialSubmission===credentialOwner){state.credentialsBusy=false;credentialSubmission=null;}if(['login','register','recover','email-reset','email-request','signup-email-request'].includes(kind))state.authBusy=false;delete form.dataset.busy;form.removeAttribute('aria-busy');if(submitButton?.isConnected){submitButton.disabled=false;submitButton.removeAttribute('aria-busy');if(['login','register','recover','email-reset','email-request','signup-email-request'].includes(kind)&&priorSubmit!==undefined)submitButton.textContent=form.dataset.linkSent?'Resend verification link':priorSubmit;}}}
  function route(){
    const hash=location.hash||('#'+location.pathname.replace(/^\//,''));let match;
    try{
      if(hash==='#collection')return {view:'collection'};
      if((match=/^#collection\/item\/([a-z][a-z0-9-]{1,64})$/.exec(hash)))return {view:'collection',designId:match[1]};
      if((match=/^#messages\/([^/]+)(?:\/messages\/([^/]+))?$/.exec(hash)))return {view:'chats',nativeConversationId:decodeURIComponent(match[1]),messageId:match[2]?decodeURIComponent(match[2]):null};
      if((match=/^#servers\/([^/]+)(?:\/channels\/([^/]+))?(?:\/messages\/([^/]+))?$/.exec(hash)))return {view:'servers',communityId:decodeURIComponent(match[1]),channelId:match[2]?decodeURIComponent(match[2]):null,messageId:match[3]?decodeURIComponent(match[3]):null};
      if((match=/^#chats\/([^/]+)(?:\/messages\/([^/]+))?$/.exec(hash)))return {view:'chats',roomId:decodeURIComponent(match[1]),eventId:match[2]?decodeURIComponent(match[2]):null};
    }catch(_){return {view:'chats',unavailable:true};}
    const custom=/^#([a-z][a-z-]{0,40})$/.exec(hash);
    return {view:custom&&pageExtension(custom[1])?custom[1]:['#chats','#servers','#you'].includes(hash)?hash.slice(1):'chats'};
  }
  function clearConversationSelection(){captureNativeDraft();captureSecureDraft();nativePollSerial++;secureTimelineSerial++;state.generation++;state.nativePollBusy=false;state.nativeId=null;state.nativeMeta=null;state.nativeMessages=[];state.nativeMode=null;state.nativePermissions={canSend:false};state.secureRoomId=null;state.secureThreadRoot=null;state.secureMessages=[];state.secureOutbox=[];state.communityId=null;state.channelId=null;state.channels=[];state.messages=[];state.members=[];}
  async function resume(){
    const accountId=state.account?.id,serial=++resumeSerial;
    const alive=()=>!!accountId&&state.account?.id===accountId&&state.phase==='ready'&&serial===resumeSerial;
    if(!alive())return;
    const destination=route();let saved=null;
    if(!location.hash&&location.pathname==='/'){try{saved=JSON.parse(sessionStorage.getItem(navKey())||'null');}catch(_){}}
    const next=saved||destination,initial=navigationCheckpoint(alive);
    if(next.view==='collection'&&needsFeature('collection')){
      // Keep account navigation usable while optional collection assets load.
      render();
      try { await loadFeature('collection'); }
      catch(error){
        if(initial()){render();showDialog('Couldn’t open this page',error.message,
          '<button class="vh-primary" data-home="'+(next.view==='you'?'you':'cosmetics-collection')+'">Try again</button>');}
        return;
      }
      if(!initial())return;
    }
    if(!state.nativeListLoaded && next.view!=='you')await refreshNativeConversations(false);
    if(!initial())return;
    routeStepDepth++;try{setDestinationView(['chats','servers','you'].includes(next.view)||pageExtension(next.view)?next.view:'chats');}finally{routeStepDepth--;}
    if(pageExtension(state.view)){
      clearConversationSelection();render();
      if(!await navigationStep(()=>pageExtension(state.view).onPage?.(),alive))return;
      if(next.designId && state.view==='collection' && alive())await window.VoidCosmetics?.openDesign?.(next.designId);
    }else if(next.nativeConversationId){
      if(!await navigationStep(()=>openNativeConversation(next.nativeConversationId),alive))return;
      if(next.messageId&&!await navigationStep(()=>jumpNative(next.messageId),alive))return;
    }else if(next.roomId){
      if(state.secureRooms.some(room=>room.id===next.roomId)){
        if(!await navigationStep(()=>openSecureRoom(next.roomId),alive))return;
        if(next.eventId&&!await navigationStep(()=>jumpSecure(next.eventId),alive))return;
      }else{clearConversationSelection();render();announce('Connect the authorized messaging device to open this conversation.');}
    }else if(next.communityId&&state.communities.some(item=>item.id===next.communityId)){
      if(!await navigationStep(()=>openCommunity(next.communityId),alive))return;
      if(next.channelId&&state.channels.some(item=>item.id===next.channelId)&&!await navigationStep(()=>openChannel(next.channelId),alive))return;
      if(next.messageId&&!await navigationStep(()=>navigate(next),alive))return;
    }else{
      clearConversationSelection();const current=navigationCheckpoint(alive);
      if(state.view==='chats'&&(state.nativeListFilter!==currentFilter()||state.nativeListHasNewActivity))await refreshNativeConversations(false,0,{reset:true});
      if(!current())return;
      render();if(next.communityId||next.unavailable)announce('This destination is unavailable to your account.');
    }
    if(!alive())return;
    const token=inviteToken(location.href);if(credentialToken('verify-email'))emailVerificationDialog();else if(token)await previewInviteLink(token);
    const profile=/^\/users\/([^/]+)\/?$/.exec(location.pathname);if(profile)await openProfileSource(profile[1]);
  }
  async function navigate(target={}){
    if(!routeStepDepth)restoringRoute=false;
    const accountId=state.account?.id;if(!accountId||closeDialog()===false)return;
    state.generation++;const alive=()=>state.account?.id===accountId;
    const nativeId=target.nativeConversationId||(target.kind==='native'?target.conversationId:null);
    if(nativeId){if(!await navigationStep(()=>openNativeConversation(nativeId),alive))return;if(target.messageId)await jumpNative(target.messageId);return;}
    if(target.roomId){if(!state.secureRooms.some(room=>room.id===target.roomId))throw Error('This encrypted conversation is not available to your account.');if(!await navigationStep(()=>openSecureRoom(target.roomId),alive))return;if(target.eventId)await jumpSecure(target.eventId);return;}
    if(target.communityId&&target.communityId!==state.communityId){if(!await navigationStep(()=>openCommunity(target.communityId),alive))return;}
    if(target.channelId&&target.channelId!==state.channelId){if(!await navigationStep(()=>openChannel(target.channelId),alive))return;}
    if(!alive()||state.channelId!==target.channelId&&target.channelId)return;
    if(target.messageId){const current=navigationCheckpoint(alive);const data=await request('/api/live/messages/'+encodeURIComponent(target.messageId));if(!current()||data.message?.channel_id!==state.channelId)return;const message=data.message;mergeNative([message]);render();const node=document.querySelector?.(`[data-native-message="${String(message.id).replace(/["\\]/g,'')}"]`);node?.scrollIntoView?.({block:'center'});node?.focus?.({preventScroll:true});pushRoute('#servers/'+encodeURIComponent(state.communityId)+'/channels/'+encodeURIComponent(state.channelId)+'/messages/'+encodeURIComponent(message.id));}
  }

  async function boot(){state.phase='loading';render();const generation=++state.generation;if(offline){state.config={configured:false};state.phase='welcome';render();return;}const googleFailure=takeGoogleFailure();try{const [configuration,session]=await Promise.allSettled([request('/api/auth/config'),request('/api/auth/session')]);
    if(generation!==state.generation)return;
    if(configuration.status==='rejected')throw configuration.reason;
    state.config=configuration.value;
    if(session.status==='rejected')throw session.reason;
    const data=session.value;clearLoginChallenge();resolveSuspendedSession(data);state.account=data.account;restoreExpiredDraft();state.session=data.session;state.authentication=data.authentication||null;state.csrf=data.csrfToken;for(const module of extensions)module.onAccount?.(state.account);await enterWorkspace();authLinkPrompt();if(googleFailure)announce(googleFailure);}catch(error){if(generation!==state.generation)return;if(error.status===401||error.status===403)resolveSuspendedSession(null);if(error.status===401&&state.config?.email?.registration==='verified-email')restoreLoginChallenge();state.phase='welcome';state.error=error.status===401?googleFailure:error.message;render();if(signupLinkPresent())await inspectSignup();}}
  async function copy(text,label){try{await navigator.clipboard.writeText(text);announce(label);}catch(_){showDialog('Copy this text.','Your browser did not allow clipboard access. Select and copy below.',`<label class="vh-field">Text<textarea readonly autofocus>${esc(text)}</textarea></label>`);}}
  function action(name,button){
    if(name==='conversation-gift')return startConversationGift();
    if(name==='open-pin'){closeDialog();return jumpNative(button.dataset.event);}
    if(name==='channel-pins'){
      const current=guard(),channel=state.channelId;
      const ticket=showDialog('Pinned messages','Visible to members of this channel.',`<div id="home-pins" role="status">Loading pins…</div>${formError}`);
      return request('/api/live/channels/'+encodeURIComponent(channel)+'/pins').then(result=>{
        if(!current()||ticket!==state.dialogGeneration||channel!==state.channelId)return;
        $('home-pins').innerHTML=result.messages.map(m=>`<article class="vh-list-row"><div><b>${esc(m.author_name)} · ${esc(time(m.created_at))}</b><p>${esc(m.text?.slice(0,160)||'Attachment')}</p></div><button class="vh-secondary" data-home="open-pin" data-event="${esc(m.id)}">Open</button></article>`).join('')||'<p>No pinned messages yet.</p>';
      }).catch(error=>{if(current()&&ticket===state.dialogGeneration)$('home-pins').textContent=error.message;});
    }
    if(name==='member-page')return members(button.dataset.query,Number(button.dataset.offset));
    if(name==='manage-member')return manageMember(button.dataset.account);
    if(name==='server-invites')return serverRecords('invites');
    if(name==='server-audit')return serverRecords('audit',Number(button.dataset.offset)||0,button.dataset.query||'');
    const intent=++featureIntent, feature=Object.hasOwn(actionFeatures,name)&&actionFeatures[name];
    if(name==='retry-profile-tools')return loadProfileTools();
    if(name==='you'){++resumeSerial;restoringRoute=false;}
    if(feature&&needsFeature(feature))return prepareAction(name,button,feature,intent);
    if(name==='retry-workspace'){
      if(!window.VoidFeatures && !offline) { location.reload(); return; }
      return enterWorkspace(!!state.accountRecovery);
    }
    if(name==='login-code-back')return authView('login');
    if(name==='login-code-resend')return submit(button.form,button);
    if(name==='auth-legacy-login')return authView('legacy-login');
    if(name==='auth-restart-signup'){if(state.authBusy)return;finishSignupLink();return authView('register');}
    if(name==='auth-retry-signup')return inspectSignup();
    if(name==='signup-signout-continue')return authSignoutContinue('signup-email');
    if(name==='reset-signout-continue')return authSignoutContinue('reset-password');
    if(name==='signup-keep-account'||name==='reset-keep-account')return closeDialog();
    if(name==='auth-request-reset'||name==='auth-cancel-reset'){
      if(state.authBusy)return;
      clearResetLink();return authView(name==='auth-cancel-reset'?'login':state.config?.email?.configured?'email-recover':'recover');
    }
    if(name==='secure-call-options'&&state.secure?.callsAvailable?.()){
      const room=state.secureRoomId;if(!room)return;
      return showDialog('Start a call','The other person must have this conversation available on an unlocked messaging device.',`<div class="vh-dialog-actions"><button class="vh-primary" data-home="secure-call-voice" data-room="${esc(room)}">Voice call</button><button class="vh-secondary" data-home="secure-call-video" data-room="${esc(room)}">Video call</button></div>`);
    }
    if(name==='secure-call-voice'||name==='secure-call-video'){
      const room=button.dataset.room;if(!room||room!==state.secureRoomId||!state.secure?.callsAvailable?.())return;
      closeDialog();return state.secure.startCall(room,name==='secure-call-video'?'video':'voice');
    }
    if(name==='secure-handoff-review')return reviewWriterHandoff();if(name==='secure-handoff-approve')return answerWriterHandoff(true);if(name==='secure-handoff-decline')return answerWriterHandoff(false);if(name==='secure-handoff-request')return requestEncryptedTabSwitch();if(name==='secure-review-verification')return state.verification?verificationDialog(state.verification):secureDevices();if(name==='secure-members')return secureRoomMembers();if(name==='secure-remove-member')return secureMemberConfirmation('remove',button);if(name==='secure-cancel-invite')return secureMemberConfirmation('cancel',button);if(name==='secure-leave-room')return secureMemberConfirmation('leave');if(name==='secure-provider-complete')return completeProviderAuthentication(true);if(name==='secure-provider-cancel')return completeProviderAuthentication(false);if(name==='secure-request-verification')return requestSecureVerification(button);if(name==='secure-revoke-device')return revokeSecureDevice(button);if(name==='secure-advanced-connect')return advancedSecureConnect();if(name==='secure-enroll-new')return secureConnect({replaceLocalEnrollment:true});if(name==='new-secure-advanced-room')return newSecureRoom({advanced:true});if(name==='secure-invitations')return encryptedInvitations();if(name==='secure-invite-accept')return encryptedInviteAction('accept',button);if(name==='secure-invite-decline')return encryptedInviteAction('decline',button);if(name==='secure-invite-block')return encryptedInviteAction('block',button);if(name==='secure-invite-block-confirm')return encryptedInviteAction('block-confirm',button);if(name==='new-message')return newNativeConversation(button?.dataset?.username||'');if(name==='native-profile')return window.VoidProfilesPanel?.openProfile?.(button?.dataset?.account,true);if(name==='native-leave-group')return nativeGroupConfirm('leave');if(name==='native-remove-member')return nativeGroupConfirm('remove',button);if(name==='native-transfer-owner')return nativeGroupConfirm('transfer',button);if(name==='native-mention')return mentionDialog();if(name==='native-add-mention')return addNativeMention(button);if(name==='native-remove-mention'){const draft=nativeDraft();draft.mentions=(draft.mentions||[]).filter(person=>person.id!==button?.dataset?.account);persistNativeDraft();paintNative();return;}if(name==='native-consent')return standardConsent();if(name==='native-security')return showDialog('Standard messaging','A separate mode from encrypted Matrix conversations.',`<div class="vh-note">${standardExplanation()}</div>`);if(name==='native-refresh')return refreshNativeMessages();if(name==='native-mark-read')return markNativeRead().then(done=>{if(!done)return announce('No messages are sufficiently visible. Focus this conversation and scroll to the messages you want to mark.');announce('Messages through the visible reading position marked read.');return refreshNativeConversations(true);});if(name==='native-list-retry')return onConversationFilterChange();if(name==='native-list-page')return nativeConversationPage(button);if(name==='native-older')return nativeOlderMessages();if(name==='native-attach')return nativeMedia('attachment');if(name==='native-voice')return nativeMedia('voice');if(name==='native-outbox-retry')return nativeOutboxAction('retry',button?.dataset?.client);if(name==='native-outbox-cancel')return nativeOutboxAction('cancel',button?.dataset?.client);if(name==='native-retry')return sendNative(true);if(name==='native-clear')return nativeOutboxAction('cancel',button?.dataset?.client);if(name==='native-cancel-reply'){nativeDraft().replyToId=null;persistNativeDraft();paintNative();return;}if(name==='native-participants')return nativeParticipants();if(name==='native-latest'){const feed=$('home-native-feed');if(window.VoidNativeTimeline?.get(feed))window.VoidNativeTimeline.get(feed).latest();else if(feed)feed.scrollTop=feed.scrollHeight;const button=$('home-native-latest');if(button)button.hidden=true;return visibleNativeSequence();}if(name==='secure-outbox-retry')return retryOutbox(button?.dataset?.client,button);if(name==='secure-close-thread')return closeSecureThread();if(name==='secure-cancel-reply'){secureDraft().replyToId=null;persistSecureDraft();updateComposerContext();return;}if(name==='secure-pins')return pinsDialog();if(name==='secure-latest'){const feed=$('home-secure-feed');if(feed)feed.scrollTop=feed.scrollHeight;const latest=$('home-secure-latest');if(latest)latest.hidden=true;return;}if(name==='secure-attach')return pickSecureAttachment();if(name==='voice-note')return voiceDialog();if(name==='voice-start')return startVoice();if(name==='voice-stop')return stopVoice();if(name==='voice-pause')return pauseVoice();if(name==='voice-use')return useVoice();if(name==='attachment-cancel'){if(state.attachmentUpload)state.attachmentUpload.abort();else closeDialog();return;}if(name==='attachment-confirm')return sendReviewedAttachment(button);const selectedExtension=extensionFor(name);if(selectedExtension)return selectedExtension.handleAction(name,button);if(name==='passkey-enroll')return enrollPasskey();if(name==='passkey-remove')return showDialog('Remove this passkey?','Verify with another registered passkey before removing a lost device. Removing your last owner passkey is prohibited.',`${formError}<button class="vh-danger" data-home="passkey-remove-confirm" data-key="${esc(button?.dataset?.key)}">Verify and remove passkey</button>`);if(name==='passkey-remove-confirm')return removePasskey(button?.dataset?.key);if(name==='passkey-verify')return passkeyStepUp().then(()=>{announce('Passkey verified.');return security();}).catch(error=>errorNode(error));if(name==='list-filter')return setListFilter(button?.dataset?.filter); const actions={'auth-login':()=>authView('login'),'auth-register':()=>authView('register'),'auth-recover':()=>authView('recover'),'auth-email-recover':()=>authView('email-recover'),'email-settings':()=>emailSettings(),'email-code-change':()=>emailSettings(true),'email-code-resend':()=>submit(button.form,button),'email-code-passkey':()=>emailCodePasskey(button),'email-confirm':confirmEmail,'toggle-password':()=>togglePassword(button),'finish-recovery':finishRecovery,'copy-account-recovery':()=>state.accountRecovery?copy(state.accountRecovery,'Recovery code copied.'):null,reauthenticate:reauthenticateDialog,'change-password':changePasswordDialog,'delete-account':deleteAccountDialog,'secure-connect':secureConnect,'new-secure-room':newSecureRoom,'secure-retry':()=>sendSecure(true), 'secure-refresh':()=>refreshSecureMessages(), 'secure-older':secureOlder,'secure-back':()=>{captureSecureDraft();state.secureRoomId=null;state.secureThreadRoot=null;state.secureMessages=[];render();pushRoute('#chats');},'secure-verify':secureDevices,'secure-fingerprint':secureFingerprint,'secure-recovery':setupRecovery,'secure-restore':restoreRecovery,'secure-disconnect':disconnectSecure,'secure-disconnect-confirm':()=>showDialog('Disconnect messaging?','This revokes the Matrix session where supported and locks its message cache. Unsent in-memory drafts will be cleared. Your account session is separate.','<button class="vh-danger" data-home="secure-disconnect">Disconnect messaging</button><button class="vh-secondary" data-home="close-dialog">Keep connected</button>'),'review-local':reviewLocal,home:()=>state.account?view('chats'):null,chats:()=>view('chats'),servers:()=>view('servers'),you:()=>view('you'),create:createDialog,join:()=>joinDialog(),friend:friendDialog,search:quickSearch,security,profile:profileDialog,appearance,data:dataDialog,saved,members,'community-settings':settings,'add-channel':addChannel,'create-invite':createInvite,'close-dialog':()=>closeDialog(),'server-list':()=>view('servers'),'back-server':()=>{captureNativeDraft();state.generation++;state.channelId=null;state.messages=[];render();remember();},'retry-channel':()=>openChannel(state.channelId),older:()=>olderMessages(button),'finish-onboarding':async()=>{state.phase='ready';await refreshCommunities();await resume();},logout,'copy-username':()=>copy('@'+state.account.username,'Username copied.'),'copy-invite':()=>copy($('home-invite-copy').value,'Invitation copied.'),'export-local':exportLocal,leave:()=>showDialog('Leave this server?',`You will lose access to ${community()?.name} and its previous history. You will need a new invitation to return.`,`<form data-home-form="leave" data-id="${esc(state.communityId)}">${formError}<button class="vh-danger" type="submit">Leave server</button><button class="vh-secondary" type="button" data-home="close-dialog">Stay</button></form>`)};if(name==='friend'){const social=extensions.find(module=>module.id==='social'||module.handles?.('friend'));if(social)return social.handleAction(name,button);}if(actions[name])return actions[name]();return Promise.all(extensions.map(module=>Promise.resolve(module.handleAction?.(name,button))));}
  async function openProfileSource(encoded){let id;try{id=decodeURIComponent(encoded);}catch(_){return announce('This profile link is unavailable.');}const current=guard();const profileExtension=extensions.find(item=>item.openProfile);if(profileExtension)return profileExtension.openProfile(id);try{const data=await request('/api/live/profiles/'+encodeURIComponent(id));if(!current())return;const p=data.profile;const module=extensions.find(item=>item.openProfile);if(module)return module.openProfile(id);showDialog(p.displayName||'Profile','Public details shared with members of your server.',`<div class="vh-profile-preview"><h3>${esc(p.displayName)}</h3><p>${esc(p.bio||'')}</p><small>${esc(p.status||'')}</small></div>`);}catch(_){if(current())showDialog('Profile unavailable.','This profile is unavailable to your account.','');}}
  async function reviewLocal(){const currentAccount=state.account?.id||null;const ticket=showDialog('Review previous local records.','This review stays on this device. Known samples are identified; uncertain records are preserved for your review.',`<div id="home-legacy-review" role="status">Inspecting previous archive…</div>${formError}`);try{if(!window.VoidLegacy)throw Error('The archive recovery module could not load. Export the untouched archive instead.');const result=await window.VoidLegacy.inspect(localStorage,{sessionStorage});if(ticket!==state.dialogGeneration||currentAccount!==(state.account?.id||null))return;const n=$('home-legacy-review');if(!n)return;const summary=result.summary||{};n.innerHTML=!result.present?'<p>No previous local archive exists in this browser.</p>':`<div class="vh-note"><b>${Number(summary.retainedMessages||0)} records retained for review</b><p>${Number(summary.knownFixtures||0)} known sample records identified. ${Number(summary.uncertainMessages||0)} uncertain records remain intact.</p><p>No records were erased, imported, or uploaded.</p></div><div class="vh-result-list">${(result.preview||[]).slice(0,30).map(m=>`<article class="vh-list-row"><div><b>${esc(m.kind||'Previous record')}${m.excluded?' · known sample':''}</b><small>${esc(m.context||'')}</small><p>${esc(m.text||'Attachment or retained reference')}</p></div></article>`).join('')}</div>${(result.warnings||[]).map(w=>`<p class="vh-note">${esc(w)}</p>`).join('')}<button class="vh-secondary" data-home="export-local">Download untouched archive</button>`;}catch(error){if(ticket===state.dialogGeneration)errorNode(error);}}
  function matrixConfig(){return state.config?.matrix||{};}
  function refreshWriterHandoffControl(){const previous=$('home-tab-switch');if(!writerHandoff){previous?.remove();return;}if(previous)return;const bar=root?.querySelector?.('.vh-topbar');if(bar){const button=document.createElement('button');button.id='home-tab-switch';button.className='vh-text-button';button.dataset.home='secure-handoff-review';button.textContent='Tab switch request';bar.appendChild(button);}}
  function receiveWriterHandoff(event){writerHandoff={accountId:state.account?.id,messenger:state.secure,requestId:event.requestId,expiresAt:event.expiresAt};announce('Another tab requested this encrypted device. Review the tab-switch request in the top bar.');render();}
  function reviewWriterHandoff(){if(!writerHandoff||writerHandoff.accountId!==state.account?.id||writerHandoff.expiresAt<Date.now()){writerHandoff=null;refreshWriterHandoffControl();return announce('This tab-switch request expired. Request it again in the other tab.');}showDialog('Switch encrypted messaging to another tab?','This tab will save its encrypted drafts and release the single device writer. Your account remains signed in here.',`${formError}<button class="vh-primary" data-home="secure-handoff-approve">Save and switch</button><button class="vh-secondary" data-home="secure-handoff-decline">Keep this tab connected</button>`);}
  async function answerWriterHandoff(approved){const request=writerHandoff;if(!request||request.accountId!==state.account?.id||request.messenger!==state.secure)throw Error('The messaging device changed. Request the switch again.');if(approved&&state.secureRoomId&&request.messenger.saveDraft){const draft=secureDraft(),input=$('home-secure-input');if(draft&&input)draft.text=input.value;if(draft)await request.messenger.saveDraft(state.secureRoomId,{text:draft.text,replyToId:draft.replyToId||null,threadRootId:draft.threadRootId||null,pending:draft.pending||null});}const result=await request.messenger.respondToWriterHandoff(request.requestId,approved);if(request.accountId!==state.account?.id)return;writerHandoff=null;if(result.released){state.secureStatus=request.messenger.status();state.secureRooms=[];state.secureRoomId=null;state.secureMessages=[];}closeDialog();render();announce(result.released?'Encrypted device released. Continue in the other tab.':'This tab kept the encrypted device connected.');}
  async function requestEncryptedTabSwitch(){const request=requestWriterSwitch,accountId=state.account?.id;if(!request||request.accountId!==accountId)throw Error('Start encrypted enrollment again to request a tab switch.');announce('Open the other Voidline tab and approve the tab-switch request.');try{const result=await request.request();if(state.account?.id!==accountId)return;if(!result?.released)throw Error('The other tab did not release the encryption device.');requestWriterSwitch=null;showDialog('This tab can now unlock the device','Enter your account password again to unlock. The encryption store was not copied or reset.','<button class="vh-primary" data-home="secure-connect">Unlock encrypted messaging</button>');}catch(error){if(state.account?.id===accountId)errorNode(error);}}
  async function secureConnect({replaceLocalEnrollment=false}={}){
    if(!state.account)return;if(secureReady()&&!replaceLocalEnrollment)return secureDevices();const current=guard(),ticket=showDialog('Encrypted messaging','Use your Voidline account to enroll or unlock a dedicated encryption device.',`<div id="home-enrollment-body"><div class="vh-note"><b>${matrixConfig().configured?'Checking encrypted account enrollment…':'Encrypted messaging is not configured.'}</b><p>Encrypted messaging needs its operated service and verified devices. Standard messaging is a separate, explicitly chosen server-stored mode; it is not end-to-end encrypted.</p></div><button class="vh-primary" data-home="new-message">Review standard messaging</button></div>`);
    try{const config=await request('/api/encryption/config');if(!current()||ticket!==state.dialogGeneration)return;state.enrollmentConfig=config;const node=$('home-enrollment-body');if(!node)return;
      if(!config.configured){node.insertAdjacentHTML('beforeend',`<p class="vh-note">Encrypted account enrollment is unavailable. Your account and existing history have not changed.</p>${matrixConfig().configured?'<button class="vh-text-button" data-home="secure-advanced-connect">Advanced: connect an existing Matrix account</button>':''}`);return;}
      if(config.nativePasswordAvailable===false){node.innerHTML='<p class="vh-note">Add a Voidline account password to use this device-unlock method. Signing in with Google alone does not restore encrypted-message keys.</p><button class="vh-primary" data-home="change-password">Add account password</button>';return;}
      node.innerHTML=`<form class="vh-form" data-home-form="secure-enroll" data-replace="${replaceLocalEnrollment?'true':'false'}">${passwordField('Voidline account password','password')}<p class="vh-note">Your ordinary account password confirms this account and unlocks this browser's encrypted device. It is not stored by this form. Message-key recovery remains a separate recovery-key process.</p>${replaceLocalEnrollment?'<label class="vh-check"><input type="checkbox" name="confirmNewDevice" required>I choose a new device. Existing encryption keys are not reset; old history may require recovery and devices must be verified.</label>':''}${formError}<p id="home-enrollment-progress" role="status"></p><button class="vh-primary" type="submit">${replaceLocalEnrollment?'Enroll new device':'Enable or unlock encrypted messaging'}</button></form><button class="vh-text-button" data-home="secure-advanced-connect">Advanced: connect an existing Matrix account</button><button class="vh-text-button" data-home="secure-enroll-new">Account password changed? Review new-device setup</button>`;
    }catch(error){if(current()&&ticket===state.dialogGeneration){const node=$('home-enrollment-body');if(node)node.insertAdjacentHTML('beforeend','<p class="vh-note">Encrypted enrollment availability could not be checked. Retry without changing any existing keys.</p>');}}
  }
  function advancedSecureConnect(){if(!state.account)return;const config=matrixConfig();if(!config.configured)return secureConnect();showDialog('Advanced Matrix connection','For an existing Matrix account you control. This does not link it to your Voidline identity.',`<form class="vh-form" data-home-form="secure-connect"><label class="vh-field">Homeserver<input name="homeserver" readonly value="${esc(config.homeserver)}"></label><label class="vh-field">Matrix access token<input name="accessToken" type="password" autocomplete="off" required></label><label class="vh-field">Local encrypted-storage password<span>At least 16 characters. This separate advanced account does not use native enrollment.</span><input name="storagePassword" type="password" autocomplete="off" minlength="16" required></label>${formError}<button class="vh-primary" type="submit">Connect this separate Matrix device</button></form>`);}
  async function connectEncryptedEnrollment(form,data){
    const accountId=state.account?.id,current=guard(),ticket=state.dialogGeneration,replaceLocalEnrollment=form.dataset.replace==='true';if(!accountId)throw Error('Sign in before enrolling encrypted messaging.');if(replaceLocalEnrollment&&data.confirmNewDevice!=='on')throw Error('Review the new-device and recovery warning before continuing.');let password=String(data.password||'');data.password='';form.reset?.();
    try{const module=await loadSecure();if(!current())return;if(typeof module.enrollEncryptedMessaging!=='function')throw Error('Reload Voidline to use encrypted account enrollment.');await disconnectSecure(false);if(!current())return;const marker={accountId};secureConnectionMarker=marker;const active=()=>state.account?.id===accountId&&secureConnectionMarker===marker,enrolling=()=>current()&&active();
      const result=await module.enrollEncryptedMessaging({accountId,password,request,replaceLocalEnrollment,isCurrent:enrolling,onReauthenticated:proof=>{if(active())state.session={...state.session,reauthenticatedAt:proof.reauthenticatedAt};},onState(snapshot){if(!active())return;const progress=$('home-enrollment-progress');if(progress&&ticket===state.dialogGeneration)progress.textContent=snapshot.message||snapshot.phase||'Connecting encrypted device';},createSecureMessenger(options){const messenger=module.create({...options,giftRoute:payload=>request('/api/encryption/gift-route',payload),callPermission:(peer,device)=>request('/api/encryption/call-permission?peer='+encodeURIComponent(peer)+'&device='+encodeURIComponent(device)),onState(snapshot){options.onState?.(snapshot);if(!active())return;state.secureStatus=snapshot;},onEvent(event){if(!active())return;if(event.type==='writer-handoff-request'){receiveWriterHandoff(event);return;}if(event.roomId===state.secureRoomId)refreshSecureMessages().catch(error=>announce(error.message));refreshSecureRooms(false).catch(()=>{});},onVerification(event){if(active())receiveSecureVerification(event);}});state.secure=messenger;state.secureStatus={phase:'connecting'};return messenger;}});
      if(!active()){await result.messenger.disconnect({revokeSession:false});return;}state.secure=result.messenger;state.secureStatus=result.messenger.status();await refreshSecureRooms(false);if(!active())return;if(ticket===state.dialogGeneration)closeDialog();render();announce(result.resumed?'Encrypted device unlocked. Verify recipients before sending.':'Encrypted device enrolled. Verify identities and set up recovery before relying on old-history access.');
    }catch(error){if(current()&&typeof error.requestWriterHandoff==='function'){requestWriterSwitch={accountId,request:error.requestWriterHandoff};showDialog('Encrypted device is open in another tab','One tab at a time can safely write this device’s encryption store. Request a switch and approve it in the current tab.',`<p class="vh-note">No keys or account passwords are sent between tabs. The current tab must save its drafts and release the device before this tab reconnects.</p>${formError}<button class="vh-primary" data-home="secure-handoff-request">Switch to this tab</button><button class="vh-secondary" data-home="secure-connect">Back</button>`);}throw error;}finally{password='';data.password='';}
  }
  async function loadSecure(){if(window.VoidSecureMessenger)return window.VoidSecureMessenger;if(secureScript)return secureScript;secureScript=new Promise((resolve,reject)=>{const script=document.createElement('script');script.type='module';script.src='/secure-messenger.js';script.onload=()=>window.VoidSecureMessenger?resolve(window.VoidSecureMessenger):reject(Error('The encryption module did not initialize.'));script.onerror=()=>{script.remove();reject(Error('The encryption module could not load. Please retry.'));};document.head.appendChild(script);}).catch(error=>{secureScript=null;throw error;});return secureScript;}
  async function connectSecure(form,data){const accountId=state.account?.id;if(!accountId)throw Error('Sign in before connecting a messaging device.');const config=matrixConfig();if(!config.configured||data.homeserver!==config.homeserver)throw Error('Use the configured messaging homeserver.');if(String(data.storagePassword||'').length<16)throw Error('Use at least 16 characters for the local storage password.');const module=await loadSecure();if(state.account?.id!==accountId)return;await disconnectSecure(false);if(state.account?.id!==accountId)return;let messenger;const active=()=>state.account?.id===accountId&&state.secure===messenger;messenger=module.create({onState(snapshot){if(!active())return;state.secureStatus=snapshot;if(snapshot.error)announce(snapshot.error);if(snapshot.phase==='ready')refreshSecureRooms().catch(error=>announce(error.message));},onEvent(event){if(!active())return;if(event.type==='writer-handoff-request'){receiveWriterHandoff(event);return;}if(event.roomId===state.secureRoomId)refreshSecureMessages().catch(error=>announce(error.message));refreshSecureRooms(false).catch(()=>{});},onVerification(event){if(active())receiveSecureVerification(event);}});state.secure=messenger;state.secureStatus={phase:'connecting'};const credentials={homeserver:data.homeserver,accountId,accessToken:data.accessToken,storagePassword:data.storagePassword};form.reset?.();closeDialog(false);announce('Connecting to your messaging homeserver…');try{await messenger.connect(credentials);if(!active()){await messenger.disconnect({revokeSession:false});return;}state.secureStatus=messenger.status();await refreshSecureRooms();if(active()){render();announce('Messaging device connected. Verify device identities before sending.');}}catch(error){if(active()){state.secureError=error.message;showDialog('Messaging could not connect.','Your account remains signed in. No protected message has been sent.',`<p class="vh-error">${esc(error.message)}</p><button class="vh-primary" data-home="secure-connect">Try connection again</button>`);}throw error;}finally{credentials.accessToken='';credentials.storagePassword='';}}
  async function refreshSecureRooms(renderNow=true){const messenger=state.secure;if(!messenger)return;const accountId=state.account?.id,serial=++secureRoomsSerial,previousInvites=state.secureInvitations.map(item=>item.roomId).join('|');const [rooms,invitations]=await Promise.all([messenger.listRooms(),messenger.listInvitations?messenger.listInvitations():[]]);if(state.secure!==messenger||state.account?.id!==accountId||serial!==secureRoomsSerial)return;state.secureRooms=rooms.filter(room=>room.encrypted===true);state.secureInvitations=invitations||[];
    if(messenger.listDrafts){try{const drafts=await messenger.listDrafts();if(state.secure!==messenger||state.account?.id!==accountId||serial!==secureRoomsSerial)return;for(const saved of drafts||[]){const key=draftKey(saved.roomId,saved.threadRootId);if(!state.secureDrafts.has(key))state.secureDrafts.set(key,{...saved,text:saved.text||'',replyToId:saved.replyToId||null,threadRootId:saved.threadRootId||null,pending:saved.pending||null,busy:false,error:''});}}catch(_){state.secureDraftIssue='Encrypted drafts could not be restored. Their stored records have not been deleted.';}}
    if(renderNow&&!state.secureRoomId)render();else if(previousInvites!==state.secureInvitations.map(item=>item.roomId).join('|'))refreshChrome();
  }
  async function encryptedInvitations(){const messenger=state.secure,current=guard();if(!messenger?.listInvitations)return secureConnect();const ticket=showDialog('Encrypted invitations','Preview the inviter and security state. Opening this list does not join anything.',`<div id="home-encrypted-invitations" class="vh-result-list" role="status">Loading invitations…</div>${formError}`);try{const rows=await messenger.listInvitations();if(!current()||messenger!==state.secure||ticket!==state.dialogGeneration)return;state.secureInvitations=rows;const node=$('home-encrypted-invitations');if(node)node.innerHTML=rows.map(invite=>`<article class="vh-invite-card"><h3>${esc(invite.name||'Encrypted invitation')}</h3><p>From ${esc(invite.inviter||'Unconfirmed inviter')}</p><p>${invite.encrypted?'Advertises supported encryption. Verify devices after joining.':'Encryption is unconfirmed. This protected client will not accept it.'}</p><p class="vh-note">${esc(invite.history||'Earlier history depends on the conversation policy.')}</p><div class="vh-dialog-actions"><button class="vh-primary" data-home="secure-invite-accept" data-room="${esc(invite.roomId)}" ${invite.encrypted?'':'disabled'}>Accept invitation</button><button class="vh-secondary" data-home="secure-invite-decline" data-room="${esc(invite.roomId)}">Decline</button>${invite.inviter?`<button class="vh-text-button" data-home="secure-invite-block" data-user="${esc(invite.inviter)}">Block encrypted invitations</button>`:''}</div></article>`).join('')||'<p>No pending encrypted invitations.</p>';}catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}}
  async function encryptedInviteAction(action,button){const messenger=state.secure,current=guard(),ticket=state.dialogGeneration;if(!messenger)return secureConnect();if(action==='block'){const userId=button?.dataset?.user;showDialog('Block encrypted invitations?','This sets the encrypted service’s ignored-user preference. It does not remove participants from shared groups or block the separate standard account.',`<button class="vh-danger" data-home="secure-invite-block-confirm" data-user="${esc(userId)}">Block these encrypted invitations</button><button class="vh-secondary" data-home="secure-invitations">Cancel</button>`);return;}
    if(button)button.disabled=true;try{if(action==='block-confirm'){await messenger.blockUser(button.dataset.user,{blocked:true});if(current()&&messenger===state.secure&&ticket===state.dialogGeneration)await encryptedInvitations();return;}
      if(action==='decline'){await messenger.declineInvitation(button.dataset.room);if(current()&&messenger===state.secure&&ticket===state.dialogGeneration)await encryptedInvitations();return;}
      const result=await messenger.acceptInvitation(button.dataset.room);if(!current()||messenger!==state.secure||ticket!==state.dialogGeneration)return;await refreshSecureRooms(false);if(result.joined&&result.encrypted&&!result.pendingSync){closeDialog();await openSecureRoom(result.roomId);announce('Invitation accepted. Verify participant devices before sending.');}else{await encryptedInvitations();announce('Membership was accepted, but encrypted state is still synchronizing. No protected message has been sent.');}
    }finally{if(button?.isConnected)button.disabled=false;}
  }
  function draftKey(roomId=state.secureRoomId,threadRootId=state.secureThreadRoot){return roomId+(threadRootId?'::'+threadRootId:'');}
  function secureDraft(){if(!state.secureRoomId)return null;const key=draftKey();if(!state.secureDrafts.has(key))state.secureDrafts.set(key,{text:'',replyToId:null,threadRootId:state.secureThreadRoot||null,pending:null,busy:false,error:''});return state.secureDrafts.get(key);}
  function captureSecureDraft(){const input=$('home-secure-input'),draft=secureDraft();if(!input||!draft)return;draft.text=input.value;persistSecureDraft();}
  function persistSecureDraft(id=state.secureRoomId,draft=secureDraft()){
    const messenger=state.secure,account=state.account?.id;if(!messenger?.saveDraft||!id||!draft)return;
    const ticket=++draftSerial,snapshot={text:draft.text,replyToId:draft.replyToId||null,threadRootId:draft.threadRootId||null,pending:draft.pending?{...draft.pending}:null};
    Promise.resolve(messenger.saveDraft(id,snapshot)).then(()=>{if(messenger===state.secure&&account===state.account?.id&&ticket===draftSerial){state.secureDraftIssue='';updateSecureComposer();}}).catch(()=>{if(messenger===state.secure&&account===state.account?.id){state.secureDraftIssue='This draft could not be saved. Keep the tab open and copy it before leaving.';updateSecureComposer();}});
  }
  async function restoreSecureDraft(roomId,threadRootId=null){
    const messenger=state.secure,account=state.account?.id,key=draftKey(roomId,threadRootId);if(state.secureDrafts.has(key)||!messenger?.getDraft)return;
    try{const saved=await messenger.getDraft(roomId,{threadRootId});if(messenger!==state.secure||account!==state.account?.id)return;if(saved)state.secureDrafts.set(key,{text:saved.text||'',replyToId:saved.replyToId||null,threadRootId,pending:saved.pending||null,busy:false,error:''});}
    catch(_){if(messenger===state.secure&&account===state.account?.id)state.secureDraftIssue='The encrypted draft could not be restored. The saved record has not been deleted.';}
  }
  async function openSecureRoom(id){
    if(!state.secureRooms.some(room=>room.id===id))return;captureNativeDraft();state.nativeId=null;state.nativeMode=null;captureSecureDraft();const account=state.account?.id,messenger=state.secure;
    const oldFeed=$('home-secure-feed');if(oldFeed&&state.secureRoomId)state.readPositions.set(draftKey(),{top:oldFeed.scrollTop,bottom:oldFeed.scrollHeight-oldFeed.clientHeight-oldFeed.scrollTop<80});
    state.generation++;state.secureRoomId=id;state.secureThreadRoot=null;state.secureMessages=[];state.secureError='';state.secureLoading=true;state.channelId=null;state.communityId=null;setDestinationView('chats');
    await restoreSecureDraft(id);if(state.account?.id!==account||state.secure!==messenger||state.secureRoomId!==id)return;
    state.securePermissions={};if(messenger?.getRoomPermissions){try{state.securePermissions=await messenger.getRoomPermissions(id);}catch(_){}}
    if(state.account?.id!==account||state.secure!==messenger||state.secureRoomId!==id)return;
    render();remember();pushRoute('#chats/'+encodeURIComponent(id));await refreshSecureMessages();
    const feed=$('home-secure-feed'),reading=state.readPositions.get(draftKey());if(feed)feed.scrollTop=reading&&!reading.bottom?reading.top:feed.scrollHeight;
  }
  async function refreshSecureMessages(options={}){const messenger=state.secure,id=state.secureRoomId,current=guard(),serial=++secureTimelineSerial;if(!messenger||!id)return;try{const [messages,pending]=await Promise.all([messenger.timeline(id),messenger.pendingSends?messenger.pendingSends(id):Promise.resolve([])]);if(!current()||messenger!==state.secure||id!==state.secureRoomId||serial!==secureTimelineSerial)return;state.secureMessages=messages;state.secureOutbox=pending;state.secureLoading=false;state.secureError='';renderSecureFeed({prepend:options.prepend===true});}catch(error){if(current()&&messenger===state.secure&&id===state.secureRoomId&&serial===secureTimelineSerial){state.secureLoading=false;state.secureError=error.message;renderSecureFeed();}}}
  function secureMessageHTML(message){
    const own=message.sender===state.secureStatus?.userId,deleted=message.type==='deleted',unavailable=message.type==='unavailable';
    const actions=!unavailable&&message.type!=='call'?`<div class="vh-message-actions"><button data-secure-action="reply" data-event="${esc(message.id)}" ${deleted?'disabled':''}>${icon('reply')}<span>Reply</span></button><button data-secure-action="thread" data-event="${esc(message.id)}">${icon('thread')}<span>Thread</span></button>${!deleted?`<button data-secure-action="react" data-event="${esc(message.id)}">${icon('smile')}<span>React</span></button>`:''}<button data-secure-action="more" data-event="${esc(message.id)}" aria-label="More actions for this message">${icon('more')}</button></div>`:'';
    return `<article class="vh-message ${own?'is-own':''} ${deleted?'is-deleted':''}" data-secure-event="${esc(message.id)}" tabindex="-1"><span class="vh-avatar">${esc((message.sender||'?').replace(/^@/,'').slice(0,1))}</span><div><header><b>${esc(message.senderName||message.sender||'Messaging identity')}</b><time>${esc(time(message.time))}</time>${message.edited?'<small>edited</small>':''}${message.pinned?'<small>Pinned</small>':''}</header>${message.replyToId?`<button class="vh-reply-preview" data-secure-action="jump" data-event="${esc(message.replyToId)}"><b>${esc(message.replyPreview?.sender||'Original message')}</b><span>${esc(message.replyPreview?.type==='deleted'?'Message deleted':message.replyPreview?.text?.slice(0,180)||'Open original message')}</span></button>`:''}<div class="vh-message-text">${unavailable?'<em>This message cannot be decrypted on this device.</em>':deleted?'<em>This message was deleted.</em>':message.giftNote?privateGiftHTML(message.giftNote,message.id,own):formatText(message.text||'')}</div>${message.attachment?`<button class="vh-attachment" data-secure-action="attachment" data-event="${esc(message.id)}">${icon('download')}<span>${esc(message.attachment.name||'Encrypted attachment')}<small>${message.attachment.mime?.startsWith('audio/')?'Audio or voice note':'Encrypted file'}${message.attachment.size?' · '+Math.ceil(message.attachment.size/1024)+' KB':''}</small></span></button>`:''}${(message.reactions||[]).length?`<div class="vh-reactions">${message.reactions.map(reaction=>`<button data-secure-action="reaction" data-event="${esc(message.id)}" data-emoji="${esc(reaction.emoji)}" aria-pressed="${reaction.mine===true}">${esc(reaction.emoji)} <span>${Number(reaction.count)||0}</span></button>`).join('')}</div>`:''}${message.threadCount&&!state.secureThreadRoot?`<button class="vh-thread-link" data-secure-action="thread" data-event="${esc(message.id)}">${Number(message.threadCount)} ${message.threadCount===1?'reply':'replies'}</button>`:''}${actions}</div></article>`;
  }
  function secureFeedHTML(){
    if(state.secureLoading)return '<p role="status">Opening encrypted history…</p>';
    if(state.secureError)return `<p class="vh-error" role="alert">${esc(state.secureError)}</p>`;
    let messages=state.secureMessages;
    if(state.secureThreadRoot)messages=messages.filter(message=>message.id===state.secureThreadRoot||message.threadRootId===state.secureThreadRoot);
    return `<button class="vh-history-button" data-home="secure-older">Load earlier messages</button>${messages.length?messages.map(secureMessageHTML).join(''):'<div class="vh-history-empty"><h2>No messages yet</h2><p>Verify your recipient’s device before exchanging protected messages.</p></div>'}`;
  }
  function composerContextHTML(){const draft=secureDraft();if(!draft?.replyToId)return '';const source=state.secureMessages.find(message=>message.id===draft.replyToId);return `<span>${icon('reply')}Replying to ${esc(source?.sender||'original message')}<small>${esc(source?.type==='deleted'?'Message deleted':source?.text?.slice(0,120)||'Original message not loaded')}</small></span><button class="vh-icon-button" type="button" data-home="secure-cancel-reply" aria-label="Cancel reply">${icon('close')}</button>`;}
  function outboxHTML(){const draft=secureDraft();return (state.secureOutbox||[]).filter(item=>item.roomId===state.secureRoomId&&item.clientId!==draft?.pending?.clientId).map(item=>`<div><span><b>${item.hasAttachment?'Encrypted attachment':'Unconfirmed message'}</b><small>${item.requiresOriginalSession?'Reconnect the original messaging session to retry.':'The server has not confirmed this send.'}</small></span><button class="vh-text-button" data-home="secure-outbox-retry" data-client="${esc(item.clientId)}">Retry</button></div>`).join('');}
  function updateOutbox(){const target=$('home-secure-outbox');if(target)target.innerHTML=outboxHTML();}
  async function retryOutbox(clientId,button){const messenger=state.secure,room=state.secureRoomId,current=guard();if(!messenger?.retryPending||!room||!clientId)return;if(!await checkSession()||!current()||messenger!==state.secure||room!==state.secureRoomId)return;if(button)button.disabled=true;try{await messenger.retryPending(room,clientId);if(!current()||messenger!==state.secure)return;await refreshSecureMessages();announce('The messaging service confirmed the retried send.');}catch(error){if(current())announce(error.message);}finally{if(button?.isConnected)button.disabled=false;}}
  function secureConversation(){
    const room=state.secureRooms.find(item=>item.id===state.secureRoomId),draft=secureDraft();
    return `<header class="vh-page-header vh-conversation-header"><button class="vh-icon-button ${state.secureThreadRoot?'':'vh-mobile-back'}" data-home="${state.secureThreadRoot?'secure-close-thread':'secure-back'}" aria-label="${state.secureThreadRoot?'Back to conversation':'Back to chats'}">${icon('back')}</button><div><span class="vh-eyebrow">${state.secureThreadRoot?'THREAD · ':''}END-TO-END ENCRYPTED</span><h1>${esc(room?.name||'Conversation')}</h1></div><div class="vh-conversation-tools"><button class="vh-icon-button" data-home="search" aria-label="Search conversation">${icon('search')}</button>${state.secure?.getPins?`<button class="vh-icon-button" data-home="secure-pins" aria-label="Pinned messages">${icon('pin')}</button>`:''}${room?.isDirect&&room.memberCount===2&&state.secure?.callsAvailable?.()?`<button class="vh-icon-button" data-home="secure-call-options" aria-label="Start a voice or video call" title="Call">${icon('call')}</button>`:''}<button class="vh-icon-button" data-home="secure-members" aria-label="Encrypted conversation members">${icon('you')}</button><button class="vh-icon-button" data-home="secure-verify" aria-label="Verify messaging devices">${icon('shield')}</button></div></header><div id="home-secure-feed" class="vh-feed" tabindex="0" role="log" aria-live="polite" aria-relevant="additions text" aria-atomic="false" aria-label="Encrypted conversation history">${secureFeedHTML()}</div><button id="home-secure-latest" class="vh-jump-latest" data-home="secure-latest" hidden>New messages · Jump to latest</button><div id="home-composer-context" class="vh-composer-context" ${draft.replyToId?'':'hidden'}>${composerContextHTML()}</div><form data-home-form="secure-message" class="vh-secure-composer"><div class="vh-compose-tools"><button class="vh-icon-button" data-home="secure-attach" type="button" aria-label="Attach an encrypted file">${icon('attach')}</button><button class="vh-icon-button" data-home="voice-note" type="button" aria-label="Record a voice note">${icon('mic')}</button></div><label class="vh-sr-only" for="home-secure-input">Encrypted message</label>${formatTools()}<textarea id="home-secure-input" rows="2" maxlength="4000" placeholder="${state.secureThreadRoot?'Reply in thread…':'Write a message…'}">${esc(draft.text)}</textarea><button class="vh-primary" type="submit" ${draft.busy?'disabled':''}>${draft.busy?'Sending…':icon('arrow')}<span class="vh-sr-only">Send encrypted message</span></button></form><div id="home-secure-outbox" class="vh-outbox">${outboxHTML()}</div><div class="vh-compose-status"><span id="home-secure-status" role="status">${esc(state.secureDraftIssue||draft.error||'Verify recipient devices before sending.')}</span><button class="vh-text-button" data-home="secure-retry" id="home-secure-retry" ${draft.pending&&!draft.busy?'':'hidden'}>Retry unconfirmed message</button></div>`;
  }
  function renderSecureFeed({prepend=false}={}){
    const feed=$('home-secure-feed');updateOutbox();if(!feed)return;
    const html=secureFeedHTML();if(feed.__voidHTML===html)return;feed.__voidHTML=html;
    const atBottom=feed.scrollHeight-feed.clientHeight-feed.scrollTop<80,top=feed.scrollTop,height=feed.scrollHeight,focused=document.activeElement,key=focused?.dataset?.secureAction?{action:focused.dataset.secureAction,id:focused.dataset.event}:null;
    const template=document.createElement('template');template.innerHTML=html;
    if(template.content?.children&&feed.children&&typeof feed.replaceChildren==='function'){
      const old=new Map(Array.from(feed.querySelectorAll('[data-secure-event]')).map(node=>[node.dataset.secureEvent,node]));
      const nodes=Array.from(template.content.children).map(node=>{const id=node.dataset?.secureEvent,previous=id&&old.get(id);
        const dedication=previous?.querySelector?.('.vh-dedication[open]');
        const incoming=dedication&&node.querySelector?.('.vh-dedication');
        if(incoming&&incoming.textContent===dedication.textContent)incoming.open=true;
        if(previous&&previous.outerHTML===node.outerHTML)return previous;return node;});if(typeof feed.insertBefore==='function'){let cursor=feed.firstChild;const keep=new Set(nodes);for(const node of nodes){if(node!==cursor)feed.insertBefore(node,cursor);cursor=node.nextSibling;}for(const node of Array.from(feed.children))if(!keep.has(node))node.remove();}else feed.replaceChildren(...nodes);
    }else feed.innerHTML=html;
    feed.scrollTop=prepend?top+feed.scrollHeight-height:atBottom?feed.scrollHeight:top;
    const latest=$('home-secure-latest');if(latest&&!atBottom&&!prepend)latest.hidden=false;
    if(key)restoreActionFocus(key);
  }
  async function jumpSecure(eventId){
    const current=guard(),messenger=state.secure,roomId=state.secureRoomId;if(!messenger||!roomId)return;
    try{let message=state.secureMessages.find(item=>item.id===eventId);if(!message&&messenger.jumpToEvent)message=await messenger.jumpToEvent(roomId,eventId);if(!current()||messenger!==state.secure)return;if(!message)throw Error('This source is not available on this device.');
      if(message.threadRootId&&state.secureThreadRoot!==message.threadRootId){await openSecureThread(message.threadRootId);if(state.secure!==messenger||state.secureRoomId!==roomId||state.secureThreadRoot!==message.threadRootId)return;}
      if(!state.secureMessages.some(item=>item.id===message.id))state.secureMessages.push(message);state.secureMessages.sort((a,b)=>a.time-b.time);renderSecureFeed();closeDialog();pushRoute('#chats/'+encodeURIComponent(roomId)+'/messages/'+encodeURIComponent(eventId));
      const node=Array.from($('home-secure-feed')?.querySelectorAll?.('[data-secure-event]')||[]).find(item=>item.dataset.secureEvent===eventId);node?.scrollIntoView?.({block:'center',behavior:preferences().reducedMotion?'auto':'smooth'});node?.focus?.({preventScroll:true});
    }catch(error){if(current())announce(error.message);}
  }
  async function openSecureThread(eventId){captureSecureDraft();state.generation++;const source=state.secureMessages.find(item=>item.id===eventId),id=source?.threadRootId||eventId,room=state.secureRoomId,current=guard();await restoreSecureDraft(room,id);if(!current()||room!==state.secureRoomId)return;state.secureThreadRoot=id;render();$('home-secure-input')?.focus();}
  async function closeSecureThread(){captureSecureDraft();state.generation++;const room=state.secureRoomId,current=guard();await restoreSecureDraft(room,null);if(!current())return;state.secureThreadRoot=null;render();$('home-secure-input')?.focus();}
  function updateComposerContext(){const node=$('home-composer-context');if(node){node.innerHTML=composerContextHTML();node.hidden=!secureDraft()?.replyToId;}}
  function secureMore(message){const own=message.sender===state.secureStatus?.userId;showDialog('Message actions','Changes are sent through this conversation’s encrypted service.',`<div class="vh-message-menu">${message.type!=='deleted'?`<button data-secure-action="copy" data-event="${esc(message.id)}">${icon('copy')} Copy text</button><button data-secure-action="save" data-event="${esc(message.id)}">${icon('bookmark')} Save privately</button>`:''}<button data-secure-action="link" data-event="${esc(message.id)}">${icon('copy')} Copy message link</button>${own&&message.type!=='deleted'?`<button data-secure-action="edit" data-event="${esc(message.id)}">${icon('edit')} Edit message</button><button class="vh-danger" data-secure-action="delete" data-event="${esc(message.id)}">${icon('trash')} Delete message</button>`:''}${state.securePermissions?.canPin?`<button data-secure-action="pin" data-event="${esc(message.id)}">${icon('pin')} ${message.pinned?'Unpin':'Pin message'}</button>`:''}</div><p class="vh-error" data-form-error role="alert"></p>`);}
  async function secureAction(action,eventId,button){
    const message=state.secureMessages.find(item=>item.id===eventId),messenger=state.secure,room=state.secureRoomId,current=guard(),dialogTicket=state.dialogGeneration;if(!messenger||!room)return;if(action==='jump')return jumpSecure(eventId);if(!message)return announce('This message is not loaded on this device.');
    if(action==='relight-pager'&&message.giftNote?.phrase){
      if(!button?.animate||document.documentElement.classList?.contains('vh-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
        return announce('The full pager message is visible.');
      button.getAnimations?.().forEach(animation=>animation.cancel());
      button.animate([{backgroundColor:'#d9edac'},{backgroundColor:'#f5ffca',offset:.18},{backgroundColor:'#d9edac'}],{duration:680});
      return;
    }
    if(action==='review-gift-quote'||action==='draft-gift-quote'){
      const note=message.giftNote;
      if(!secureReady()||!note?.message?.trim()||note.thankYou||message.sender===state.secureStatus.userId||message.type!=='text')return;
      if(action==='review-gift-quote')return showDialog('Share dedication on profile?',
        'Saving this text in your bio makes it readable by VOIDLINE and everyone allowed to see your profile details. The original stays in the encrypted chat.',
        `<blockquote class="vh-dedication" dir="auto">${esc(note.message)}</blockquote>
         <p>You can edit the copy and check your audience before saving. The sender, pager phrase and receipt stay private.</p>
         <button class="vh-primary" data-secure-action="draft-gift-quote" data-event="${esc(eventId)}">Add to bio draft</button>
         <button class="vh-secondary" data-home="close-dialog">Keep private</button>`);
      if(!window.VoidProfilesPanel?.draftGiftQuote)return announce('The profile editor is unavailable. Your dedication stays private.');
      return window.VoidProfilesPanel.draftGiftQuote(note.message,()=>current()&&state.secure===messenger&&state.secureRoomId===room&&
        state.secureMessages.find(m=>m.id===eventId)?.giftNote?.message===note.message);
    }
    if(action==='reply'){if(message.type==='deleted')return;secureDraft().replyToId=eventId;persistSecureDraft();updateComposerContext();$('home-secure-input')?.focus();return;}
    if(action==='thread')return openSecureThread(eventId);
    if(action==='more')return secureMore(message);
    if(action==='profile')return window.VoidProfilesPanel?.openProfile?.(message.author_id,true)||announce('Profile details are unavailable.');if(!state.nativeId&&(action==='pin'||action==='bookmark')){
      if(!nativeAllowed())return standardConsent();
      const current=guard(),pin=action==='pin',active=!(pin?message.pinned:message.saved);
      button.disabled=true;
      try{
        const result=await request('/api/live/messages/'+encodeURIComponent(id)+(pin?'/pin':'/save'),{active,acknowledgeStandard:true});
        if(!current()||key!==nativeKey())return;
        if(result.message?.id!==id)throw Error('Message unavailable. Refresh this channel.');
        mergeNative([result.message]);
        const latest=nativeRows().find(row=>row.id===id);
        if(!pin&&latest)latest.saved=result.saved;
        paintNative();announce(pin?(active?'Pinned to channel.':'Unpinned.'):(active?'Saved privately.':'Bookmark removed.'));
      }finally{if(button.isConnected)button.disabled=false;}
      return;
    }
    if(action==='bookmark'){const current=guard(),saved=!message.saved,result=await request('/api/messages/messages/'+encodeURIComponent(id)+'/bookmark',{saved});if(!current()||nativeKey()!==key)return;const latest=nativeRows().find(row=>row.id===id);if(latest&&(Number(result.bookmarkRevision)||0)>=(Number(latest.bookmarkRevision)||0)){latest.saved=result.saved??saved;if(result.bookmarkRevision!==undefined)latest.bookmarkRevision=result.bookmarkRevision;}paintNative();return;}if(action==='copy')return copy(message.text||'','Message copied.');
    if(action==='link')return copy(location.origin+location.pathname+'#chats/'+encodeURIComponent(room)+'/messages/'+encodeURIComponent(eventId),'Message link copied.');
    if(action==='edit'){if(message.sender!==state.secureStatus?.userId)return;showDialog('Edit message','The edited message is encrypted before it is sent.',`<form class="vh-form" data-home-form="secure-edit" data-event="${esc(eventId)}"><label class="vh-field">Message<textarea name="text" rows="5" maxlength="4000" required autofocus>${esc(message.text||'')}</textarea></label>${formError}<button class="vh-primary" type="submit">Save changes</button></form>`);return;}
    if(action==='delete'){if(message.sender!==state.secureStatus?.userId)return;showDialog('Delete this message?','The service will remove its content where supported. Other people may have retained a copy. Replies keep their source reference.',`${formError}<button class="vh-danger" data-secure-action="confirm-delete" data-event="${esc(eventId)}">Delete message</button><button class="vh-secondary" data-home="close-dialog">Keep message</button>`);return;}
    if(action==='react'){showDialog('Add reaction','The reaction is encrypted for this conversation.',`<div class="vh-emoji-picker">${['💜','👍','🔥','👀','✨','😂','🎯','☕'].map(emoji=>`<button data-secure-action="reaction" data-event="${esc(eventId)}" data-emoji="${emoji}" aria-label="React ${emoji}">${emoji}</button>`).join('')}</div>${formError}`);return;}
    if(action==='attachment')return downloadSecureAttachment(message);
    if(state.secureActionBusy)return;state.secureActionBusy=true;if(button)button.disabled=true;
    try{if(action==='confirm-delete')await messenger.deleteMessage(room,eventId);else if(action==='reaction')await messenger.react(room,eventId,button.dataset.emoji,{clientId:crypto.randomUUID(),active:!(message.reactions||[]).find(reaction=>reaction.emoji===button.dataset.emoji)?.mine});else if(action==='pin'){if(!messenger.setPinned)throw Error('Pinning is unavailable for this connection.');await messenger.setPinned(room,eventId,!message.pinned);}else if(action==='save'){if(!messenger.saveMessage)throw Error('Encrypted Saved is unavailable on this connection.');await messenger.saveMessage(room,eventId,{clientId:crypto.randomUUID()});}else return;
      if(!current()||messenger!==state.secure)return;if(dialogTicket===state.dialogGeneration)closeDialog();await refreshSecureMessages();announce(action==='save'?'Saved privately.':action==='pin'?'Pins updated.':'Message updated.');
    }catch(error){if(current())errorNode(error);}finally{state.secureActionBusy=false;if(button?.isConnected)button.disabled=false;}
  }
  async function pinsDialog(){const current=guard(),messenger=state.secure,id=state.secureRoomId;if(!messenger?.getPins||!id)return;const ticket=showDialog('Pinned messages','Pins are visible to conversation members. The message bodies remain encrypted.',`<div id="home-pins" role="status">Loading pins…</div>${formError}`);try{const messages=await messenger.getPins(id);if(!current()||ticket!==state.dialogGeneration)return;const node=$('home-pins');if(node)node.innerHTML=(messages||[]).map(message=>`<button class="vh-search-result" data-secure-action="jump" data-event="${esc(message.id)}"><b>${esc(message.sender||'Message')}</b><p>${esc(message.text||'Message unavailable')}</p></button>`).join('')||'<p>No pinned messages.</p>';}catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}}

  function pickSecureAttachment(){
    if(!state.secure?.sendAttachment)return announce('Encrypted file upload is unavailable for this connection.');
    const account=state.account?.id,room=state.secureRoomId,picker=document.createElement('input');picker.type='file';picker.accept='image/*,audio/*,video/*,application/pdf,text/plain';
    picker.onchange=()=>{const file=picker.files?.[0];if(file&&account===state.account?.id&&room===state.secureRoomId)reviewAttachment(file);};picker.click();
  }
  let reviewedAttachment=null;
  function reviewAttachment(file,{voice=false,durationMs=0}={}){
    if(!file||file.size<=0||file.size>8*1024*1024)return announce('Choose a file between 1 byte and 8 MB.');
    reviewedAttachment={file,voice,durationMs,roomId:state.secureRoomId,threadRootId:state.secureThreadRoot||null,replyToId:secureDraft()?.replyToId||null,accountId:state.account?.id,clientId:crypto.randomUUID()};
    showDialog(voice?'Send voice note':'Send encrypted attachment','The file is encrypted on this device before upload. Its filename and content are included in the encrypted message.',`<div class="vh-attachment-review"><b>${esc(file.name||'Attachment')}</b><p>${Math.ceil(file.size/1024)} KB · ${esc(file.type||'File')}</p><progress id="home-upload-progress" max="100" value="0" aria-label="Upload progress"></progress><p id="home-upload-state" role="status">Ready to upload.</p></div>${formError}<div class="vh-dialog-actions"><button class="vh-primary" data-home="attachment-confirm">Send ${voice?'voice note':'file'}</button><button class="vh-secondary" data-home="attachment-cancel">Cancel upload</button></div>`);
  }
  async function sendReviewedAttachment(button){
    const selected=reviewedAttachment,messenger=state.secure,current=guard(),ticket=state.dialogGeneration;if(!selected||!messenger||selected.accountId!==state.account?.id||selected.roomId!==state.secureRoomId||selected.threadRootId!==(state.secureThreadRoot||null)||state.attachmentUpload)return;
    const abort=new AbortController();state.attachmentUpload=abort;if(button)button.disabled=true;
    try{
      if(!await checkSession()){
        if(current()&&ticket===state.dialogGeneration)errorNode(Error('The upload did not start. Check your connection and retry.'));
        return;
      }
      if(!current()||abort.signal.aborted||ticket!==state.dialogGeneration||selected.roomId!==state.secureRoomId||selected.threadRootId!==(state.secureThreadRoot||null))return;
      const receipt=await messenger.sendAttachment(selected.roomId,selected.file,{clientId:selected.clientId,signal:abort.signal,voice:selected.voice,durationMs:selected.durationMs,replyToId:selected.replyToId,threadRootId:selected.threadRootId,onProgress(progress){if(!current()||ticket!==state.dialogGeneration)return;const loaded=typeof progress==='number'?progress:Number(progress.loaded)||0,total=Number(progress.total)||0,value=typeof progress==='number'?Math.min(100,progress<=1?progress*100:progress):total?loaded/total*100:0;const node=$('home-upload-progress');if(node)node.value=value;const label=$('home-upload-state');if(label)label.textContent=total||typeof progress==='number'?`Uploading encrypted file · ${Math.round(value)}%`:'Uploading encrypted file…';}});
      if(!current()||messenger!==state.secure||abort.signal.aborted)return;if(reviewedAttachment===selected)reviewedAttachment=null;if(ticket===state.dialogGeneration)closeDialog();const draft=secureDraft();if(draft&&draft.replyToId===selected.replyToId){draft.replyToId=null;persistSecureDraft();updateComposerContext();}await refreshSecureMessages();announce(receipt?.storageWarning||'Encrypted attachment saved by the messaging service.');
    }catch(error){if(current()&&ticket===state.dialogGeneration){errorNode(error);const label=$('home-upload-state');if(label)label.textContent='Upload not confirmed. Retry keeps the same message ID.';}}
    finally{if(state.attachmentUpload===abort)state.attachmentUpload=null;if(button?.isConnected)button.disabled=false;}
  }
  async function downloadSecureAttachment(message){
    const messenger=state.secure,current=guard(),room=state.secureRoomId;if(!messenger?.downloadAttachment)return announce('This device cannot download this attachment.');
    const ticket=showDialog('Encrypted attachment','Downloading and decrypting on this device.',`<div id="home-attachment-view" role="status">Loading attachment…</div>${formError}`);
    try{const attachment=await messenger.downloadAttachment(room,message.id);const blob=attachment.blob||attachment;if(!current()||ticket!==state.dialogGeneration||messenger!==state.secure)return;const url=URL.createObjectURL(blob);mediaURLs.add(url);const container=$('home-attachment-view');if(!container)return;const name=attachment.name||message.attachment?.name||'Attachment',type=blob.type||attachment.mime||message.attachment?.mime||'';container.innerHTML=`${type.startsWith('image/')?`<img class="vh-media-preview" src="${url}" alt="${esc(name)}">`:type.startsWith('audio/')?`<audio controls preload="metadata" src="${url}" aria-label="${esc(name)}"></audio>`:type.startsWith('video/')?`<video class="vh-media-preview" controls preload="metadata" src="${url}" aria-label="${esc(name)}"></video>`:'<p>Preview is unavailable for this file type.</p>'}<a class="vh-secondary" href="${url}" download="${esc(name)}">Save ${esc(name)}</a>`;
    }catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}
  }
  function voiceDialog(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return announce('Voice recording is not supported in this browser.');
    showDialog('Record voice note','Your microphone is used only after you choose Start. Review the recording before uploading it as an encrypted attachment.',`<div class="vh-voice-recording"><p id="home-voice-state" role="status">Microphone is off</p><output id="home-voice-time">0:00</output><div id="home-voice-preview"></div></div>${formError}<div class="vh-dialog-actions"><button class="vh-primary" data-home="voice-start">Start recording</button><button class="vh-secondary" data-home="voice-pause" disabled>Pause</button><button class="vh-secondary" data-home="voice-stop" disabled>Stop</button><button class="vh-primary" data-home="voice-use" disabled>Review & send</button><button class="vh-secondary" data-home="close-dialog">Cancel</button></div>`);
  }
  function voiceButton(action,disabled){dialog.querySelector(`[data-home="${action}"]`)?.toggleAttribute?.('disabled',disabled);}
  async function startVoice(){
    if(voiceSession)return;const ticket=state.dialogGeneration,account=state.account?.id,session={ticket,stream:null,recorder:null,chunks:[],seconds:0,timer:0,blob:null,url:null,cancelled:false};voiceSession=session;voiceButton('voice-start',true);
    try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(voiceSession!==session||session.cancelled||ticket!==state.dialogGeneration||account!==state.account?.id){stream.getTracks().forEach(track=>track.stop());return;}session.stream=stream;const recorder=new window.MediaRecorder(stream);session.recorder=recorder;
      recorder.ondataavailable=event=>{if(voiceSession===session&&event.data?.size)session.chunks.push(event.data);};
      recorder.onstop=()=>{stream.getTracks().forEach(track=>track.stop());clearInterval(session.timer);if(voiceSession!==session||session.cancelled)return;session.blob=new Blob(session.chunks,{type:recorder.mimeType||'audio/webm'});if(session.blob.size>8*1024*1024){errorNode(Error('The recording exceeds 8 MB. Record a shorter note.'));return;}session.url=URL.createObjectURL(session.blob);mediaURLs.add(session.url);const preview=$('home-voice-preview');if(preview)preview.innerHTML=`<audio controls preload="metadata" src="${session.url}" aria-label="Review your voice note"></audio>`;const label=$('home-voice-state');if(label)label.textContent='Recording ready for review';voiceButton('voice-use',false);voiceButton('voice-pause',true);voiceButton('voice-stop',true);};
      recorder.start(500);voiceButton('voice-pause',false);voiceButton('voice-stop',false);const label=$('home-voice-state');if(label)label.textContent='Recording';session.timer=setInterval(()=>{if(voiceSession!==session)return;if(recorder.state==='recording')session.seconds++;const time=$('home-voice-time');if(time)time.textContent=Math.floor(session.seconds/60)+':'+String(session.seconds%60).padStart(2,'0');if(session.seconds>=60)stopVoice();},1000);
    }catch(error){if(voiceSession===session){cancelVoice();voiceButton('voice-start',false);errorNode(Error(error.name==='NotAllowedError'?'Microphone permission was denied. You can retry or attach an audio file.':'The microphone could not start. Check your device and retry.'));}}
  }
  function pauseVoice(){const session=voiceSession,recorder=session?.recorder;if(!recorder)return;if(recorder.state==='recording'&&recorder.pause){recorder.pause();const label=$('home-voice-state');if(label)label.textContent='Paused';const button=dialog.querySelector('[data-home="voice-pause"]');if(button)button.textContent='Resume';}else if(recorder.state==='paused'&&recorder.resume){recorder.resume();const label=$('home-voice-state');if(label)label.textContent='Recording';const button=dialog.querySelector('[data-home="voice-pause"]');if(button)button.textContent='Pause';}}
  function stopVoice(){const recorder=voiceSession?.recorder;if(recorder&&recorder.state!=='inactive')recorder.stop();}
  function cancelVoice(){const session=voiceSession;if(!session)return;voiceSession=null;session.cancelled=true;clearInterval(session.timer);try{if(session.recorder&&session.recorder.state!=='inactive')session.recorder.stop();}catch(_){}session.stream?.getTracks?.().forEach(track=>track.stop());}
  function useVoice(){const session=voiceSession;if(!session?.blob)return;const file=new File([session.blob],'voice-note.'+(session.blob.type.includes('ogg')?'ogg':'webm'),{type:session.blob.type});const seconds=session.seconds;reviewAttachment(file,{voice:true,durationMs:seconds*1000});}

  async function sendSecure(retry=false){
    if(!retry&&composingInputs.has($('home-secure-input')))return;
    if(!secureReady()||!state.secureRoomId)return announce('Connect and verify a messaging device before sending.');
    if(state.securePermissions?.canSend===false)return announce('Your current conversation permissions do not allow sending.');
    const messenger=state.secure,id=state.secureRoomId,account=state.account?.id,draft=secureDraft();
    if(draft.busy)return;
    captureSecureDraft();
    const text=retry&&draft.pending?draft.pending.text:draft.text.trim();
    if(!text)return;
    if(text.length>4000)return announce('Use at most 4,000 characters.');
    if(draft.pending&&draft.pending.text!==text){
      draft.error='An earlier message is still unconfirmed. Retry it using the button below; your newer draft will stay here.';
      updateSecureComposer();return;
    }
    // Freeze the message the user chose while allowing the next edit in the input.
    const pending=draft.pending||{text,clientId:crypto.randomUUID(),replyToId:draft.replyToId||null,threadRootId:state.secureThreadRoot||null};
    const sameAccount=()=>messenger===state.secure&&account===state.account?.id;
    const sameComposer=()=>sameAccount()&&id===state.secureRoomId&&state.secureThreadRoot===(pending.threadRootId||null);
    draft.busy=true;draft.error='Checking your session…';updateSecureComposer();
    try{
      if(!await checkSession()||!sameComposer()){
        draft.error='Message was not sent. Check your connection and try again.';return;
      }
      if(!secureReady()||state.securePermissions?.canSend===false){
        draft.error='This conversation is unavailable for sending.';return;
      }
      draft.pending=pending;draft.error='Sending encrypted message…';persistSecureDraft(id,draft);updateSecureComposer();
      const receipt=await messenger.sendText(id,pending.text,{clientId:pending.clientId,replyToId:pending.replyToId,threadRootId:pending.threadRootId});
      if(!sameAccount())return;
      draft.pending=null;
      if(draft.replyToId===pending.replyToId)draft.replyToId=null;
      if(draft.text.trim()===pending.text)draft.text='';
      draft.error=receipt?.storageWarning||'Saved by the messaging server. This does not confirm delivery to another device.';
      persistSecureDraft(id,draft);
      if(sameComposer()){
        const input=$('home-secure-input');if(input&&input.value.trim()===pending.text)input.value='';
        updateComposerContext();await refreshSecureMessages();
      }
    }catch(error){if(sameAccount())draft.error=error.message+' Your text is still here; retry uses the same message ID.';}
    finally{draft.busy=false;if(sameComposer())updateSecureComposer();}
  }
  function updateSecureComposer(){const draft=secureDraft(),status=$('home-secure-status'),form=document.querySelector('[data-home-form="secure-message"]');if(status&&draft)status.textContent=state.secureDraftIssue||draft.error||'Verify recipient devices before sending.';const retry=$('home-secure-retry');if(retry&&draft)retry.hidden=!draft.pending||draft.busy;const button=form?.querySelector('[type="submit"]');if(button&&draft){button.disabled=draft.busy;button.setAttribute('aria-busy',String(draft.busy));}}
  async function secureOlder(button){const messenger=state.secure,id=state.secureRoomId,current=guard(),feed=$('home-secure-feed'),top=feed?.scrollTop||0,height=feed?.scrollHeight||0;if(!messenger||!id)return;try{if(button)button.disabled=true;await messenger.older(id);if(!current()||state.secure!==messenger||id!==state.secureRoomId)return;await refreshSecureMessages({prepend:true});if(!current()||state.secure!==messenger||id!==state.secureRoomId)return;const next=$('home-secure-feed');if(next)next.scrollTop=top+next.scrollHeight-height;}catch(error){if(current())announce(error.message);}finally{if(button?.isConnected)button.disabled=false;}}
  function newSecureRoom({advanced=false}={}){if(!secureReady())return secureConnect();const limit=Math.max(1,(window.VoidSecureMessenger?.limits?.maxParticipants||16)-1);showDialog('Encrypted conversation',advanced?'Advanced: invite exact Matrix identities.':'Choose the Voidline usernames of friends who have enabled encrypted messaging.',`<form class="vh-form" data-home-form="secure-create" data-identities="${advanced?'matrix':'native'}"><label class="vh-field">Conversation title<span>Optional for a direct message</span><input name="name" maxlength="80"></label><label class="vh-field">${advanced?'Matrix identities':'Friend usernames'}<span>Up to ${limit} recipients. Invitations require deliberate acceptance.</span><textarea name="invites" rows="3" placeholder="${advanced?'@friend:example.org':'friend_username'}" required autofocus></textarea></label><label class="vh-check"><input type="checkbox" name="isDirect" checked>Direct message (one recipient)</label>${formError}<button class="vh-primary" type="submit">Create encrypted invitation</button></form>${advanced?'':'<button class="vh-text-button" data-home="new-secure-advanced-room">Advanced: invite a separate Matrix identity</button>'}`);}
  async function createSecureRoom(form,data){const current=guard(),ticket=state.dialogGeneration,messenger=state.secure;if(!messenger||!secureReady())throw Error('Enable encrypted messaging first.');const names=[...new Set(String(data.invites||'').split(/[\s,]+/).filter(Boolean))],limit=window.VoidSecureMessenger?.limits?.maxInvites||15;if(!names.length||names.length>limit)throw Error('Choose between 1 and '+limit+' recipients.');let invites;
    if(form.dataset.identities==='matrix'){if(names.some(id=>!/^@[^:\s]+:[^\s]+$/.test(id)))throw Error('Use exact Matrix identities in the advanced connection.');invites=names;}
    else{const usernames=names.map(name=>name.replace(/^@/,'').toLowerCase());if(usernames.some(name=>!/^[a-z][a-z0-9_]{2,23}$/.test(name)))throw Error('Use exact Voidline friend usernames.');const recipients=await Promise.all(usernames.map(username=>request('/api/encryption/recipient?username='+encodeURIComponent(username))));if(!current()||ticket!==state.dialogGeneration||messenger!==state.secure)return;invites=[...new Set(recipients.map(row=>row.recipient?.matrixUserId))];if(invites.some(id=>typeof id!=='string'||!/^@[^:\s]+:[^\s]+$/.test(id)))throw Error('Each friend must enable encrypted messaging before they can receive an invitation.');}
    const direct=data.isDirect==='on';if(direct&&invites.length!==1)throw Error('A direct message has one recipient. Choose a private group for several friends.');const result=await messenger.createRoom({name:String(data.name||'').trim(),invites,isDirect:direct});if(!current()||ticket!==state.dialogGeneration||messenger!==state.secure)return;closeDialog();await refreshSecureRooms();if(!current())return;const id=typeof result==='string'?result:result.roomId||result.room_id||result.id;if(id)await openSecureRoom(id);}
  async function secureFingerprint(){const current=guard(),messenger=state.secure;if(!messenger)return secureConnect();const fingerprint=await messenger.fingerprint();if(!current()||messenger!==state.secure)return;showDialog('This messaging device.','Compare this public identity fingerprint over a channel you trust. It is not a recovery secret.',`<div class="vh-note"><b>${esc(fingerprint.userId)}</b><p>Device ${esc(fingerprint.deviceId)}</p><p class="vh-fingerprint">${esc(fingerprint.ed25519)}</p></div><button class="vh-secondary" data-home="secure-verify">Verify another device</button>`);}
  async function secureRoomMembers(){const messenger=state.secure,current=guard(),roomId=state.secureRoomId;if(!messenger?.roomMembers||!roomId)return announce('Open an encrypted conversation before managing its members.');const ticket=showDialog('Encrypted conversation members','Membership controls future access; it cannot erase earlier plaintext or keys held by removed participants.',`<div id="home-encrypted-members" role="status">Loading current membership…</div>${formError}`);try{const result=await messenger.roomMembers(roomId);if(!current()||messenger!==state.secure||roomId!==state.secureRoomId||ticket!==state.dialogGeneration)return;const node=$('home-encrypted-members');if(!node)return;node.innerHTML=(result.truncated?`<p class="vh-note">${Number(result.memberCount)||0} joined members and ${Number(result.invitationCount)||0} pending invitations. This view is limited; the service retains the complete membership. Posting may remain restricted while the supported participant limit is exceeded.</p>`:'')+(result.members||[]).map(member=>`<article class="vh-list-row"><div><b>${esc(member.name||member.userId)}${member.current?' · you':''}</b><small>${esc(member.userId)}</small></div>${member.canRemove?`<button class="vh-danger" data-home="secure-remove-member" data-user="${esc(member.userId)}" data-name="${esc(member.name||member.userId)}">Remove</button>`:''}</article>`).join('')+(result.invitations||[]).map(invite=>`<article class="vh-list-row"><div><b>${esc(invite.name||invite.userId)}</b><small>Invitation pending · ${esc(invite.userId)}</small></div>${invite.canCancel?`<button class="vh-secondary" data-home="secure-cancel-invite" data-user="${esc(invite.userId)}">Cancel invitation</button>`:''}</article>`).join('');if(result.canInvite&&messenger.inviteParticipant)node.insertAdjacentHTML('beforeend',`<form class="vh-form vh-group-form" data-home-form="secure-invite-member" data-room="${esc(roomId)}"><label class="vh-field">Invite a friend<input name="username" placeholder="friend_username" maxlength="24" required></label><p class="vh-note">Only a friend with enabled encrypted messaging can be invited. Earlier history follows the service's joined-only policy. A new invitation requires acceptance and device verification.</p>${formError}<button class="vh-secondary" type="submit">Send encrypted invitation</button></form>`);if(result.canLeave)node.insertAdjacentHTML('beforeend','<button class="vh-danger" data-home="secure-leave-room">Leave encrypted conversation</button>');}catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}}
  function secureMemberConfirmation(action,button){if(!state.secureRoomId)return;showDialog(action==='leave'?'Leave this encrypted conversation?':action==='cancel'?'Cancel this encrypted invitation?':'Remove '+(button?.dataset?.name||'this participant')+'?',action==='leave'?'You lose ongoing membership. Other participants may retain previous messages and keys.':'The encrypted service must confirm this membership change. Previous plaintext and keys cannot be erased remotely.',`<form data-home-form="secure-member-${action}" data-room="${esc(state.secureRoomId)}" data-user="${esc(button?.dataset?.user||'')}">${formError}<button class="vh-danger" type="submit">${action==='leave'?'Leave conversation':action==='cancel'?'Cancel invitation':'Remove participant'}</button><button class="vh-secondary" type="button" data-home="secure-members">Keep membership</button></form>`);}
  async function mutateSecureMembership(form,data,action){const messenger=state.secure,current=guard(),roomId=state.secureRoomId,ticket=state.dialogGeneration;if(!messenger||form.dataset.room!==roomId)throw Error('Reopen the current encrypted conversation controls.');if(action==='invite'){const username=String(data.username||'').replace(/^@/,'').toLowerCase();if(!/^[a-z][a-z0-9_]{2,23}$/.test(username))throw Error('Use an exact friend username.');const result=await request('/api/encryption/recipient?username='+encodeURIComponent(username));if(!current()||ticket!==state.dialogGeneration||messenger!==state.secure)return;await messenger.inviteParticipant(roomId,result.recipient.matrixUserId);}else if(action==='remove')await messenger.removeParticipant(roomId,form.dataset.user,{reason:'Removed by an authorized group member'});else if(action==='cancel')await messenger.cancelInvitation(roomId,form.dataset.user);else if(action==='leave')await messenger.leaveRoom(roomId);if(!current()||messenger!==state.secure||ticket!==state.dialogGeneration)return;if(action==='leave'){closeDialog();captureSecureDraft();state.secureRoomId=null;state.secureThreadRoot=null;state.secureMessages=[];await refreshSecureRooms();render();pushRoute('#chats');announce('You left the encrypted conversation. Earlier copies held by participants remain.');}else await secureRoomMembers();}
  async function secureDevices(userId){
    const current=guard(),messenger=state.secure;if(!messenger)return secureConnect();const ticket=showDialog('Devices and encryption','Account sessions and messaging devices are separate. Verification identifies a device; revocation stops that messaging session after the service confirms it.',`<form class="vh-form" data-home-form="secure-device-search"><label class="vh-field">Friend username<input name="username" placeholder="friend_username" maxlength="24" autocomplete="off"></label><button class="vh-secondary" type="submit">View friend's devices</button></form>${state.verification?'<button class="vh-primary" data-home="secure-review-verification">Review pending device verification</button>':''}<div id="home-secure-recovery-state" role="status"></div><div id="home-secure-devices" role="status">Loading messaging devices…</div>${formError}`);
    try{const [devices,recovery]=await Promise.all([messenger.devices(typeof userId==='string'?userId:undefined),messenger.securityStatus?messenger.securityStatus():null]);if(!current()||ticket!==state.dialogGeneration||messenger!==state.secure)return;const own=messenger.status?.().userId||state.secureStatus?.userId,node=$('home-secure-devices');if(node)node.innerHTML=devices.map(device=>`<article class="vh-list-row"><div><b>${esc(device.name||'Messaging device')}${device.current?' · this device':''}</b><p>${device.verified?'Verified identity':'Not yet verified'}${device.lastSeenAt?' · last active '+esc(time(device.lastSeenAt)):''}</p><details><summary>Technical device identity</summary><code>${esc(device.userId)} / ${esc(device.deviceId)}</code></details></div>${!device.verified?`<button class="vh-primary" data-home="secure-request-verification" data-user="${esc(device.userId)}" data-device="${device.current?'':esc(device.deviceId)}">Start verification</button><button class="vh-secondary" data-verify-user="${esc(device.userId)}" data-verify-device="${esc(device.deviceId)}">Compare fingerprint</button>`:''}${!device.current&&device.userId===own?`<button class="vh-danger" data-home="secure-revoke-device" data-device="${esc(device.deviceId)}" data-name="${esc(device.name||device.deviceId)}">Revoke device</button>`:''}</article>`).join('')+'<div class="vh-dialog-actions"><button class="vh-secondary" data-home="secure-fingerprint">This device fingerprint</button><button class="vh-secondary" data-home="secure-invitations">Encrypted invitations</button><button class="vh-secondary" data-home="secure-members">Conversation members</button><button class="vh-danger" data-home="secure-disconnect-confirm">Sign out of encrypted messaging</button></div>';
      const summary=$('home-secure-recovery-state');if(summary)summary.innerHTML=recovery?`<section class="vh-note"><b>${recovery.recoveryVerified?'Recovery verified for this backup':recovery.backupEnabled?'Key backup enabled · recovery not yet verified':'Recovery needs setup'}</b><p>Secret storage: ${recovery.secretStorageReady?'ready':'not ready'} · Signing identity: ${recovery.crossSigningReady?'ready':'not ready'} · Backup: ${recovery.backupEnabled?'enabled':'not enabled'}</p><p>Current stage: ${esc(String(recovery.recoveryStage||'not-started').replace(/-/g,' '))}. Enabling a backup is separate from proving recovery on another device.</p><button class="vh-secondary" data-home="secure-recovery">${recovery.canResume?'Resume recovery setup':'Review recovery setup'}</button><button class="vh-secondary" data-home="secure-restore">Restore using recovery key</button></section>`:'<p class="vh-note">Recovery status is unavailable on this connection.</p>';
    }catch(error){if(current()&&ticket===state.dialogGeneration)errorNode(error);}
  }
  async function searchEncryptedDevices(data){let userId;if(data.username){const username=String(data.username).replace(/^@/,'').toLowerCase();if(!/^[a-z][a-z0-9_]{2,23}$/.test(username))throw Error('Use an exact Voidline friend username.');if(username===state.account?.username)userId=state.secure?.status?.().userId;else{const current=guard(),ticket=state.dialogGeneration,result=await request('/api/encryption/recipient?username='+encodeURIComponent(username));if(!current()||ticket!==state.dialogGeneration)return;userId=result.recipient?.matrixUserId;}}else if(data.userId){if(!/^@[^:\s]+:[^\s]+$/.test(data.userId))throw Error('Enter a valid messaging identity.');userId=data.userId;}await secureDevices(userId);}
  async function requestSecureVerification(button){const messenger=state.secure,current=guard();if(!messenger?.requestVerification)throw Error('This encrypted connection does not support interactive verification.');const result=await messenger.requestVerification(button?.dataset?.user||undefined,button?.dataset?.device||undefined);if(!current()||messenger!==state.secure)return;if(result?.id){state.verification=result;verificationDialog(result);}announce('Verification requested. Compare the supported symbols or numbers with the intended person on a trusted channel.');}
  function secureFlow(){const messenger=state.secure,current=guard();return {messenger,current:()=>current()&&state.secure===messenger,ticket:state.dialogGeneration};}
  function providerAuthentication(payload,flow){
    if(!flow.current()||flow.ticket!==state.dialogGeneration)return Promise.resolve(null);const home=state.enrollmentConfig?.homeserver||matrixConfig().homeserver,links=(payload.fallbacks||[]).filter(item=>{try{const url=new URL(item.url);return url.protocol==='https:'&&url.origin===new URL(home).origin;}catch(_){return false;}});
    if(!links.length){flow.ticket=showDialog('Messaging service verification needed','The provider requires an authentication step this connection cannot complete here. Existing recovery state and keys have not been reset.','<p class="vh-note">Use the configured service’s supported verification flow, then resume this action. A Voidline password is not a substitute for unsupported messaging-service authentication.</p><button class="vh-secondary" data-home="close-dialog">Keep existing setup</button>');return Promise.resolve(null);}
    return new Promise(resolve=>{flow.ticket=showDialog('Confirm with your messaging service','Open the service’s secure verification page. After it confirms your identity, return here and continue. The service must still validate the result.',`${links.map(link=>`<a class="vh-primary" target="_blank" rel="noopener noreferrer" href="${esc(link.url)}">Open provider verification</a>`).join('')}<div class="vh-dialog-actions"><button class="vh-primary" data-home="secure-provider-complete">I completed provider verification</button><button class="vh-secondary" data-home="secure-provider-cancel">Cancel this step</button></div>`);secureProviderAuth={resolve,session:payload.challenge?.session,flow};});
  }
  function completeProviderAuthentication(confirmed){const pending=secureProviderAuth;if(!pending)return;secureProviderAuth=null;const valid=pending.flow.current()&&pending.flow.ticket===state.dialogGeneration;closeDialog();pending.flow.ticket=state.dialogGeneration;pending.resolve(valid&&confirmed?{session:pending.session}:null);}
  function revokeSecureDevice(button){const id=button?.dataset?.device;if(!id)return;showDialog('Revoke '+(button.dataset.name||'this messaging device')+'?','The encrypted service must confirm revocation. Local keys already held by a device cannot be erased remotely, and account sessions are separate.',`<form data-home-form="secure-device-revoke" data-device="${esc(id)}">${formError}<button class="vh-danger" type="submit">Revoke messaging device</button><button class="vh-secondary" type="button" data-home="secure-verify">Cancel</button></form>`);}
  async function confirmSecureDeviceRevocation(form){const flow=secureFlow(),deviceId=form.dataset.device;if(!flow.messenger?.revokeDevice)throw Error('This connection cannot revoke messaging devices.');const result=await flow.messenger.revokeDevice(deviceId,{authenticate:payload=>providerAuthentication(payload,flow)});if(!flow.current())return;if(result?.revoked!==true)throw Error('The messaging service did not confirm device revocation.');announce('Messaging device revoked by the service. Future sessions must synchronize before relying on changed key access.');if(flow.ticket===state.dialogGeneration)await secureDevices();}
  function compareDevice(userId,deviceId){showDialog('Compare the public fingerprint.','Ask the person to show their device’s Ed25519 fingerprint using a trusted channel. Paste the exact value only after comparison.',`<form class="vh-form" data-home-form="secure-fingerprint"><input type="hidden" name="userId" value="${esc(userId)}"><input type="hidden" name="deviceId" value="${esc(deviceId)}"><label class="vh-field">Expected fingerprint<input name="fingerprint" required autocomplete="off" spellcheck="false" autofocus></label><p>${esc(userId)} / ${esc(deviceId)}</p>${formError}<button class="vh-primary" type="submit">Verify exact fingerprint</button></form>`);}
  async function verifySecureFingerprint(data){const current=guard(),messenger=state.secure,ticket=state.dialogGeneration;if(!messenger)throw Error('Connect your messaging device first.');await messenger.verifyFingerprint(data.userId,data.deviceId,data.fingerprint);if(current()&&messenger===state.secure){if(ticket===state.dialogGeneration)closeDialog();announce('Device fingerprint matched and was verified.');}}
  function receiveSecureVerification(event){const owned=dialog?.open&&verificationDialogTicket===state.dialogGeneration&&state.verification?.id===event.id;state.verification=event;if(owned)verificationDialog(event);else{announce('A messaging-device verification request is waiting. Review it in Devices and encryption.');refreshChrome();}}
  function verificationDialog(event){state.verification=event;verificationDialogTicket=showDialog('Verify a messaging device.',`Compare with ${event.userId} on the other device.`,`${event.error?`<p class="vh-error">${esc(event.error)}</p>`:''}${event.emoji?`<p class="vh-verification-emoji">${event.emoji.map(([symbol,name])=>`<span>${esc(symbol)}<small>${esc(name)}</small></span>`).join('')}</p>`:''}${event.decimal?`<p class="vh-fingerprint">${event.decimal.map(esc).join(' · ')}</p>`:''}<p>State: ${esc(event.phase)}</p>${event.canAccept?'<button class="vh-primary" data-home-verification="accept">Accept verification</button>':''}${event.canStart?'<button class="vh-primary" data-home-verification="start">Start comparison</button>':''}${event.emoji||event.decimal?'<button class="vh-primary" data-home-verification="match">They match</button><button class="vh-danger" data-home-verification="mismatch">They do not match</button>':''}`);}
  async function verificationAction(action){const event=state.verification,messenger=state.secure;if(!event||!messenger)return;try{if(action==='accept')await messenger.acceptVerification(event.id);if(action==='start')await messenger.startVerification(event.id);if(action==='match'||action==='mismatch')await messenger.confirmVerification(event.id,action==='match');}catch(error){errorNode(error);}}
  let recoveryAcknowledgement=null;
  async function setupRecovery(){
    const flow=secureFlow(),messenger=flow.messenger;if(!messenger)return secureConnect();flow.ticket=showDialog('Encryption recovery','Recovery setup can resume after interruptions. It never resets an existing identity or backup to clear an error.',`<p id="home-recovery-progress" role="status">Inspecting existing recovery state…</p>${formError}`);
    try{const result=await messenger.setupRecovery({onProgress(progress){if(!flow.current()||flow.ticket!==state.dialogGeneration)return;const node=$('home-recovery-progress');if(node)node.textContent='Completed stage: '+String(progress.stage||'not-started').replace(/-/g,' ');},authenticate:payload=>providerAuthentication(payload,flow),onRecoveryKey:encoded=>new Promise(resolve=>{if(!flow.current()||flow.ticket!==state.dialogGeneration)return resolve(false);flow.ticket=showDialog('Keep your message recovery key','Save this secret privately before continuing. Your account password and the independent local Saved vault cannot replace it.',`<label class="vh-field">Recovery key<textarea readonly spellcheck="false" rows="3">${esc(encoded)}</textarea></label><p id="home-recovery-progress" role="status">Recovery key awaits your saved-key acknowledgment.</p><p class="vh-note">Losing all trusted devices and this recovery key can make old encrypted history unrecoverable. The server cannot reveal this key later.</p><button class="vh-primary" data-home-recovery="saved">I saved the recovery key safely</button><button class="vh-secondary" data-home-recovery="cancel">Cancel setup</button>`);recoveryAcknowledgement=resolve;recoveryAcknowledgement.flow=flow;})});
      if(!flow.current())return;const complete=result?.ready&&result?.crossSigningReady;
      if(flow.ticket===state.dialogGeneration)showDialog(complete?'Recovery setup ready':'Recovery setup incomplete',complete?'Secret storage, signing and backup are configured. A restore on another controlled device is still required to verify recovery.':'Existing authorized steps are preserved. Resume the missing steps without resetting keys.',`<p>${result?.recoveryVerified?'Recovery was verified for the current key and backup.':'Recovery has not yet been verified by restoring this backup.'}</p><button class="vh-primary" data-home="secure-verify">Review devices and recovery</button><button class="vh-secondary" data-home="secure-restore">Restore with a recovery key</button>`);else announce(complete?'Recovery setup completed; review its verification status in Devices and encryption.':'Recovery remains incomplete and can be resumed.');
    }catch(error){if(!flow.current())return;if(flow.ticket===state.dialogGeneration)showDialog('Recovery setup paused','Previously completed steps and existing keys are preserved.',`<p class="vh-error">${esc(error.message)}</p><button class="vh-primary" data-home="secure-recovery">Resume setup</button><button class="vh-secondary" data-home="secure-restore">Use an existing recovery key</button>`);else announce('Recovery setup paused. Open Devices and encryption to resume safely.');}
  }
  function restoreRecovery(){if(!state.secure)return secureConnect();showDialog('Restore message keys.','Your account password cannot restore these keys. Use only your own Matrix recovery secret.',`<form class="vh-form" data-home-form="secure-restore"><label class="vh-field">Recovery secret<textarea name="recoveryKey" required rows="3" autocomplete="off" spellcheck="false" autofocus></textarea></label>${formError}<button class="vh-primary" type="submit">Restore encrypted backup</button></form>`);}
  async function restoreSecureRecovery(data){const messenger=state.secure,account=state.account?.id,ticket=state.dialogGeneration;if(!messenger)throw Error('Enable encrypted messaging first.');try{await messenger.restoreRecovery(data.recoveryKey);if(state.secure===messenger&&state.account?.id===account){if(ticket===state.dialogGeneration)closeDialog();announce('The SDK restored and verified the current message-key backup. Account and local Saved recovery remain separate.');if(ticket===state.dialogGeneration||!dialog?.open)await refreshSecureMessages();}}finally{data.recoveryKey='';}}
  async function disconnectSecure(revokeSession=true){
    captureSecureDraft();secureConnectionMarker=null;const messenger=state.secure,account=state.account?.id,ticket=state.dialogGeneration;if(!messenger)return {locked:true,revocation:'not-requested'};state.secure=null;state.secureStatus=null;state.secureRooms=[];state.secureInvitations=[];state.secureRoomId=null;state.secureThreadRoot=null;state.secureMessages=[];state.secureOutbox=[];state.securePermissions={};state.secureDraftIssue='';state.secureDrafts.clear();state.verification=null;if(recoveryAcknowledgement){recoveryAcknowledgement(false);recoveryAcknowledgement=null;}if(secureProviderAuth){secureProviderAuth.resolve(null);secureProviderAuth=null;}if(state.account)render();let result;
    try{result=await messenger.disconnect({revokeSession});}catch(_){result={locked:true,revocation:revokeSession?'unknown':'not-requested'};}
    if(state.account?.id!==account)return result;
    if(revokeSession){if(result?.revocation==='confirmed')announce('Encrypted messaging is locked here and the service confirmed session revocation.');else if(ticket!==state.dialogGeneration)announce('Encrypted messaging is locked here. Remote session revocation is unconfirmed; review Devices and encryption.');else showDialog('Encrypted messaging locked here','The service has not confirmed that its remote session was revoked.',`<p class="vh-note">Status: ${esc(result?.revocation||'unknown')}. Reconnect only to retry sign-out, or revoke this messaging device from another trusted device. No usable token was placed in an unprotected retry queue.</p><button class="vh-primary" data-home="secure-connect">Review encrypted connection</button><button class="vh-secondary" data-home="close-dialog">Keep this browser locked</button>`);}
    return result;
  }
  async function checkSession(){if(!state.account||document.hidden||state.credentialsBusy)return false;const account=state.account.id,current=guard();try{const data=await request('/api/auth/session');if(!current())return false;if(data.account?.id!==account){lock();await boot();return false;}state.csrf=data.csrfToken;state.session=data.session;state.authentication=data.authentication||state.authentication;return true;}catch(_){return false;}}

  async function restoreBrowserRoute(){
    if(signupLinkPresent()||resetLinkPresent()){
      if(state.account)authLinkPrompt();
      else if(state.phase==='welcome'&&!state.authBusy){
        if(signupLinkPresent())await inspectSignup();else authView('login');
      }
      return;
    }
    if(state.phase==='welcome'&&!state.authBusy&&root.querySelector?.('[data-home="auth-cancel-reset"]'))return authView('login');
    if(state.phase!=='ready')return;closeDialog(false);restoringRoute=true;const serial=resumeSerial+1;try{await resume();}finally{if(serial===resumeSerial)restoringRoute=false;}}
  function init(){root=$('home-root');if(!root){root=document.createElement('div');root.id='home-root';document.body.appendChild(root);}root.className='vh-app';dialog=$('home-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='home-dialog';dialog.className='vh-dialog';document.body.appendChild(dialog);}const announcer=document.createElement('div');announcer.id='home-announcer';announcer.className='vh-sr-only';announcer.setAttribute('role','status');document.body.appendChild(announcer);const toast=document.createElement('div');toast.id='home-toast';toast.className='vh-toast';toast.hidden=true;toast.setAttribute('aria-hidden','true');document.body.appendChild(toast);
    document.addEventListener('click',event=>{
      const spoiler=event.target.closest?.('.vh-spoiler');
      if(spoiler){
        const reveal=spoiler.getAttribute('aria-expanded')!=='true';
        spoiler.setAttribute('aria-expanded',String(reveal));
        spoiler.firstElementChild.hidden=reveal;
        spoiler.lastElementChild.hidden=!reveal;
      }
      const tools=document.querySelector?.('.vh-format[open]');
      if(!tools)return;
      const button=event.target.closest?.('[data-format],[data-insert]');
      if(button&&tools.contains(button)){
        tools.open=false;
        insertFormat(tools.closest('form').querySelector('textarea'),button.dataset.format,button.dataset.insert);
      }else if(!tools.contains(event.target))tools.open=false;
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        const tools=document.querySelector?.('.vh-format[open]');
        if(tools){event.preventDefault();event.stopImmediatePropagation();tools.open=false;tools.querySelector('summary').focus();}
      }
      if((event.ctrlKey||event.metaKey)&&!event.altKey&&!event.isComposing&&['home-native-input','home-secure-input'].includes(event.target.id)){
        const index=['b','i'].indexOf(event.key.toLowerCase());
        if(index>=0){event.preventDefault();insertFormat(event.target,index);}
      }
    });
    document.addEventListener('dblclick',event=>{
      if(state.account&&event.target.closest?.('.vh-sidebar-resize'))saveSidebarWidth(288);
    });
    document.addEventListener('pointerdown',event=>{const handle=event.target.closest?.('.vh-sidebar-resize');if(!handle||event.button!==0||!state.account)return;event.preventDefault();const accountId=state.account.id,start=event.clientX,width=sidebarWidth();handle.setPointerCapture?.(event.pointerId);const move=next=>{if(state.account?.id===accountId)applySidebarWidth(width+next.clientX-start);};const finish=next=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);if(state.account?.id===accountId)saveSidebarWidth(width+next.clientX-start);};handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);});
    document.addEventListener('toggle',event=>{if(event.target.matches?.('.vh-native-more')&&event.target.open)dismissNativeMenus({except:event.target});},true);
    document.addEventListener('click',event=>{nativeMenuClick(event);touchMessageActions(event);const button=event.target.closest('button,a');if(!button)return;if(button.matches?.('.vh-skip-link')){event.preventDefault();$('home-main')?.focus();return;}if(button.dataset.nativeAction){event.preventDefault();Promise.resolve(nativeAction(button.dataset.nativeAction,button.dataset.event,button)).catch(error=>announce(error.message));}else if(button.dataset.secureAction){event.preventDefault();Promise.resolve(secureAction(button.dataset.secureAction,button.dataset.event,button)).catch(error=>announce(error.message));}else if(button.dataset.home){event.preventDefault();Promise.resolve(action(button.dataset.home,button)).catch(error=>announce(error.message));}else if(button.dataset.homeNative){event.preventDefault();closeDialog();openNativeConversation(button.dataset.homeNative).catch(error=>announce(error.message));}else if(button.dataset.homeRoom){event.preventDefault();closeDialog();openSecureRoom(button.dataset.homeRoom);}else if(button.dataset.homeCommunity){event.preventDefault();closeDialog();openCommunity(button.dataset.homeCommunity,null,true);}else if(button.dataset.homeChannel){event.preventDefault();closeDialog();openChannel(button.dataset.homeChannel);}else if(button.dataset.verifyUser){event.preventDefault();compareDevice(button.dataset.verifyUser,button.dataset.verifyDevice);}else if(button.dataset.homeVerification){event.preventDefault();verificationAction(button.dataset.homeVerification);}else if(button.dataset.homeRecovery){event.preventDefault();const resolve=recoveryAcknowledgement;recoveryAcknowledgement=null;if(resolve?.flow&&resolve.flow.ticket===state.dialogGeneration)resolve.flow.ticket=state.dialogGeneration+1;resolve?.(button.dataset.homeRecovery==='saved');closeDialog();}else if(button.dataset.homeRevoke){event.preventDefault();revoke(button.dataset.homeRevoke);}});
    document.addEventListener('submit',event=>{if(!event.target.dataset.homeForm)return;event.preventDefault();submit(event.target,event.submitter);});
    document.addEventListener('input',event=>{passwordInputChanged(event.target);if(event.target.name==='username')checkHandle(event.target);
      if(event.target.name==='email'&&event.target.form?.dataset.linkSent){
        const form=event.target.form;
        delete form.dataset.linkSent;delete form.dataset.resendAt;
        form.querySelector('[type=submit]').textContent='Send verification link';
        form.querySelector('[data-form-error]').textContent='';
      }
      if(event.target.id==='home-native-input')captureNativeDraft();if(event.target.id==='home-search')searchResults(event.target.value);if(event.target.id==='home-secure-input')captureSecureDraft();});
    document.addEventListener('change',event=>passwordInputChanged(event.target));
    document.addEventListener('focusin',event=>passwordInputChanged(event.target,{edited:false}));
    document.addEventListener('focusout',event=>{const input=event.target;if(input.dataset?.passwordMode&&(input.value||input.dataset.passwordValidated))updatePasswordFeedback(input,{validate:true});});
    document.addEventListener('invalid',event=>{
      const input=event.target;if(!input.dataset?.passwordMode)return;
      event.preventDefault();updatePasswordFeedback(input,{validate:true});
      if(input.form?.querySelector(':invalid')===input)input.focus();
    },true);
    document.addEventListener('compositionstart',event=>{
      if(event.target.id==='home-native-input'||event.target.id==='home-secure-input')composingInputs.add(event.target);
    });
    document.addEventListener('compositionend',event=>composingInputs.delete(event.target));
    document.addEventListener('keydown',event=>{
      if(event.defaultPrevented)return;
      if(event.key==='Escape'&&!dialog?.open&&dismissNativeMenus({restoreFocus:true})){event.preventDefault();return;}
      if(event.target.classList?.contains?.('vh-sidebar-resize')&&['ArrowLeft','ArrowRight','Home','End','Enter'].includes(event.key)){event.preventDefault();const width=event.key==='Enter'?288:event.key==='Home'?260:event.key==='End'?320:sidebarWidth()+(event.key==='ArrowLeft'?-10:10);saveSidebarWidth(width);return;}
      const native=event.target.id==='home-native-input',secure=event.target.id==='home-secure-input';
      if((native||secure)&&event.key==='Enter'&&!event.isComposing&&event.keyCode!==229&&!composingInputs.has(event.target)){
        let touchKeyboard=false;try{touchKeyboard=!!window.matchMedia?.('(pointer: coarse)')?.matches&&!!window.matchMedia?.('(hover: none)')?.matches;}catch{}
        // Touch keyboards keep Return for new lines. Attached keyboards can
        // send with Ctrl/Cmd+Enter; desktop Enter keeps its familiar behavior.
        if(event.shiftKey||event.altKey||touchKeyboard&&!event.ctrlKey&&!event.metaKey)return;
        event.preventDefault();if(native)sendNative();else sendSecure();return;
      }
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&state.account&&state.phase==='ready'){event.preventDefault();Promise.resolve(action('search')).catch(error=>announce(error.message));}
    });
    dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
    window.addEventListener('voidline:activity',event=>{receiveAccountActivity(event).catch(()=>{});});
    window.addEventListener('hashchange',restoreBrowserRoute);window.addEventListener('popstate',restoreBrowserRoute);
    window.addEventListener('storage',event=>{
      if(state.account && (event.key===null || event.key==='voidline.preferences.v1.'+state.account.id)) applyPreferences();
    });
    let identityPolicy='';window.addEventListener('voidline:theme',()=>{const viewer=window.VoidTheme?.state?.()||{},policy=String(!!viewer.simpleProfiles)+':'+String(!!viewer.effectiveHighContrast);if(policy===identityPolicy)return;identityPolicy=policy;if(state.phase==='ready'){if(nativeKey())paintNative();refreshChrome();}});
    window.addEventListener('pageshow',event=>{
      if(!event.persisted)return checkSession();
      // A BFCache restore must validate the cookie before displaying account content.
      if(state.account)suspendedSession={accountId:state.account.id,sessionId:state.session?.id};
      lock({suspend:true});return boot();
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession();});
    setInterval(checkSession,30000);setInterval(nativeTick,5000);
    window.addEventListener('beforeunload',event=>{captureNativeDraft();captureSecureDraft();if([...state.secureDrafts.values()].some(d=>d.text||d.pending)){event.preventDefault();event.returnValue='';}});
    window.addEventListener('pagehide',()=>{captureNativeDraft();nativeRealtimeScope='';nativeRealtime?.stop();nativeRealtime=null;cancelVoice();state.attachmentUpload?.abort();for(const url of mediaURLs)URL.revokeObjectURL(url);mediaURLs.clear();state.generation++;state.dialogGeneration++;});
    try{sessionEvents=new BroadcastChannel('voidline.account.session.v1');sessionEvents.onmessage=event=>{if(event.data?.type!=='signed-out')return;
      if(event.data.accountId===suspendedSession?.accountId)resolveSuspendedSession(null);
      if(event.data.accountId===expiredDraft?.accountId)expiredDraft=null;
      if(event.data.accountId===state.account?.id){lock();state.phase='welcome';render();announce('Signed out in another tab. Account content is locked.');}};}catch(_){/* periodic validation still revokes local access */}
    const bridge={reload:boot,loadFeature,state,openPage,refreshPage,request,guard,showDialog,closeDialog,esc,icon,announce,render,navigate,getConversationTargets,getConversationFilter:currentFilter,getSecureTimeline:()=>state.secureMessages,getSecureClient:()=>state.secure,loadSecureModule:loadSecure,newNativeConversation,openNativeConversation,markNativeRead,refreshNativeConversations,onConversationFilterChange,refreshChrome,passkeyStepUp,reauthenticate,formatText,refreshCommunities,registerExtension(module){if(extensions.includes(module))return;extensions.push(module);module.init?.(window.VoidHome);if(state.account)module.onAccount?.(state.account);if(state.phase==='ready')render();}};window.VoidHome=Object.freeze(bridge);window.dispatchEvent?.(new Event('voidline:home-ready'));boot();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
