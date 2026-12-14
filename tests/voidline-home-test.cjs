'use strict';
// The real production entry with isolated transport and a deliberately small DOM.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const {IDBFactory}=require('fake-indexeddb');
const source=fs.readFileSync(path.join(__dirname,'../dist/home.js'),'utf8');
const tests=[],test=(name,run)=>tests.push([name,run]);
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
async function until(predicate){for(let i=0;i<100&&!predicate();i++)await new Promise(resolve=>setImmediate(resolve));assert.ok(predicate(),'asynchronous IndexedDB/transport condition completed');}
const skippedMigration=async()=>({skipped:true,commit:async()=>{},abort:async()=>{},retain:async()=>{}});
function client(options={}){
 const nodes=new Map(),calls=[],listeners=new Map(),windowListeners=new Map(),scripts=[];let storageReads=0;
 function node(tag='div'){let id='',html='';const n={tagName:tag.toUpperCase(),dataset:{},style:{setProperty(){}},isConnected:true,open:false,scrollTop:0,scrollLeft:0,scrollHeight:1200,clientHeight:500,value:'',textContent:'',children:[],eventHandlers:new Map(),className:'',classList:{add(){},remove(){},toggle(){}},setAttribute(name,value){this[name]=value;},removeAttribute(name){delete this[name];},appendChild(child){this.children.push(child);if(child.tagName==='SCRIPT')scripts.push(child);},append(...children){children.forEach(c=>this.appendChild(c));},remove(){this.isConnected=false;},addEventListener(name,fn,options){if(!this.eventHandlers.has(name))this.eventHandlers.set(name,[]);this.eventHandlers.get(name).push({fn,options});},emit(name,event={}){for(const handler of this.eventHandlers.get(name)||[])handler.fn(event);},querySelector(selector){if(selector==='[data-form-error]')return nodes.get('test-error')||null;if(selector==='[type="submit"]')return null;return null;},focus(){document.activeElement=n;},showModal(){n.open=true;},close(){n.open=false;},reset(){},click(){},insertAdjacentHTML(_p,text){n.innerHTML+=text;}};
 Object.defineProperty(n,'id',{get:()=>id,set:value=>{id=value;nodes.set(id,n);}});
 Object.defineProperty(n,'innerHTML',{configurable:true,get:()=>html,set:value=>{html=String(value);for(const [,newId]of html.matchAll(/\bid="([^"]+)"/g)){if(newId!==id){const child=node();child.id=newId;}}if(html.includes('data-form-error')){const error=node();error.id='test-error';}const input=nodes.get('home-secure-input');if(input){const match=html.match(/id="home-secure-input"[^>]*>([\s\S]*?)<\/textarea>/);if(match)input.value=match[1];}const native=nodes.get('home-native-input');if(native){const match=html.match(/id="home-native-input"[^>]*>([\s\S]*?)<\/textarea>/);if(match)native.value=match[1];}}});if(options.onAnimate)n.animate=(...args)=>options.onAnimate(n,...args);return n;}
 const document={readyState:'loading',documentElement:{dataset:options.offline?{offline:'true'}:{}},hidden:false,body:node('body'),head:node('head'),activeElement:null,getElementById:id=>nodes.get(id)||null,createElement:node,querySelector:()=>null,addEventListener(name,fn){listeners.set(name,fn);}};
 const account={id:'account-a',username:'night_a',displayName:'Night A',bio:'',status:'',theme:'obsidian',avatar:'moon',needsOnboarding:false};
 const server={account,communities:[],replies:new Map(),configured:true};
 const response=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
 const fetch=async(url,request={})=>{calls.push({url,request,body:request.body?JSON.parse(request.body):undefined});if(server.replies.has(url)){const value=server.replies.get(url);return typeof value==='function'?value(request):await value;}
  if(url==='/api/auth/config')return response({configured:server.configured,matrix:{configured:false},encryption:{available:false},google:options.google||{configured:false},email:options.email||{configured:false}});
  if(url==='/api/auth/session')return options.guest?response({error:{code:'sign_in_required',message:'Sign in required'}},401):response({account:server.account,session:{id:'session-a'},authentication:{methods:options.methods||['password']},csrfToken:'csrf-a'});
  if(url==='/api/live/communities')return response({communities:server.communities});
  if(url==='/api/messages/conversations')return response({conversations:[]});
  throw Error('Unexpected route '+url);
 };
 const stored=options.storage||new Map();const storage={getItem(key){storageReads++;return stored.get(key)??null;},setItem(key,value){stored.set(key,String(value));},removeItem(key){stored.delete(key);},get length(){return stored.size;},key(index){return [...stored.keys()][index]??null;}};
 const location={protocol:'https:',origin:'https://voidline.example',pathname:options.pathname||'/',search:'',hash:options.hash||'',href:'https://voidline.example'+(options.pathname||'/')+(options.hash||'')};
 const window={addEventListener:(name,fn)=>windowListeners.set(name,fn),matchMedia:query=>({matches:query==='(pointer: coarse)'?!!options.coarsePointer:query==='(hover: none)'?!!options.noHover:query==='(prefers-reduced-motion: reduce)'?!!options.reducedMotion:false})};
 const context={window,document,indexedDB:options.indexedDB||new IDBFactory(),structuredClone,fetch,location,navigator:{clipboard:{writeText:async()=>{}}},history:{replaceState(_a,_b,url){const parsed=new URL(url,location.origin);Object.assign(location,{pathname:parsed.pathname,search:parsed.search,hash:parsed.hash,href:parsed.href});}},localStorage:storage,sessionStorage:storage,AbortController,URL,URLSearchParams,Blob,crypto:webcrypto,console,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},requestAnimationFrame:fn=>fn(),FormData:class{constructor(form){this.data=form.values||{};}*[Symbol.iterator](){yield*Object.entries(this.data);}}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/native-outbox.js'),'utf8'),context);vm.runInContext(source.replace(/\}\)\(\);\s*$/,'window.__homeTest={state,init,boot,render,request,lock,view,submit,authView,action,finishRecovery,openCommunity,openChannel,previewInvite,inviteToken,route,checkSession,sendSecure,loadSecure,security,compareDevice,formatText,navigate,passkeyStepUp,enrollPasskey,openSecureRoom,openSecureThread,closeSecureThread,secureDraft,captureSecureDraft,secureAction,secureMessageHTML,refreshSecureRooms,refreshSecureMessages,showDialog,closeDialog,startVoice,voiceDialog,reviewAttachment,sendReviewedAttachment,confirmEmail,retryOutbox,newNativeConversation,openNativeConversation,nativeDraft,captureNativeDraft,sendNative,refreshNativeMessages,nativeAction,mergeNative,nativeRevision,visibleNativeSequence,markNativeRead,syncNativeFeed,nativeTimelineItems,refreshNativeConversations,onConversationFilterChange,nativeConversationPage,autoSizeComposer,nativeParticipants,nativeGroupMutation,searchMentionMembers,connectEncryptedEnrollment,secureConnect,advancedSecureConnect,encryptedInvitations,encryptedInviteAction,secureDevices,setupRecovery,disconnectSecure,secureRoomMembers,providerAuthentication,secureFlow,completeProviderAuthentication,restoreSecureRecovery,verifySecureFingerprint,receiveSecureVerification,verificationDialog,restoreBrowserRoute,resume,clearConversationSelection,receiveAccountActivity,nativeTick,nativeQueue,restoreNativeQueue,drainNativeQueue,nativeOutboxAction,sidebarWidth,saveSidebarWidth,applyPreferences,queueNativeAttachment,receiveWriterHandoff,conversationPreview,locationRows,getConversationTargets,avatarHTML,identityNameStyle,members,applyNativeAuthors,beginNativeAuthorRead};})();'),context);
 return {api:window.__homeTest,window,document,server,nodes,calls,scripts,context,response,windowListeners,listeners,get reads(){return storageReads;},form(kind,values={},dataset={}){const n=node('form');n.dataset={homeForm:kind,...dataset};n.values=values;return n;},async start(){window.__homeTest.init();for(let i=0;i<80;i++)await Promise.resolve();}};
}

test('authentication resolves before any account or sample interface appears',async()=>{
 const app=client({guest:true}),held=deferred();app.server.replies.set('/api/auth/session',held.promise);await app.start();
 const root=app.nodes.get('home-root');assert.match(root.innerHTML,/Opening Voidline/);assert.doesNotMatch(root.innerHTML,/Your corner|Afterhours community|The Arcade|Studio 404|No conversations/);
 held.resolve(app.response({error:{code:'sign_in_required',message:'Sign in'}},401));for(let i=0;i<20;i++)await Promise.resolve();assert.match(root.innerHTML,/Log in/);assert.match(root.innerHTML,/Create account/);assert.doesNotMatch(root.innerHTML,/Google sign-in is not configured/);assert.doesNotMatch(root.innerHTML,/Continue with Google|disabled aria-describedby/);assert.equal(app.reads,0);
});
test('a new account has null selections and no conversations, memberships or invented achievements',async()=>{
 const app=client();await app.start();const state=app.api.state;assert.equal(state.phase,'ready');assert.equal(state.communityId,null);assert.equal(state.channelId,null);assert.equal(state.secureRoomId,null);assert.equal(state.communities.length,0);assert.equal(state.messages.length,0);const html=app.nodes.get('home-root').innerHTML;assert.match(html,/No conversations yet/);assert.match(html,/Open Saved/);assert.match(html,/Customize your profile/);assert.doesNotMatch(html,/Founder|Admin|nova|Unread [1-9]/);assert.ok(!app.calls.some(c=>c.request.method==='POST'));
});
test('offline entry performs no authentication or shared-data request',async()=>{
 const app=client({offline:true});await app.start();assert.equal(app.calls.length,0);assert.equal(app.reads,0);assert.match(app.nodes.get('home-root').innerHTML,/Review previous local archive/);assert.equal(app.api.state.phase,'welcome');
});
test('invitation preview does not join and both path and hash links preserve the token',async()=>{
 const token='a'.repeat(64),app=client();await app.start();app.server.replies.set('/api/live/invites/'+token,app.response({invite:{name:'Chosen server',state:'active',communityId:'chosen'}}));await app.api.previewInvite(token);
 assert.equal(app.calls.filter(c=>c.request.method==='POST').length,0);assert.match(app.nodes.get('home-dialog').innerHTML,/Join this community/);assert.equal(app.api.inviteToken('https://voidline.example/invite/'+token),token);assert.equal(app.api.inviteToken('https://voidline.example/#join='+token),token);
});
test('mobile empty communities and filtered chat lists keep their own destinations and controls',async()=>{
 const app=client();await app.start();app.api.view('servers');let html=app.nodes.get('home-root').innerHTML;
 assert.match(html,/No communities yet/);assert.doesNotMatch(html,/No conversations yet/);
 app.api.view('chats');app.api.state.listFilter='unread';app.api.render();html=app.nodes.get('home-root').innerHTML;
 assert.match(html,/data-has-locations="true"/);assert.match(html,/No conversations match this filter/);assert.doesNotMatch(html,/No conversations yet/);
 app.api.state.listFilter='all';app.api.state.nativeListError='Offline';app.api.render();assert.match(app.nodes.get('home-root').innerHTML,/Messages could not refresh/);
});
test('opening a linked invitation previews it once before claiming; accepting removes the token and refresh keeps the community',async()=>{
 const token='b'.repeat(64),id='via-invite',app=client({path:'/invite/'+token});
 app.context.location.pathname='/invite/'+token;app.context.location.href=app.context.location.origin+'/invite/'+token;
 app.server.replies.set('/api/live/invites/'+token,app.response({invite:{name:'Our place',communityId:id,state:'active'}}));
 await app.start();assert.equal(app.calls.filter(row=>row.url==='/api/live/invites/'+token).length,1);
 assert.match(app.nodes.get('home-dialog').innerHTML,/Our place/);assert.equal(app.calls.some(row=>row.request.method==='POST'),false);
 app.server.communities=[{id,name:'Our place',role:'member'}];
 app.server.replies.set('/api/live/invites/claim',app.response({membership:{communityId:id}}));
 app.server.replies.set('/api/live/communities/'+id+'/channels',app.response({channels:[]}));
 await app.api.submit(app.form('join',{},{token}));assert.equal(app.context.location.pathname,'/chats');assert.equal(app.context.location.hash,'#servers/'+id);
 await app.api.resume();assert.equal(app.api.state.communityId,id);assert.equal(app.calls.filter(row=>row.url==='/api/live/invites/'+token).length,1);
});
test('new server creation is explicit and does not silently select its suggested channel',async()=>{
 const app=client();await app.start();app.server.communities=[{id:'new-server',name:'Our chosen room',role:'owner'}];app.server.replies.set('/api/live/communities',request=>request.method==='POST'?app.response({community:{id:'new-server'}}):app.response({communities:app.server.communities}));app.server.replies.set('/api/live/communities/new-server/channels',app.response({channels:[{id:'general-new',name:'general'}]}));
 await app.api.submit(app.form('create',{name:'Our chosen room',description:'',icon:'WL'}));assert.equal(app.api.state.communityId,'new-server');assert.equal(app.api.state.channelId,null);const write=app.calls.find(c=>c.request.method==='POST');assert.equal(write.body.expectedAccountId,'account-a');assert.equal(write.request.headers['x-voidline-csrf'],'csrf-a');
});
test('late history cannot replace another selected channel and content is escaped',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{view:'servers',communityId:'room',communities:[{id:'room',name:'Room'}],channels:[{id:'one',name:'one'},{id:'two',name:'two'}]});
 const held=deferred();app.server.replies.set('/api/live/channels/one/messages?limit=50',held.promise);app.server.replies.set('/api/live/channels/two/messages?limit=50',app.response({messages:[{id:'safe',text:'<script>private</script>',author_name:'<img>',created_at:1700000000000}],page:{hasMore:false}}));const earlier=app.api.openChannel('one');await app.api.openChannel('two');held.resolve(app.response({messages:[{text:'Wrong old room'}],page:{}}));await earlier;
 assert.equal(app.api.state.channelId,'two');const html=app.nodes.get('home-root').innerHTML;assert.match(html,/&lt;script&gt;private/);assert.doesNotMatch(html,/Wrong old room|<script>private/);
});
test('session revocation locks visible account data and disconnects the messaging adapter',async()=>{
 const app=client();await app.start();let disconnected=false;app.api.state.secure={disconnect:async()=>{disconnected=true;}};app.api.state.secureMessages=[{text:'PRIVATE'}];app.api.state.messages=[{text:'OLD PRIVATE'}];app.server.replies.set('/api/auth/session',app.response({error:{code:'sign_in_required',message:'Session revoked'}},401));assert.equal(await app.api.checkSession(),false);assert.equal(disconnected,true);assert.equal(app.api.state.account,null);assert.equal(app.api.state.messages.length,0);assert.equal(app.api.state.secureMessages.length,0);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/PRIVATE/);
});
test('sharing requires the recipient to review the dedication separately and never includes pager text or sender',async()=>{
 const app=client();await app.start();
 const message={id:'$gift',sender:'@friend:example',type:'text',time:Date.now(),text:'Private gift dedication',
  giftNote:{message:'A <private> line',phrase:'Just us',requestId:'receipt-one'}};
 Object.assign(app.api.state,{secure:{},secureStatus:{phase:'ready',userId:'@me:example'},secureRoomId:'!direct:example',secureMessages:[message]});
 const drafts=[];app.window.VoidProfilesPanel={draftGiftQuote:(text,allowed)=>{if(allowed())drafts.push(text);}};
 const markup=app.api.secureMessageHTML(message);
 assert.match(markup,/review-gift-quote/);assert.ok(!markup.includes('<private>'));
 assert.doesNotMatch(app.api.secureMessageHTML({...message,sender:'@me:example'}),/review-gift-quote/);
 await app.api.secureAction('review-gift-quote',message.id);
 const review=app.nodes.get('home-dialog').innerHTML;
 assert.match(review,/A &lt;private&gt; line/);assert.doesNotMatch(review,/Just us|@friend|receipt-one/);
 assert.deepEqual(drafts,[]);
 await app.api.secureAction('draft-gift-quote',message.id);
 assert.deepEqual(drafts,[message.giftNote.message]);
 assert.ok(!JSON.stringify(app.calls).includes('private> line'));
});
test('failed encrypted sends preserve text and reuse the intended transaction ID',async()=>{
 const app=client();await app.start();const sent=[];const messenger={sendText:async(id,text,options)=>{sent.push({id,text,options});if(sent.length===1)throw Error('Connection lost');},timeline:async()=>[]};Object.assign(app.api.state,{secure:messenger,secureStatus:{phase:'ready'},secureRoomId:'!room:example',secureRooms:[{id:'!room:example',name:'Real room',encrypted:true}],view:'chats'});app.api.render();app.nodes.get('home-secure-input').value='Keep this unsent signal';await app.api.sendSecure();assert.equal(app.nodes.get('home-secure-input').value,'Keep this unsent signal');assert.match(app.nodes.get('home-secure-status').textContent,/retry uses the same message ID/);await app.api.sendSecure();assert.equal(sent.length,2);assert.equal(sent[0].options.clientId,sent[1].options.clientId);assert.equal(app.nodes.get('home-secure-input').value,'');
});
test('an expired account session blocks a Matrix send before the SDK receives content',async()=>{
 const app=client();await app.start();let sends=0;Object.assign(app.api.state,{secure:{sendText:async()=>sends++,disconnect:async()=>{}},secureStatus:{phase:'ready'},secureRoomId:'!room:example',secureRooms:[{id:'!room:example',name:'Room',encrypted:true}],view:'chats'});app.api.render();app.nodes.get('home-secure-input').value='Do not send';app.server.replies.set('/api/auth/session',app.response({error:{code:'sign_in_required',message:'Expired'}},401));await app.api.sendSecure();assert.equal(sends,0);assert.equal(app.api.state.account,null);
});

test('a delayed pre-send session check cannot send a different conversation draft',async()=>{
 const app=client();await app.start();const sent=[],messenger={sendText:async(...values)=>sent.push(values),timeline:async()=>[]};Object.assign(app.api.state,{secure:messenger,secureStatus:{phase:'ready'},secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true},{id:'!b:example',name:'B',encrypted:true}],view:'chats'});app.api.render();app.nodes.get('home-secure-input').value='Intended for A';const held=deferred();app.server.replies.set('/api/auth/session',held.promise);const sending=app.api.sendSecure();app.api.state.generation++;app.api.state.secureRoomId='!b:example';app.api.render();app.nodes.get('home-secure-input').value='Private B draft';held.resolve(app.response({account:app.server.account,session:{id:'session-a'},csrfToken:'csrf-a'}));await sending;assert.equal(sent.length,0);assert.equal(app.nodes.get('home-secure-input').value,'Private B draft');
});

test('the encryption bundle loads as a module and no secrets enter navigation',async()=>{
 const app=client();await app.start();const loading=app.api.loadSecure();assert.equal(app.scripts[0].type,'module');assert.equal(app.scripts[0].src,'/secure-messenger.js');app.window.VoidSecureMessenger={create(){}};app.scripts[0].onload();await loading;assert.doesNotMatch(app.context.location.href,/token|password|key/);assert.equal(app.api.route().view,'chats');
});
test('registration uses the real native endpoint and keeps the recovery code in memory until acknowledged',async()=>{
 const app=client({guest:true});await app.start();app.api.authView('register');
 const account={...app.server.account,username:'new_user',displayName:'New User'},code='b'.repeat(64);
 app.server.replies.set('/api/auth/register',app.response({account,session:{id:'registered-session'},csrfToken:'registered-csrf',recoveryCode:code},201));
 await app.api.submit(app.form('register',{username:'new_user',displayName:'New User',password:'correct horse battery',passwordConfirm:'correct horse battery'}));
 const call=app.calls.find(c=>c.url==='/api/auth/register');assert.ok(call);assert.equal(call.request.headers['x-voidline-auth'],'1');assert.equal(call.body.passwordConfirm,undefined);assert.equal(call.body.username,'new_user');
 assert.equal(app.api.state.account.id,account.id);assert.equal(app.api.state.phase,'account-recovery');assert.equal(app.api.state.accountRecovery,code);assert.equal(app.api.state.communityId,null);assert.equal(app.api.state.communities.length,0);
 assert.match(app.nodes.get('home-root').innerHTML,/Save your recovery code/);await app.api.finishRecovery();assert.equal(app.api.state.accountRecovery,null);assert.equal(app.api.state.phase,'ready');assert.doesNotMatch(app.context.location.href,/password|recovery|code=/);
 app.server.replies.set('/api/auth/logout',app.response({signedOut:true}));
 await app.api.action('logout');
 assert.equal(app.api.state.phase,'welcome');assert.equal(app.api.state.authView,'login');
 assert.match(app.nodes.get('home-root').innerHTML,/data-home-form="login"/);
 assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/data-home-form="register"/);
});
test('bad credentials remain inline without creating an account or clearing the form',async()=>{
 const app=client({guest:true});await app.start();app.server.replies.set('/api/auth/login',app.response({error:{code:'invalid_credentials',message:'Username or password is incorrect.'}},401));
 const form=app.form('login',{username:'real_user',password:'a sufficiently long password'});let resets=0;form.reset=()=>resets++;await app.api.submit(form);
 assert.equal(app.api.state.account,null);assert.equal(app.api.state.phase,'welcome');assert.equal(resets,0);assert.match(app.nodes.get('test-error').textContent,/incorrect/);assert.equal(form.values.password,'a sufficiently long password');
});
test('password mismatch is rejected before registration and overlapping tab selection cannot discard an active auth result',async()=>{
 const app=client({guest:true});await app.start();app.api.authView('register');
 await app.api.submit(app.form('register',{username:'real_user',displayName:'Real',password:'long enough password',passwordConfirm:'different password'}));assert.ok(!app.calls.some(c=>c.url==='/api/auth/register'));
 const held=deferred();app.server.replies.set('/api/auth/register',held.promise);const pending=app.api.submit(app.form('register',{username:'real_user',displayName:'Real',password:'long enough password',passwordConfirm:'long enough password'}));app.api.authView('login');assert.equal(app.api.state.authView,'register');
 held.resolve(app.response({account:app.server.account,session:{id:'new'},csrfToken:'csrf-a',recoveryCode:'f'.repeat(64)},201));await pending;assert.equal(app.api.state.phase,'account-recovery');assert.equal(app.api.state.authBusy,false);
});
test('password recovery and reauthentication submit distinct protected operations',async()=>{
 const app=client({guest:true});await app.start();app.api.authView('recover');app.server.replies.set('/api/auth/recover',app.response({account:app.server.account,session:{id:'recovered'},csrfToken:'recovered-csrf',recoveryCode:'c'.repeat(64)}));
 await app.api.submit(app.form('recover',{username:'real_user',recoveryCode:'d'.repeat(64),password:'new password long enough',passwordConfirm:'new password long enough'}));assert.equal(app.calls.find(c=>c.url==='/api/auth/recover').body.recoveryCode,'d'.repeat(64));await app.api.finishRecovery();
 app.server.replies.set('/api/auth/reauthenticate',app.response({reauthenticated:true}));app.server.replies.set('/api/auth/devices',app.response({devices:[]}));await app.api.submit(app.form('reauthenticate',{password:'new password long enough'}));const reauth=app.calls.find(c=>c.url==='/api/auth/reauthenticate');assert.equal(reauth.request.headers['x-voidline-csrf'],'recovered-csrf');assert.equal(reauth.body.expectedAccountId,'account-a');assert.equal(app.api.state.account.id,'account-a');
});
test('multiple free-product extensions render together and Add friend routes to the social module',async()=>{
 const app=client();await app.start();let friendCalls=0,locked=0;
 app.window.VoidHome.registerExtension({id:'cosmetics',accountHTML:()=>'<section>Free badges</section>',navHTML:()=>'<button>Free gifts</button>',onLock:()=>locked++});
 app.window.VoidHome.registerExtension({id:'social',accountHTML:()=>'<section>Friend requests</section>',handleAction:name=>{if(name==='friend')friendCalls++;},onLock:()=>locked++});
 app.api.view('you');const html=app.nodes.get('home-root').innerHTML;assert.match(html,/Free badges/);assert.match(html,/Friend requests/);app.api.action('friend');assert.equal(friendCalls,1);app.api.lock();assert.equal(locked,2);
});
test('account deletion requires explicit confirmation and only locks after the server commits deletion',async()=>{
 const app=client();await app.start();await app.api.submit(app.form('delete-account',{password:'a sufficiently long password'}));assert.ok(!app.calls.some(c=>c.url==='/api/auth/account/delete'));assert.equal(app.api.state.account.id,'account-a');
 app.server.replies.set('/api/auth/account/delete',app.response({deleted:true}));await app.api.submit(app.form('delete-account',{password:'a sufficiently long password',confirmDelete:'on'}));assert.equal(app.calls.find(c=>c.url==='/api/auth/account/delete').body.expectedAccountId,'account-a');assert.equal(app.api.state.account,null);assert.equal(app.api.state.phase,'welcome');assert.match(app.nodes.get('home-root').innerHTML,/Log in/);
});
test('an older session check cannot replace a password-change session or hide its recovery code',async()=>{
 const app=client();await app.start();const session=deferred(),change=deferred();app.server.replies.set('/api/auth/session',session.promise);const checking=app.api.checkSession();app.server.replies.set('/api/auth/password/change',change.promise);
 app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:skippedMigration};const changing=app.api.submit(app.form('password-change',{currentPassword:'old long enough password',newPassword:'new long enough password',passwordConfirm:'new long enough password'}));assert.equal(app.api.state.credentialsBusy,true);assert.equal(await app.api.checkSession(),false);
 change.resolve(app.response({account:app.server.account,session:{id:'rotated'},csrfToken:'rotated-csrf',recoveryCode:'e'.repeat(64)}));await changing;session.resolve(app.response({account:app.server.account,session:{id:'old'},csrfToken:'old-csrf'}));await checking;assert.equal(app.api.state.session.id,'rotated');assert.equal(app.api.state.csrf,'rotated-csrf');assert.equal(app.api.state.phase,'account-recovery');assert.equal(app.api.state.accountRecovery,'e'.repeat(64));
});
test('background profile and gift refreshes preserve the active composer node, text and caret',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{secure:{},secureStatus:{phase:'ready',userId:'@me:example'},secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],view:'chats'});app.api.render();const input=app.nodes.get('home-secure-input');input.value='Typing while a gift arrives';input.selectionStart=7;input.selectionEnd=12;input.focus();app.api.render();assert.equal(app.nodes.get('home-secure-input'),input);assert.equal(input.value,'Typing while a gift arrives');assert.equal(input.selectionStart,7);assert.equal(input.selectionEnd,12);assert.equal(app.api.state.secureDrafts.get('!a:example').text,input.value);
});

test('optional Google uses its real provider route only when configured',async()=>{
 const app=client({guest:true,google:{configured:true,signInPath:'/api/auth/google/start'}});await app.start();const html=app.nodes.get('home-root').innerHTML;assert.match(html,/Continue with Google/);assert.match(html,/href="\/api\/auth\/google\/start\?returnTo=/);assert.doesNotMatch(html,/auth\/chatgpt|Google sign-in is not configured/);assert.ok(!app.calls.some(call=>call.url.includes('/google/')));
});
test('composer markup keeps quotes, spoilers and inline code inert',async()=>{
 const app=client();await app.start();
 const html=app.api.formatText('*note* ~~old~~ ||<img>|| `*plain*`\n> <script>');
 assert.match(html,/<em>note<\/em> <s>old<\/s>/);
 assert.match(html,/hidden>&lt;img&gt;/);
 assert.match(html,/<code>\*plain\*<\/code>/);
 assert.match(html,/vh-quote.*&lt;script&gt;/);
});
test('message formatting escapes markup and renders only explicit safe links and code',async()=>{
 const app=client();await app.start();const html=app.api.formatText('<img src=x onerror=evil()> **safe** `</code><script>` https://example.test/a?q="x" javascript:alert(1)');assert.match(html,/&lt;img/);assert.match(html,/<strong>safe<\/strong>/);assert.match(html,/<code>&lt;\/code&gt;&lt;script&gt;<\/code>/);assert.match(html,/rel="noopener noreferrer"/);assert.doesNotMatch(html,/<script>|<img |href="javascript:/);
});
test('suspension locks account content even when the server responds with 403',async()=>{
 const app=client();await app.start();let disconnected=0;Object.assign(app.api.state,{secure:{disconnect:async()=>disconnected++},secureMessages:[{text:'SECRET'}],messages:[{text:'ARCHIVE SECRET'}]});app.server.replies.set('/api/auth/session',app.response({error:{code:'account_suspended',message:'Account suspended'}},403));assert.equal(await app.api.checkSession(),false);assert.equal(disconnected,1);assert.equal(app.api.state.account,null);assert.equal(app.api.state.secureDrafts.size,0);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/SECRET/);
});
test('passkey step-up is complete only after the server verifies the signed response',async()=>{
 const app=client();await app.start();app.context.navigator.credentials={};const credential={id:'credential-one',response:{signature:'signed'}};app.window.VoidPasskeysClient={authenticate:async options=>{assert.equal(options.challenge,'serverchallenge');return credential;}};app.server.replies.set('/api/security/passkeys/authenticate/options',app.response({challengeId:'challenge-one',options:{challenge:'serverchallenge'}}));app.server.replies.set('/api/security/passkeys/authenticate/verify',app.response({verified:false}));await assert.rejects(app.api.passkeyStepUp(),/server did not verify/);assert.equal(app.api.state.session.mfaVerifiedAt,undefined);app.server.replies.set('/api/security/passkeys/authenticate/verify',app.response({verified:true,mfaVerifiedAt:1234,session:{id:'session-a'}}));await app.api.passkeyStepUp();assert.equal(app.api.state.session.mfaVerifiedAt,1234);const call=app.calls.find(call=>call.url==='/api/security/passkeys/authenticate/verify');assert.equal(call.body.challengeId,'challenge-one');assert.equal(call.body.response.id,'credential-one');assert.equal(call.body.expectedAccountId,'account-a');assert.equal(call.request.headers['x-voidline-csrf'],'csrf-a');
});
test('a late browser passkey response cannot verify a different account',async()=>{
 const app=client();await app.start();app.context.navigator.credentials={};const held=deferred();app.window.VoidPasskeysClient={authenticate:()=>held.promise};app.server.replies.set('/api/security/passkeys/authenticate/options',app.response({challengeId:'challenge',options:{}}));const pending=app.api.passkeyStepUp();for(let i=0;i<12;i++)await Promise.resolve();app.api.lock();held.resolve({id:'old-key'});await assert.rejects(pending,/account changed/);assert.ok(!app.calls.some(call=>call.url==='/api/security/passkeys/authenticate/verify'));
});
test('main conversation and thread drafts retain separate text and reply metadata',async()=>{
 const app=client();await app.start();const saved=[];Object.assign(app.api.state,{view:'chats',secure:{saveDraft:async(id,draft)=>saved.push({id,...draft}),getDraft:async()=>null},secureStatus:{phase:'ready'},secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],secureMessages:[{id:'$root',sender:'@other:example',text:'Thread root'}]});app.api.render();app.nodes.get('home-secure-input').value='Main draft';app.api.captureSecureDraft();await app.api.openSecureThread('$root');assert.equal(app.nodes.get('home-secure-input').value,'');app.nodes.get('home-secure-input').value='Thread draft';app.api.captureSecureDraft();await app.api.closeSecureThread();assert.equal(app.nodes.get('home-secure-input').value,'Main draft');await app.api.openSecureThread('$root');assert.equal(app.nodes.get('home-secure-input').value,'Thread draft');assert.ok(saved.some(draft=>draft.threadRootId==='$root'&&draft.text==='Thread draft'));assert.ok(saved.some(draft=>draft.threadRootId===null&&draft.text==='Main draft'));
});
test('reply and thread retries preserve stable source references through acknowledgment',async()=>{
 const app=client();await app.start();const calls=[];Object.assign(app.api.state,{view:'chats',secure:{sendText:async(id,text,options)=>{calls.push(options);if(calls.length===1)throw Error('Offline');},timeline:async()=>[]},secureStatus:{phase:'ready'},secureRoomId:'!a:example',secureThreadRoot:'$thread',secureRooms:[{id:'!a:example',name:'A',encrypted:true}]});app.api.render();app.api.secureDraft().replyToId='$reply';app.nodes.get('home-secure-input').value='Reply body';await app.api.sendSecure();await app.api.sendSecure(true);assert.equal(calls.length,2);assert.equal(calls[0].clientId,calls[1].clientId);assert.equal(calls[1].replyToId,'$reply');assert.equal(calls[1].threadRootId,'$thread');assert.equal(app.api.secureDraft().pending,null);
});
test('reaction toggles send the real requested state and do not fabricate acknowledgment',async()=>{
 const app=client();await app.start();const held=deferred(),reactions=[];Object.assign(app.api.state,{view:'chats',secure:{react:async(...args)=>{reactions.push(args);await held.promise;},timeline:async()=>[]},secureStatus:{phase:'ready'},secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],secureMessages:[{id:'$one',text:'Signal',reactions:[{emoji:'👍',mine:true,count:1}]}]});app.api.render();const button={dataset:{emoji:'👍'},isConnected:true};const pending=app.api.secureAction('reaction','$one',button);assert.equal(reactions[0][3].active,false);assert.equal(button.disabled,true);assert.equal(app.api.state.secureMessages[0].reactions[0].mine,true);held.resolve();await pending;assert.equal(button.disabled,false);
});
test('encrypted draft restore hydrates only the current account and keeps thread context',async()=>{
 const app=client();await app.start();const held=deferred();const messenger={listRooms:async()=>[{id:'!a:example',name:'A',encrypted:true},{id:'!plain',encrypted:false}],listDrafts:()=>held.promise};app.api.state.secure=messenger;const pending=app.api.refreshSecureRooms(false);for(let i=0;i<3;i++)await Promise.resolve();app.api.lock();held.resolve([{roomId:'!a:example',threadRootId:'$thread',text:'Other session secret'}]);await pending;assert.equal(app.api.state.secureDrafts.size,0);assert.equal(app.api.state.secureRooms.length,0);
});
test('late microphone permission after cancellation stops every track and never records',async()=>{
 const app=client();await app.start();const held=deferred();let stops=0,recorders=0;app.context.navigator.mediaDevices={getUserMedia:()=>held.promise};app.window.MediaRecorder=class{constructor(){recorders++;}};app.api.voiceDialog();const pending=app.api.startVoice();app.api.closeDialog();held.resolve({getTracks:()=>[{stop(){stops++;}},{stop(){stops++;}}]});await pending;assert.equal(stops,2);assert.equal(recorders,0);assert.ok(!app.calls.some(call=>call.url.includes('upload')));
});
test('late microphone permission after account suspension is stopped before recording',async()=>{
 const app=client();await app.start();const held=deferred();let stops=0;app.context.navigator.mediaDevices={getUserMedia:()=>held.promise};app.window.MediaRecorder=class{constructor(){throw Error('Must not record');}};app.api.voiceDialog();const pending=app.api.startVoice();app.api.lock();held.resolve({getTracks:()=>[{stop(){stops++;}}]});await pending;assert.equal(stops,1);assert.equal(app.api.state.account,null);
});
test('attachment cancellation aborts the real pending upload and keeps its stable ID for retry',async()=>{
 const app=client();await app.start();const held=deferred(),uploads=[];Object.assign(app.api.state,{secureRoomId:'!a:example',secure:{sendAttachment:async(id,file,options)=>{uploads.push(options);return held.promise;},timeline:async()=>[]}});app.api.reviewAttachment({name:'file.txt',type:'text/plain',size:12});const pending=app.api.sendReviewedAttachment({isConnected:true});for(let i=0;i<12;i++)await Promise.resolve();assert.equal(uploads.length,1);app.api.closeDialog();assert.equal(uploads[0].signal.aborted,true);held.resolve();await pending;
});
test('username or verified email login reaches the real backend without username regex rejection',async()=>{
 const app=client({guest:true});await app.start();app.server.replies.set('/api/auth/login',app.response({account:app.server.account,session:{id:'signed-in'},csrfToken:'new-csrf'}));await app.api.submit(app.form('login',{username:'private@example.test',password:'a sufficiently long password'}));assert.equal(app.calls.find(call=>call.url==='/api/auth/login').body.username,'private@example.test');assert.equal(app.api.state.account.id,'account-a');
});
test('email reset links keep the token in the fragment until actual backend reset succeeds',async()=>{
 const token='a'.repeat(64),app=client({guest:true,hash:'#reset-password='+token});await app.start();assert.match(app.nodes.get('home-root').innerHTML,/Choose a new password/);assert.ok(!app.calls.some(call=>call.url.includes(token)));app.server.replies.set('/api/auth/password/reset',app.response({account:app.server.account,session:{id:'reset-session'},csrfToken:'new-csrf',recoveryCode:'b'.repeat(64)}));await app.api.submit(app.form('email-reset',{password:'a new sufficiently long password',passwordConfirm:'a new sufficiently long password'}));const call=app.calls.find(call=>call.url==='/api/auth/password/reset');assert.equal(call.body.token,token);assert.equal(app.context.location.hash,'');assert.equal(app.api.state.phase,'account-recovery');
});
test('verified email needs explicit confirmation and remains private account data',async()=>{
 const token='c'.repeat(64),app=client({hash:'#verify-email='+token});await app.start();assert.match(app.nodes.get('home-dialog').innerHTML,/Verify your recovery email/);assert.ok(!app.calls.some(call=>call.url==='/api/auth/email/verify'));app.server.replies.set('/api/auth/email/verify',app.response({verified:true}));await app.api.confirmEmail();assert.equal(app.calls.find(call=>call.url==='/api/auth/email/verify').body.token,token);assert.equal(app.context.location.hash,'#you');assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/private@example/);
});

test('background refresh preserves an unfocused composer while a secondary dialog has focus',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{secure:{},secureStatus:{phase:'ready'},secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],view:'chats'});app.api.render();const input=app.nodes.get('home-secure-input');input.value='Unsent while reading settings';input.selectionStart=5;app.api.showDialog('Settings','Private account controls','');app.nodes.get('home-dialog').focus();app.api.render();assert.equal(app.nodes.get('home-secure-input'),input);assert.equal(input.selectionStart,5);assert.equal(input.value,'Unsent while reading settings');
});
test('Ctrl K dispatches the shared permission-aware search extension',async()=>{
 const app=client();await app.start();let searched=0,prevented=0;app.window.VoidHome.registerExtension({id:'organization',handles:action=>action==='search',handleAction:()=>searched++});app.listeners.get('keydown')({target:{},key:'k',ctrlKey:true,preventDefault(){prevented++;}});assert.equal(searched,1);assert.equal(prevented,1);
});
test('exact message routes parse stable identifiers and reject malformed encodings',async()=>{
 const app=client();await app.start();app.context.location.hash='#chats/'+encodeURIComponent('!room:example')+'/messages/'+encodeURIComponent('$event/id');assert.equal(app.api.route().roomId,'!room:example');assert.equal(app.api.route().eventId,'$event/id');app.context.location.hash='#servers/room/channels/channel/messages/message';assert.equal(app.api.route().messageId,'message');app.context.location.hash='#chats/%broken';assert.equal(app.api.route().unavailable,true);
});
test('a delayed exact-source lookup cannot replace a newer selected channel',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{view:'servers',communityId:'room',channelId:'one',communities:[{id:'room',name:'Room'}],channels:[{id:'one',name:'one'},{id:'two',name:'two'}]});const held=deferred();app.server.replies.set('/api/live/messages/old-message',held.promise);const pending=app.api.navigate({communityId:'room',channelId:'one',messageId:'old-message'});app.server.replies.set('/api/live/channels/two/messages?limit=50',app.response({messages:[{id:'new-message',text:'Selected new channel',author_name:'Someone',seq:1}],page:{hasMore:false}}));await app.api.openChannel('two');held.resolve(app.response({message:{id:'old-message',channel_id:'one',seq:1,text:'Stale exact source'}}));await pending;assert.equal(app.api.state.channelId,'two');assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Stale exact source/);
});
test('attachment retry uses the persisted outbox descriptor instead of sending its filename as text',async()=>{
 const app=client();await app.start();let retries=0,textSends=0;Object.assign(app.api.state,{view:'chats',secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],secureStatus:{phase:'ready'},secure:{retryPending:async(room,id)=>{assert.equal(room,'!a:example');assert.equal(id,'persisted-attachment');retries++;},sendText:async()=>textSends++,timeline:async()=>[],pendingSends:async()=>[]},secureOutbox:[{roomId:'!a:example',clientId:'persisted-attachment',hasAttachment:true}]});app.api.render();assert.match(app.nodes.get('home-root').innerHTML,/Encrypted attachment/);await app.api.retryOutbox('persisted-attachment',{isConnected:true});assert.equal(retries,1);assert.equal(textSends,0);assert.equal(app.api.state.secureOutbox.length,0);
});
test('Google sign-in never copies an email verification token into a query string',async()=>{
 const token='d'.repeat(64),app=client({guest:true,hash:'#verify-email='+token,google:{configured:true,signInPath:'/api/auth/google/start'}});await app.start();const html=app.nodes.get('home-root').innerHTML;assert.match(html,/After signing in with Google, reopen your email link/);assert.doesNotMatch(html,new RegExp(token));assert.equal(app.context.location.hash,'#verify-email='+token);
});

test('an encrypted attachment preserves its selected reply and thread references',async()=>{
 const app=client();await app.start();const uploads=[];Object.assign(app.api.state,{view:'chats',secureRoomId:'!a:example',secureThreadRoot:'$thread',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],secureStatus:{phase:'ready'},secure:{sendAttachment:async(room,file,options)=>{uploads.push(options);return {status:'sent'};},timeline:async()=>[]}});app.api.render();app.api.secureDraft().replyToId='$quoted';app.api.reviewAttachment({name:'voice.ogg',type:'audio/ogg',size:48},{voice:true,durationMs:3000});await app.api.sendReviewedAttachment({isConnected:true});assert.equal(uploads[0].threadRootId,'$thread');assert.equal(uploads[0].replyToId,'$quoted');assert.equal(uploads[0].voice,true);assert.equal(uploads[0].durationMs,3000);
});
test('a server-acknowledged send still shows a real local receipt storage warning',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{view:'chats',secureRoomId:'!a:example',secureRooms:[{id:'!a:example',name:'A',encrypted:true}],secureStatus:{phase:'ready'},secure:{sendText:async()=>({id:'$sent',storageWarning:'Server saved it; local receipt could not be persisted.'}),timeline:async()=>[]}});app.api.render();app.nodes.get('home-secure-input').value='Real text';await app.api.sendSecure();assert.match(app.nodes.get('home-secure-status').textContent,/local receipt could not be persisted/);assert.equal(app.api.secureDraft().pending,null);
});

test('expired passkey step-up preserves the signed-in account and its private conversation',async()=>{
 const app=client();await app.start();const account=app.api.state.account;app.api.state.secureMessages=[{id:'$private',text:'Current private conversation'}];app.server.replies.set('/api/security/passkeys/register/options',app.response({error:{code:'passkey_required',message:'Verify a passkey before this action.'}},401));await assert.rejects(app.api.request('/api/security/passkeys/register/options',{}),error=>error.code==='passkey_required');assert.equal(app.api.state.account,account);assert.equal(app.api.state.phase,'ready');assert.equal(app.api.state.secureMessages[0].text,'Current private conversation');assert.equal(app.api.state.session.id,'session-a');
});

const nativeId='11111111-1111-4111-8111-111111111111';
function nativeFixture(app,{messages=[],unreadCount=0,readSeq=0}={}){
 const conversation={id:nativeId,kind:'dm',name:'',title:'Friend',securityMode:'standard',participants:[{id:'account-a',username:'night_a',displayName:'Night A'},{id:'account-b',username:'friend_b',displayName:'Friend'}],lastSeq:messages.at(-1)?.seq||0,unreadCount,readSeq,readChangeSeq:0};
 app.server.replies.set('/api/messages/conversations',request=>request.method==='POST'?app.response({conversation},201):app.response({conversations:[conversation]}));
 app.server.replies.set('/api/messages/conversations/'+nativeId,app.response({conversation}));
 const payload={messages,changes:[],hasMore:false,cursor:messages.at(-1)?.seq||0,changeCursor:1,securityMode:'standard'};
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?'+(unreadCount?'after='+readSeq+'&limit=50':'limit=50'),app.response(payload));
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/read',app.response({read:true}));
 return conversation;
}
const nativeMessage=(id='message-1',seq=1,text='Real standard message')=>({id,seq,conversation_id:nativeId,author_id:'account-b',author_name:'Friend',author_username:'friend_b',author_avatar:'moon',text,created_at:1700000000000,reactions:[]});
async function openConsentedNative(app,options={}){nativeFixture(app,options);await app.api.openNativeConversation(nativeId);await app.api.submit(app.form('native-consent',{acknowledge:'on'},{target:'dm:'+nativeId}));}

async function openTestServer(app){
 app.api.state.communities=[{id:'room',name:'Room'}];
 app.server.replies.set('/api/live/communities/room/channels',app.response({channels:[{id:'one',name:'one'}]}));
 await app.api.openCommunity('room');
}
function channelSnapshot(...messages){
 return {messages,securityMode:'standard',permissions:{canSend:true},changeCursor:7,page:{after:messages.at(-1)?.seq||0,hasMore:false}};
}
function channelChanges(app){
 app.server.replies.set('/api/live/channels/one/messages?after=2&limit=100',app.response(channelSnapshot(nativeMessage('current',3))));
 app.server.replies.set('/api/live/channels/one/changes?after=7&limit=100',app.response({messages:[],cursor:7,hasMore:false}));
}
test('a completed DM does not move a channel cursor past new messages when switching with a draft',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('old-dm',97)]});
 app.nodes.get('home-native-input').value='Draft for a friend';
 await openTestServer(app);
 app.server.replies.set('/api/live/channels/one/messages?limit=50',app.response(channelSnapshot(nativeMessage('previous',2))));
 await app.api.openChannel('one');
 channelChanges(app);await app.api.refreshNativeMessages();
 assert.deepEqual(Array.from(app.api.state.messages,m=>m.id),['previous','current']);
 assert.equal(app.api.nativeDraft('dm:'+nativeId).text,'Draft for a friend');
 assert.equal(app.api.nativeDraft('channel:one').text,'');
});
test('a pending DM cannot leave a newly selected channel stuck loading or block its refresh',async()=>{
 const app=client();await app.start();const conversation=nativeFixture(app);const held=deferred();
 app.server.replies.set('/api/messages/conversations/'+nativeId,held.promise);
 const opening=app.api.openNativeConversation(nativeId);
 await openTestServer(app);
 app.server.replies.set('/api/live/channels/one/messages?limit=50',app.response(channelSnapshot(nativeMessage('previous',2))));
 await app.api.openChannel('one');
 held.resolve(app.response({conversation}));await opening;
 channelChanges(app);await app.api.refreshNativeMessages();
 assert.equal(app.api.state.nativeLoading,false);
 assert.deepEqual(Array.from(app.api.state.messages,m=>m.id),['previous','current']);
});
test('switching to a DM before channel history arrives still allows fresh DM updates',async()=>{
 const app=client();await app.start();await openTestServer(app);const held=deferred();
 app.server.replies.set('/api/live/channels/one/messages?limit=50',held.promise);
 const opening=app.api.openChannel('one');
 nativeFixture(app,{messages:[nativeMessage('dm-1',1)]});await app.api.openNativeConversation(nativeId);
 held.resolve(app.response(channelSnapshot(nativeMessage('stale',94))));await opening;
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100',app.response({messages:[nativeMessage('dm-2',2)],changes:[],changeCursor:2,securityMode:'standard'}));
 await app.api.refreshNativeMessages();
 assert.equal(app.api.state.loading,false);
 assert.deepEqual(Array.from(app.api.state.nativeMessages,m=>m.id),['dm-1','dm-2']);
});
test('a send acknowledgement ahead of unread history does not skip intervening messages on refresh',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('initial',1)],unreadCount:3});
 const sent={...nativeMessage('mine',4,'Sent after reopening'),author_id:'account-a'};
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',app.response({message:sent},201));
 app.nodes.get('home-native-input').value=sent.text;await app.api.sendNative();
 assert.deepEqual(Array.from(app.api.state.nativeMessages,m=>m.id),['initial','mine']);
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100',app.response({messages:[nativeMessage('second',2),nativeMessage('third',3),sent],changes:[sent],changeCursor:2,securityMode:'standard'}));
 await app.api.refreshNativeMessages();
 assert.deepEqual(Array.from(app.api.state.nativeMessages,m=>m.id),['initial','second','third','mine']);
 assert.equal(app.api.state.nativeCursor,4);
});

function revisionFixture(app){
 let stream;const timers=new Set();
 app.window.VoidRealtime={create(config){stream=config;return {stop(){},state:()=>({phase:'live'})};}};
 app.context.setTimeout=(fn,delay)=>{if(delay===40)timers.add(fn);return fn;};
 app.context.clearTimeout=fn=>timers.delete(fn);
 return {revision:seq=>stream.onRevision({accountRevision:1,conversationRevision:seq,seq}),async flush(){
  assert.equal(timers.size,1,'newer hints should queue a single catch-up read');
  const [task]=timers;timers.delete(task);await task();
 }};
}
test('live revisions arriving during a pending poll coalesce into one read from the committed cursor',async()=>{
 const app=client();await app.start();const hints=revisionFixture(app);await openConsentedNative(app,{messages:[nativeMessage('one',1)]});
 const held=deferred(),path='/api/messages/conversations/'+nativeId+'/messages?after=';
 app.server.replies.set(path+'1&changesAfter=1&limit=100',held.promise);
 const first=hints.revision(2);await hints.revision(3);await hints.revision(4);
 assert.equal(app.calls.filter(call=>call.url.startsWith(path)).length,1);
 held.resolve(app.response({messages:[nativeMessage('two',2)],changes:[],changeCursor:2}));await first;
 app.server.replies.set(path+'2&changesAfter=2&limit=100',app.response({messages:[nativeMessage('three',3),nativeMessage('four',4)],changes:[],changeCursor:4}));
 await hints.flush();assert.deepEqual(Array.from(app.api.state.nativeMessages,m=>m.seq),[1,2,3,4]);
 assert.equal(app.calls.filter(call=>call.url.startsWith(path)).length,2);
});
test('a live revision during initial channel loading is replayed after the snapshot commits',async()=>{
 const app=client();await app.start();const hints=revisionFixture(app);await openTestServer(app);const held=deferred();
 app.server.replies.set('/api/live/channels/one/messages?limit=50',held.promise);
 const opening=app.api.openChannel('one');await hints.revision(3);
 held.resolve(app.response(channelSnapshot(nativeMessage('previous',2))));await opening;
 channelChanges(app);await hints.flush();assert.deepEqual(Array.from(app.api.state.messages,m=>m.seq),[2,3]);
});

test('unconfigured encrypted options offer a deliberate working standard route without sending',async()=>{
 const app=client();await app.start();app.api.action('secure-connect');const html=app.nodes.get('home-dialog').innerHTML;assert.match(html,/Encrypted messaging is not configured/);assert.match(html,/Review standard messaging/);assert.match(html,/not end-to-end encrypted/);assert.ok(!app.calls.some(c=>c.request.method==='POST'));assert.equal(app.api.state.nativeConversations.length,0);
});
test('native creation requires explicit storage consent and opens no conversation while reviewing',async()=>{
 const app=client();await app.start();app.api.newNativeConversation('@friend_b');assert.match(app.nodes.get('home-dialog').innerHTML,/Messages are sent over HTTPS/);assert.match(app.nodes.get('home-dialog').innerHTML,/value="friend_b"/);assert.match(app.nodes.get('home-dialog').innerHTML,/accepted friends/);await app.api.submit(app.form('native-create',{usernames:'friend_b'},{client:'create-one'}));assert.ok(!app.calls.some(c=>c.request.method==='POST'));assert.equal(app.api.state.nativeId,null);
});
test('consented native conversation uses the real account endpoint and never invokes Matrix',async()=>{
 const app=client();await app.start();nativeFixture(app);app.api.newNativeConversation('friend_b');await app.api.submit(app.form('native-create',{usernames:'@Friend_B',acknowledge:'on'},{client:'eaf1e74b-7875-4890-8edb-434358edcb92'}));const create=app.calls.find(c=>c.url==='/api/messages/conversations'&&c.request.method==='POST');assert.equal(create.body.acknowledgeStandard,true);assert.equal(create.body.kind,'dm');assert.equal(create.body.usernames[0],'friend_b');assert.equal(create.body.expectedAccountId,'account-a');assert.equal(app.api.state.nativeId,nativeId);assert.ok(app.nodes.has('home-native-input'));assert.match(app.nodes.get('home-root').innerHTML,/Standard messaging/);assert.match(app.nodes.get('home-root').innerHTML,/Not end-to-end encrypted/);assert.ok(!app.calls.some(c=>c.url.includes('matrix')||c.url.includes('/rooms')));
});
test('incoming standard history is readable but its composer waits for independent consent',async()=>{
 const app=client();await app.start();nativeFixture(app,{messages:[nativeMessage()]});await app.api.openNativeConversation(nativeId);assert.match(app.nodes.get('home-root').innerHTML,/Real standard message/);assert.match(app.nodes.get('home-root').innerHTML,/Review standard messaging/);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/id="home-native-input"/);assert.ok(!app.calls.some(c=>c.request.method==='POST'));await app.api.submit(app.form('native-consent',{acknowledge:'on'},{target:'dm:'+nativeId}));assert.match(app.nodes.get('home-root').innerHTML,/id="home-native-input"/);
});
test('native sends remain unconfirmed until the server acknowledges the stable persisted request',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',held.promise);app.nodes.get('home-native-input').value='Waiting for server';const sending=app.api.sendNative();await until(()=>app.api.nativeDraft().busy);assert.equal(app.api.state.nativeMessages.length,0);assert.equal(app.api.nativeDraft().busy,true);assert.ok(app.api.nativeDraft().pending.clientId);assert.match(app.nodes.get('home-native-status').textContent,/server acknowledgment pending/);const persisted=await app.window.VoidNativeOutbox.list('account-a','dm:'+nativeId);assert.equal(persisted[0].payload.text,'Waiting for server');assert.equal(app.nodes.get('home-native-input').value,'');held.resolve(app.response({message:{...nativeMessage('sent',2,'Waiting for server'),author_id:'account-a'}},201));await sending;assert.equal(app.api.state.nativeMessages.length,1);assert.equal(app.api.nativeDraft().pending,null);assert.equal(app.nodes.get('home-native-input').value,'');
});
test('failed native sends retry the identical ID and reply reference without optimistic duplicates',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage()]});let attempts=0;app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',()=>++attempts===1?app.response({error:{code:'offline',message:'Try later'}},503):app.response({message:{...nativeMessage('sent',2,'Reply text'),author_id:'account-a',reply_to_id:'message-1'}},201));app.api.nativeDraft().replyToId='message-1';app.nodes.get('home-native-input').value='Reply text';await app.api.sendNative();assert.equal(app.api.state.nativeMessages.length,1);assert.ok(app.api.nativeDraft().pending);await app.api.sendNative(true);const sends=app.calls.filter(c=>c.url.endsWith(nativeId+'/messages')&&c.request.method==='POST');assert.equal(sends.length,2);assert.equal(sends[0].body.clientId,sends[1].body.clientId);assert.equal(sends[1].body.replyToId,'message-1');assert.equal(sends[1].body.acknowledgeStandard,true);assert.equal(app.api.state.nativeMessages.length,2);assert.equal(app.api.nativeDraft().pending,null);
});
test('late native send acknowledgments cannot clear drafts or inject messages after navigation',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',held.promise);app.nodes.get('home-native-input').value='Old conversation';const sending=app.api.sendNative();app.api.view('you');held.resolve(app.response({message:nativeMessage('old-ack',2,'Old conversation')},201));await sending;assert.equal(app.api.state.nativeId,null);assert.equal(app.api.state.view,'you');assert.equal(app.api.state.nativeMessages.length,0);assert.equal(app.api.state.nativeDrafts.get('dm:'+nativeId).pending,null);assert.equal(app.api.nativeQueue('dm:'+nativeId)[0].status,'accepted');
});
test('native drafts restore only within their account and target namespace',async()=>{
 const stored=new Map(),app=client({storage:stored});await app.start();await openConsentedNative(app);app.nodes.get('home-native-input').value='Tab draft';app.api.captureNativeDraft();const reopened=client({storage:stored});await reopened.start();nativeFixture(reopened);await reopened.api.openNativeConversation(nativeId);assert.equal(reopened.nodes.get('home-native-input').value,'Tab draft');reopened.api.state.account={...reopened.api.state.account,id:'account-other'};reopened.api.state.nativeDrafts.clear();assert.equal(reopened.api.nativeDraft().text,'');
});
test('opening unread native history preserves the read cursor until an explicit action',async()=>{
 const app=client();await app.start();nativeFixture(app,{messages:[nativeMessage('unread',8)],unreadCount:1,readSeq:7});await app.api.openNativeConversation(nativeId);assert.ok(app.calls.some(c=>c.url.includes('/messages?after=7&limit=50')));assert.ok(!app.calls.some(c=>c.url.endsWith('/read')));const feed=app.nodes.get('home-native-feed');feed.getBoundingClientRect=()=>({top:0,bottom:500});feed.querySelectorAll=()=>[{dataset:{nativeMessage:'unread'},getBoundingClientRect:()=>({top:20,bottom:100})}];await app.api.action('native-mark-read');const read=app.calls.find(c=>c.url.endsWith('/read'));assert.equal(read.body.seq,8);assert.equal(read.body.expectedAccountId,'account-a');
});
test('native polling merges edits, deletions and reactions without duplicating stable messages',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('one',1),nativeMessage('two',2)]});app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=2&changesAfter=1&limit=100',app.response({messages:[nativeMessage('three',3)],changes:[{...nativeMessage('one',1,'Edited'),edited_at:1700000000100},{...nativeMessage('two',2,''),deleted_at:1700000000200}],cursor:3,changeCursor:4,securityMode:'standard'}));await app.api.refreshNativeMessages();assert.equal(app.api.state.nativeMessages.length,3);assert.equal(app.api.state.nativeMessages[0].text,'Edited');assert.ok(app.api.state.nativeMessages[1].deleted_at);assert.equal(app.api.state.nativeChangeCursor,4);assert.match(app.nodes.get('home-native-feed').innerHTML,/This message was deleted/);assert.ok(!app.calls.some(c=>c.url.endsWith('/read')));
});
test('Matrix IDs cannot be opened or sent through native account routes',async()=>{
 const app=client();await app.start();const before=app.calls.length;await assert.rejects(app.api.openNativeConversation('!protected:example.org'),/valid Voidline conversation/);assert.equal(app.calls.length,before);assert.equal(app.api.state.nativeId,null);assert.equal(app.api.state.secureRoomId,null);
});
test('native reaction toggles wait for actual server state and retain their requested action',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[{...nativeMessage(),reactions:[{emoji:'👍',count:1,mine:true}]}]});const held=deferred();app.server.replies.set('/api/messages/messages/message-1/react',held.promise);const button={dataset:{emoji:'👍'},isConnected:true};const reacting=app.api.nativeAction('reaction','message-1',button);assert.equal(button.disabled,true);assert.equal(app.api.state.nativeMessages[0].reactions[0].count,1);const call=app.calls.find(c=>c.url.endsWith('/react'));assert.equal(call.body.active,false);held.resolve(app.response({message:{...nativeMessage(),reactions:[]}}));await reacting;assert.equal(app.api.state.nativeMessages[0].reactions.length,0);assert.equal(button.disabled,false);
});
test('background native refreshes preserve the actual composer, caret and draft',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const input=app.nodes.get('home-native-input');input.value='Typing a real message';input.selectionStart=4;input.selectionEnd=8;input.focus();app.api.render();assert.equal(app.nodes.get('home-native-input'),input);assert.equal(input.value,'Typing a real message');assert.equal(input.selectionStart,4);assert.equal(input.selectionEnd,8);assert.equal(app.api.nativeDraft().text,'Typing a real message');
});
test('return from browser history keeps drafts and the durable queue only for the same validated session',async()=>{
 for(const user of ['same','different','revoked']){
  const app=client();await app.start();await openConsentedNative(app);const account=app.server.account.id,key='dm:'+nativeId;
  app.context.navigator.onLine=false;
  const id=webcrypto.randomUUID();
  await app.window.VoidNativeOutbox.enqueue(account,key,{text:'Awaiting connection',clientId:id,replyToId:null});
  const input=app.nodes.get('home-native-input');input.value='Draft in this tab';app.api.captureNativeDraft();
  const held=deferred();app.server.replies.set('/api/auth/session',held.promise);
  const restoring=app.windowListeners.get('pageshow')({persisted:true});
  assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Draft in this tab|Awaiting connection/);
  if(user==='revoked')held.resolve(app.response({error:{code:'sign_in_required',message:'Sign in'}},401));
  else held.resolve(app.response({account:{...app.server.account,id:user==='same'?account:'other-user'},session:{id:user==='same'?'session-a':'other-session'},csrfToken:'fresh'}));
  await restoring;
  await until(()=>user==='revoked'?app.api.state.phase==='welcome':app.api.state.phase==='ready');
  const queue=await app.window.VoidNativeOutbox.list(account,key);
  assert.equal(queue.length,user==='same'?1:0);
  const saved=app.context.sessionStorage.getItem('voidline.standard.draft.v1.'+account+'.'+key);
  if(user==='same'){assert.equal(JSON.parse(saved).text,'Draft in this tab');assert.equal(queue[0].payload.clientId,id);}
  else{assert.equal(saved,null);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Draft in this tab|Awaiting connection/);}
 }
});
test('natural expiry restores only the unqueued text to a fresh sign-in by the same account',async()=>{
 for(const user of ['same','different']){
  const app=client();await app.start();await openConsentedNative(app);
  app.api.state.session.expiresAt=Date.now()-2000;
  app.nodes.get('home-native-input').value='Unsaved line for my room';app.api.captureNativeDraft();
  app.server.replies.set('/api/auth/session',app.response({error:{code:'sign_in_required',message:'Log in again'}},401));
  await app.api.checkSession();assert.equal(app.api.state.account,null);
  assert.equal(app.context.sessionStorage.getItem('voidline.standard.draft.v1.account-a.dm:'+nativeId),null);
  const account={...app.server.account,id:user==='same'?'account-a':'other-user'};
  app.server.replies.set('/api/auth/login',app.response({account,session:{id:'fresh'},csrfToken:'new-csrf'}));
  await app.api.submit(app.form('login',{username:'test-user',password:'sample test credential'}));
  assert.equal(app.api.nativeDraft('dm:'+nativeId).text,user==='same'?'Unsaved line for my room':'');
  assert.equal(app.api.nativeDraft('dm:'+nativeId).pending,null);
  assert.ok(!app.calls.some(c=>c.request.method==='POST'&&c.url.endsWith(nativeId+'/messages')));
 }
});
test('session revocation clears native conversation content and tab draft material',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('secret',1,'Native private content')]});app.nodes.get('home-native-input').value='Unsent account text';app.api.captureNativeDraft();app.server.replies.set('/api/auth/session',app.response({error:{code:'session_expired',message:'Session revoked'}},401));await app.api.checkSession();assert.equal(app.api.state.nativeMessages.length,0);assert.equal(app.api.state.nativeConversations.length,0);assert.equal(app.api.state.nativeDrafts.size,0);assert.equal(app.context.sessionStorage.getItem('voidline.standard.draft.v1.account-a.dm:'+nativeId),null);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Native private content|Unsent account text/);
});
test('native direct links preserve exact conversation and message IDs independently from Matrix',async()=>{
 const app=client({hash:'#messages/'+nativeId+'/messages/source-older'});const route=app.api.route();assert.equal(route.nativeConversationId,nativeId);assert.equal(route.messageId,'source-older');assert.equal(route.roomId,undefined);nativeFixture(app);app.server.replies.set('/api/messages/messages/source-older',app.response({message:nativeMessage('source-older',1,'Exact source')}));await app.start();await app.api.navigate({kind:'native',conversationId:nativeId,messageId:'source-older'});assert.equal(app.api.state.nativeId,nativeId);assert.equal(app.api.state.nativeMessages.length,0);assert.match(app.nodes.get('home-dialog').innerHTML,/Exact source/);assert.match(app.nodes.get('home-dialog').innerHTML,/Surrounding history is not loaded/);
});


test('community standard composers require server permission and independent storage consent',async()=>{
 const app=client();await app.start();app.api.state.communities=[{id:'community-a',name:'Real community',role:'member'}];app.api.state.communityId='community-a';app.api.state.channels=[{id:'channel-a',name:'general'}];app.server.replies.set('/api/live/channels/channel-a/messages?limit=50',app.response({messages:[],page:{hasMore:false},changeCursor:0,securityMode:'standard',permissions:{canSend:true,canManageMessages:false}}));await app.api.openChannel('channel-a');assert.match(app.nodes.get('home-root').innerHTML,/Review standard messaging/);assert.ok(!app.calls.some(c=>c.request.method==='POST'));await app.api.submit(app.form('native-consent',{acknowledge:'on'},{target:'channel:channel-a'}));app.server.replies.set('/api/live/channels/channel-a/messages',app.response({message:{...nativeMessage('community-message',1,'Hello community'),channel_id:'channel-a',author_id:'account-a'}},201));app.nodes.get('home-native-input').value='Hello community';await app.api.sendNative();const send=app.calls.find(c=>c.url==='/api/live/channels/channel-a/messages'&&c.request.method==='POST');assert.equal(send.body.acknowledgeStandard,true);assert.equal(send.body.text,'Hello community');assert.equal(app.api.state.messages.length,1);assert.equal(app.api.state.nativeId,null);
});
test('revoked conversation access removes the native history and disables the composer',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('secret',1,'Previously permitted content')]});app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100',app.response({error:{code:'membership_required',message:'This conversation is unavailable'}},403));await app.api.refreshNativeMessages();assert.equal(app.api.state.nativeMessages.length,0);assert.equal(app.api.state.nativePermissions.canSend,false);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Previously permitted content|id="home-native-input"/);assert.equal(app.api.state.account.id,'account-a');
});
test('a failed durable request save refuses native transport while preserving the unsent text',async()=>{
 const app=client();await app.start();await openConsentedNative(app);app.window.VoidNativeOutbox={...app.window.VoidNativeOutbox,enqueue:async()=>{throw Error('This browser could not preserve the send request.');}};app.nodes.get('home-native-input').value='Keep this draft';await app.api.sendNative();assert.ok(!app.calls.some(c=>c.url.endsWith(nativeId+'/messages')&&c.request.method==='POST'));assert.equal(app.nodes.get('home-native-input').value,'Keep this draft');assert.match(app.api.nativeDraft().error,/could not preserve the send request/);assert.equal(app.api.state.nativeMessages.length,0);
});
test('an unconfirmed native send survives tab refresh with its original retry identifier',async()=>{
 const stored=new Map(),app=client({storage:stored});await app.start();await openConsentedNative(app);app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',app.response({error:{code:'offline',message:'Offline'}},503));app.nodes.get('home-native-input').value='Retry after refresh';await app.api.sendNative();const clientId=app.api.nativeDraft().pending.clientId,reopened=client({storage:stored,indexedDB:app.context.indexedDB});await reopened.start();nativeFixture(reopened);await reopened.api.openNativeConversation(nativeId);reopened.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',reopened.response({message:{...nativeMessage('reconciled',1,'Retry after refresh'),author_id:'account-a'}},200));await reopened.api.sendNative(true);const retry=reopened.calls.find(c=>c.url.endsWith(nativeId+'/messages')&&c.request.method==='POST');assert.equal(retry.body.clientId,clientId);assert.equal(reopened.api.nativeDraft().pending,null);assert.equal(reopened.api.state.nativeMessages.length,1);
});


test('late native reaction acknowledgments preserve a newer secondary dialog',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage()]});const held=deferred();app.server.replies.set('/api/messages/messages/message-1/react',held.promise);const reacting=app.api.nativeAction('reaction','message-1',{dataset:{emoji:'🔥'},isConnected:true});app.api.showDialog('A newer profile dialog','Keep this open.','<p>Current profile controls</p>');const generation=app.api.state.dialogGeneration;held.resolve(app.response({message:{...nativeMessage(),reactions:[{emoji:'🔥',count:1,mine:true}]}}));await reacting;assert.equal(app.api.state.dialogGeneration,generation);assert.equal(app.nodes.get('home-dialog').open,true);assert.match(app.nodes.get('home-dialog').innerHTML,/Current profile controls/);assert.equal(app.api.state.nativeMessages[0].reactions[0].emoji,'🔥');
});


test('native conversation pagination requests another private page without creating records',async()=>{
 const app=client();await app.start();app.server.replies.set('/api/messages/conversations?limit=50&offset=50',app.response({conversations:[{id:nativeId,kind:'dm',title:'Older friend',securityMode:'standard',participants:[],unreadCount:0}],page:{limit:50,offset:50,hasMore:false}}));await app.api.action('native-list-page',{dataset:{offset:'50'}});assert.equal(app.api.state.nativeListPage.offset,50);assert.equal(app.api.state.nativeConversations[0].id,nativeId);assert.match(app.nodes.get('home-root').innerHTML,/Previous/);assert.ok(!app.calls.some(c=>c.request.method==='POST'));
});


test('a fifty-message window polls after its newest sequence even when the history cursor points to its oldest',async()=>{
 const app=client();await app.start();const messages=Array.from({length:50},(_,index)=>nativeMessage('window-'+(index+1),index+1,'Loaded '+(index+1)));nativeFixture(app,{messages});app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?limit=50',app.response({messages,changes:[],hasMore:false,cursor:1,changeCursor:9,securityMode:'standard',page:{before:1,after:50,hasMore:false}}));await app.api.openNativeConversation(nativeId);assert.equal(app.api.state.nativeCursor,50);app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=50&changesAfter=9&limit=100',app.response({messages:[nativeMessage('window-51',51,'Next')],changes:[],cursor:51,changeCursor:10,securityMode:'standard',page:{after:51}}));await app.api.refreshNativeMessages();assert.equal(app.api.state.nativeCursor,51);assert.equal(app.api.state.nativeMessages.length,51);assert.ok(app.calls.some(c=>c.url.includes('/messages?after=50&changesAfter=9')));assert.ok(!app.calls.some(c=>c.url.includes('/messages?after=1&')));
});


test('delayed native polls cannot overwrite acknowledged edits, deletions or reactions',async()=>{
 for(const mutation of ['edit','delete','reaction']){const app=client();await app.start();const original={...nativeMessage(),author_id:'account-a',revision:10};await openConsentedNative(app,{messages:[original]});const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100',held.promise);const polling=app.api.refreshNativeMessages();const newest={...original,revision:11,...(mutation==='edit'?{text:'Acknowledged edit',edited_at:1700000000100}:mutation==='delete'?{text:'',deleted_at:1700000000100}:{reactions:[{emoji:'🔥',count:1,mine:true}]})};app.server.replies.set('/api/messages/messages/message-1/'+(mutation==='reaction'?'react':mutation),app.response({message:newest}));if(mutation==='reaction')await app.api.nativeAction('reaction','message-1',{dataset:{emoji:'🔥'},isConnected:true});else await app.api.submit(app.form('native-'+mutation,{text:'Acknowledged edit'},{message:'message-1',target:'dm:'+nativeId}));held.resolve(app.response({messages:[],changes:[original],changeCursor:11,securityMode:'standard'}));await polling;assert.equal(app.api.state.nativeMessages[0].revision,11);if(mutation==='edit')assert.equal(app.api.state.nativeMessages[0].text,'Acknowledged edit');if(mutation==='delete')assert.ok(app.api.state.nativeMessages[0].deleted_at);if(mutation==='reaction')assert.equal(app.api.state.nativeMessages[0].reactions[0].emoji,'🔥');}
});
test('shared revisions and per-account bookmark revisions merge independently',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[{...nativeMessage(),revision:5,saved:true,bookmarkRevision:9}]});app.api.mergeNative([{...nativeMessage('message-1',1,'New edit'),revision:6,saved:false,bookmarkRevision:8}]);assert.equal(app.api.state.nativeMessages[0].text,'New edit');assert.equal(app.api.state.nativeMessages[0].saved,true);app.api.mergeNative([{...nativeMessage(),revision:4,saved:false,bookmarkRevision:10}]);assert.equal(app.api.state.nativeMessages[0].revision,6);assert.equal(app.api.state.nativeMessages[0].text,'New edit');assert.equal(app.api.state.nativeMessages[0].saved,false);app.api.mergeNative([{...nativeMessage('message-1',1,''),revision:7,deleted_at:1}]);app.api.mergeNative([{...nativeMessage('message-1',1,'Resurrected'),revision:8}]);assert.ok(app.api.state.nativeMessages[0].deleted_at);
});
test('read acknowledgment stops at sufficiently visible messages and ignores loaded offscreen history',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('visible',2),nativeMessage('offscreen',90)]});const feed=app.nodes.get('home-native-feed');feed.getBoundingClientRect=()=>({top:20,bottom:500});feed.querySelectorAll=()=>[{dataset:{nativeMessage:'visible'},getBoundingClientRect:()=>({top:100,bottom:180})},{dataset:{nativeMessage:'offscreen'},getBoundingClientRect:()=>({top:800,bottom:900})}];await app.api.markNativeRead();assert.equal(app.calls.find(c=>c.url.endsWith('/read')).body.seq,2);const before=app.calls.length;app.document.hidden=true;assert.equal(await app.api.markNativeRead(),false);app.document.hidden=false;app.document.hasFocus=()=>false;assert.equal(await app.api.markNativeRead(),false);app.document.hasFocus=()=>true;app.api.showDialog('Profile','','<p>Keep conversation unread</p>');assert.equal(await app.api.markNativeRead(),false);assert.equal(app.calls.length,before);
});
test('native catch-up immediately drains multiple message and change pages',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage('initial',1)]});for(let page=0;page<3;page++){const after=1+page*100,change=page===0?1:page*100;const rows=Array.from({length:100},(_,index)=>({...nativeMessage('backlog-'+(after+index+1),after+index+1),revision:after+index+1}));app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after='+after+'&changesAfter='+change+'&limit=100',app.response({messages:rows,changes:[],hasMore:page<2,changeCursor:(page+1)*100,changesHasMore:page<2,securityMode:'standard'}));}await app.api.refreshNativeMessages();assert.equal(app.api.state.nativeMessages.length,301);assert.equal(app.api.state.nativeCursor,301);assert.equal(app.api.state.nativeChangeCursor,300);assert.equal(app.api.state.nativeCatchingUp,false);assert.equal(app.calls.filter(c=>c.url.includes('changesAfter=')).length,3);
});
test('a conversation switch cancels backlog continuation before processing another account context',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage()]});const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100',held.promise);const polling=app.api.refreshNativeMessages();app.api.state.generation++;app.api.state.nativeId='22222222-2222-4222-8222-222222222222';app.api.state.nativeMessages=[];held.resolve(app.response({messages:[nativeMessage('wrong-context',2)],hasMore:true,changesHasMore:true,changeCursor:2}));await polling;assert.deepEqual(Array.from(app.api.state.nativeMessages),[]);assert.equal(app.calls.filter(c=>c.url.includes('changesAfter=')).length,1);
});
test('favorite filters query the full account and keep authorized server results beyond the old page',async()=>{
 const app=client();await app.start();app.window.VoidOrganize={getPreferences:()=>({listFilter:'favorites'}),filterTargets:()=>[]};app.server.replies.set('/api/messages/conversations?filter=favorites&limit=50',app.response({conversations:[{id:nativeId,kind:'dm',title:'Favorite beyond page one',favorite:true,securityMode:'standard',participants:[]}],total:1,page:{scope:'account',snapshot:true,currentCursor:'snapshot-start',hasMore:false,offset:0}}));await app.api.onConversationFilterChange('favorites');assert.match(app.nodes.get('home-root').innerHTML,/Favorite beyond page one/);assert.equal(app.api.state.nativeListTotal,1);assert.equal(app.api.state.nativeListCursors[0],'snapshot-start');
});
test('conversation next and previous use the same server snapshot instead of shifting offsets',async()=>{
 const app=client();await app.start();app.server.replies.set('/api/messages/conversations',app.response({conversations:[],page:{scope:'account',snapshot:true,currentCursor:'page-zero',nextCursor:'page-one',hasMore:true,offset:0}}));await app.api.refreshNativeConversations();app.server.replies.set('/api/messages/conversations?limit=50&cursor=page-one',app.response({conversations:[],page:{scope:'account',snapshot:true,currentCursor:'page-one',hasMore:false,offset:50}}));await app.api.nativeConversationPage({dataset:{direction:'next'}});app.server.replies.set('/api/messages/conversations?limit=50&cursor=page-zero',app.response({conversations:[],page:{scope:'account',snapshot:true,currentCursor:'page-zero',nextCursor:'page-one',hasMore:true,offset:0}}));await app.api.nativeConversationPage({dataset:{direction:'previous'}});assert.ok(app.calls.some(c=>c.url.endsWith('cursor=page-one')));assert.ok(app.calls.some(c=>c.url.endsWith('cursor=page-zero')));assert.ok(!app.calls.some(c=>c.url.includes('offset=50')));
});
function encryptedComposer(app,overrides={}) {
 const room='!private:example';
 const messenger=mockEncrypted(app,overrides);
 Object.assign(app.api.state,{view:'chats',secureRoomId:room,secureRooms:[{id:room,name:'Private',encrypted:true}]});
 app.api.render();
 return {room,messenger,input:app.nodes.get('home-secure-input')};
}
test('explicit send waits for active IME composition in both composers',async()=>{
 for(const encrypted of [false,true]){
  const app=client();await app.start();const sent=[];
  const input=encrypted?encryptedComposer(app,{sendText:async(room,text)=>{sent.push(text);return{};}}).input:
   (await openConsentedNative(app),app.nodes.get('home-native-input'));
  input.value='正在';
  app.listeners.get('compositionstart')?.({target:input});
  await app.api.submit(app.form(encrypted?'secure-message':'native-message'));
  assert.deepEqual(sent,[]);
  assert.ok(!app.calls.some(c=>c.url.endsWith(nativeId+'/messages')&&c.request.method==='POST'));
  app.listeners.get('compositionend')?.({target:input});
  input.value='正在寫字';
  if(encrypted){await app.api.submit(app.form('secure-message'));assert.deepEqual(sent,['正在寫字']);}
  else{await app.api.submit(app.form('native-message'));assert.ok(app.calls.some(c=>c.body?.text==='正在寫字'));}
 }
});
test('slow session validation sends the chosen encrypted draft once and keeps later edits and replies',async()=>{
 const app=client();await app.start();const sent=[],session=deferred(),{input}=encryptedComposer(app,{
  sendText:async(room,text,options)=>{sent.push({text,...options});return{};}
 });
 app.server.replies.set('/api/auth/session',session.promise);
 input.value='First message';app.api.secureDraft().replyToId='$first';
 const first=app.api.sendSecure(),second=app.api.sendSecure();
 input.value='Next message';app.listeners.get('input')({target:input});app.api.secureDraft().replyToId='$second';
 session.resolve(app.response({account:app.server.account,session:{id:'session-a'},csrfToken:'csrf-a'}));
 await Promise.all([first,second]);
 assert.equal(sent.length,1);assert.equal(sent[0].text,'First message');assert.equal(sent[0].replyToId,'$first');
 assert.equal(app.api.secureDraft().text,'Next message');assert.equal(app.api.secureDraft().replyToId,'$second');
});
test('repeated encrypted attachment confirmation during session validation uploads once',async()=>{
 const app=client();await app.start();const session=deferred(),uploads=[];
 encryptedComposer(app,{sendAttachment:async(room,file,options)=>{uploads.push(options.clientId);return{};}});
 app.api.reviewAttachment(new Blob(['hello'],{type:'text/plain'}));
 app.server.replies.set('/api/auth/session',session.promise);
 const first=app.api.sendReviewedAttachment(),second=app.api.sendReviewedAttachment();
 session.resolve(app.response({account:app.server.account,session:{id:'session-a'},csrfToken:'csrf-a'}));
 await Promise.all([first,second]);assert.equal(uploads.length,1);
});
test('an encrypted recorder that fails to start releases its microphone and can be retried',async()=>{
 const app=client();await app.start();let stopped=0,opened=0;
 app.context.navigator.mediaDevices={getUserMedia:async()=>{opened++;return{getTracks:()=>[{stop(){stopped++;}}]};}};
 app.window.MediaRecorder=class{constructor(){throw Error('Unavailable encoder');}};
 app.api.voiceDialog();await app.api.startVoice();assert.equal(stopped,1);
 await app.api.startVoice();assert.equal(opened,2);assert.equal(stopped,2);
});
test('IME composition does not submit either composer and standard textarea height stays capped',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const before=app.calls.length;let prevented=false;app.listeners.get('keydown')({target:{id:'home-native-input'},key:'Enter',shiftKey:false,isComposing:true,keyCode:229,preventDefault(){prevented=true;}});assert.equal(prevented,false);assert.equal(app.calls.length,before);const input=app.nodes.get('home-native-input');input.scrollHeight=400;app.api.autoSizeComposer(input);assert.equal(input.style.height,'160px');assert.equal(input.style.overflowY,'auto');
});
test('touch Return preserves multiline native drafts while desktop Enter and Ctrl/Cmd+Enter send once through the outbox',async()=>{
 const cases=[
  {label:'touch Return',coarsePointer:true,noHover:true,send:false},
  {label:'touch Ctrl+Enter',coarsePointer:true,noHover:true,ctrlKey:true,send:true},
  {label:'touch Cmd+Enter',coarsePointer:true,noHover:true,metaKey:true,send:true},
  {label:'desktop Enter',send:true},
  {label:'hybrid with hover',coarsePointer:true,noHover:false,send:true},
  {label:'Shift+Enter',shiftKey:true,send:false},
  {label:'Alt+Enter',altKey:true,send:false}
 ];
 for(const scenario of cases){
  const app=client(scenario);await app.start();await openConsentedNative(app);const input=app.nodes.get('home-native-input'),value='First line\nSecond line';input.value=value;
  app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',app.response({message:{...nativeMessage('keyboard-send',1,value),author_id:'account-a'}},201));
  let prevented=false;app.listeners.get('keydown')({target:input,key:'Enter',...scenario,preventDefault(){prevented=true;}});
  if(scenario.send){await until(()=>app.api.state.nativeMessages.some(row=>row.id==='keyboard-send'));const sends=app.calls.filter(call=>call.url==='/api/messages/conversations/'+nativeId+'/messages'&&call.request.method==='POST');assert.equal(sends.length,1,scenario.label);assert.equal(sends[0].body.text,value,scenario.label);assert.equal(prevented,true,scenario.label);}
  else{await new Promise(resolve=>setImmediate(resolve));assert.equal(prevented,false,scenario.label);assert.equal(input.value,value,scenario.label);assert.ok(!app.calls.some(call=>call.url==='/api/messages/conversations/'+nativeId+'/messages'&&call.request.method==='POST'),scenario.label);}
 }
});
test('touch encrypted composer leaves Return available and sends multiline content only on its explicit keyboard shortcut',async()=>{
 for(const shortcut of [null,'ctrlKey','metaKey']){
  const app=client({coarsePointer:true,noHover:true});await app.start();const sends=[];mockEncrypted(app,{sendText:async(room,text,options)=>{sends.push({room,text,options});return{id:'$keyboard-send'};}});Object.assign(app.api.state,{view:'chats',secureRoomId:'!keyboard:example',secureRooms:[{id:'!keyboard:example',name:'Keyboard',encrypted:true}]});app.api.render();const input=app.nodes.get('home-secure-input');input.value='Encrypted first\nEncrypted second';let prevented=false;
  app.listeners.get('keydown')({target:input,key:'Enter',...(shortcut?{[shortcut]:true}:{}),preventDefault(){prevented=true;}});
  if(shortcut){await until(()=>sends.length===1);assert.equal(prevented,true);assert.equal(sends[0].room,'!keyboard:example');assert.equal(sends[0].text,'Encrypted first\nEncrypted second');assert.ok(sends[0].options.clientId);}
  else{await new Promise(resolve=>setImmediate(resolve));assert.equal(prevented,false);assert.equal(sends.length,0);assert.equal(input.value,'Encrypted first\nEncrypted second');}
 }
});
test('handled Enter, Shift+Enter and IME confirmation never send either composer even with a send modifier',async()=>{
 for(const id of ['home-native-input','home-secure-input'])for(const state of [{defaultPrevented:true},{shiftKey:true},{isComposing:true},{keyCode:229}]){
  const app=client({coarsePointer:true,noHover:true});await app.start();const before=app.calls.length;let prevented=false;app.listeners.get('keydown')({target:{id},key:'Enter',ctrlKey:true,...state,preventDefault(){prevented=true;}});await new Promise(resolve=>setImmediate(resolve));assert.equal(prevented,false,id+':'+Object.keys(state)[0]);assert.equal(app.calls.length,before,id+':'+Object.keys(state)[0]);
 }
});
test('pending native bubbles never masquerade as server-accepted timeline messages',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',held.promise);app.nodes.get('home-native-input').value='Waiting in my tab';const sending=app.api.sendNative();await until(()=>app.api.nativeDraft().busy);assert.match(app.nodes.get('home-native-feed').innerHTML,/Pending · waiting for the server/);assert.equal(app.api.state.nativeMessages.length,0);held.resolve(app.response({message:{...nativeMessage('accepted',2,'Waiting in my tab'),revision:2}},201));await sending;assert.equal(app.api.state.nativeMessages.length,1);assert.doesNotMatch(app.nodes.get('home-native-feed').innerHTML,/data-native-pending=/);
});
test('keyed native timeline retains unaffected message nodes, focus and selected text on append',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[{...nativeMessage('stable',1),revision:1}]});const feed=app.nodes.get('home-native-feed'),children=[];let fullWrites=0;Object.defineProperty(feed,'children',{get:()=>children});Object.defineProperty(feed,'firstChild',{get:()=>children[0]||null});Object.defineProperty(feed,'innerHTML',{get:()=>'',set(){fullWrites++;}});feed.querySelectorAll=()=>children;feed.insertBefore=(node,before)=>{const old=children.indexOf(node);if(old>=0)children.splice(old,1);const index=before?children.indexOf(before):-1;children.splice(index<0?children.length:index,0,node);};
 const create=app.document.createElement;app.document.createElement=tag=>{if(tag!=='template')return create(tag);const template={content:{firstElementChild:null}};Object.defineProperty(template,'innerHTML',{set(html){const opening=html.slice(0,html.indexOf('>')+1),name=/^<([a-z]+)/.exec(opening)[1],attrs=[...opening.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>({name:m[1],value:m[2]})),node={tagName:name.toUpperCase(),className:attrs.find(a=>a.name==='class')?.value||'',dataset:{},attributes:attrs,innerHTML:html.slice(opening.length,html.lastIndexOf('</')),outerHTML:html,setAttribute(){},querySelectorAll:()=>[],contains:()=>false,remove(){const index=children.indexOf(node);if(index>=0)children.splice(index,1);}};for(const a of attrs)if(a.name.startsWith('data-'))node.dataset[a.name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=a.value;Object.defineProperty(node,'nextSibling',{get:()=>children[children.indexOf(node)+1]||null});template.content.firstElementChild=node;}});return template;};app.api.syncNativeFeed(feed);const stable=children.find(n=>n.dataset.nativeMessage==='stable'),focused={selection:'selected original text'};app.document.activeElement=focused;app.api.mergeNative([{...nativeMessage('new',2),revision:2}]);app.api.syncNativeFeed(feed);assert.equal(children.find(n=>n.dataset.nativeMessage==='stable'),stable);assert.equal(app.document.activeElement,focused);assert.equal(focused.selection,'selected original text');assert.equal(fullWrites,0);
});


test('public native sign-in exposes privacy, terms and recovery help without operator setup copy',async()=>{const app=client({guest:true});await app.start();const html=app.nodes.get('home-root').innerHTML;for(const anchor of ['privacy','terms','recovery'])assert.match(html,new RegExp('/help.html#'+anchor));assert.doesNotMatch(html,/Google sign-in is not configured/);assert.match(html,/Create account/);});
test('community mentions select immutable IDs even when two display names match',async()=>{
 const app=client();await app.start();Object.assign(app.api.state,{view:'servers',communityId:'community',channelId:'channel',channels:[{id:'channel',name:'general'}],communities:[{id:'community',name:'Community',role:'owner'}],nativeMode:'standard',nativePermissions:{canSend:true}});app.api.render();await app.api.submit(app.form('native-consent',{acknowledge:'on'},{target:'channel:channel'}));app.api.action('native-mention');app.server.replies.set('/api/live/communities/community/members?limit=30&query=Same',app.response({members:[{id:'one',username:'handle_one',display_name:'Same Name',mentionable:true},{id:'two',username:'handle_two',display_name:'Same Name',mentionable:true}]}));await app.api.submit(app.form('native-mention-search',{query:'Same'}));const html=app.nodes.get('home-mention-results').innerHTML;assert.match(html,/@handle_one/);assert.match(html,/@handle_two/);app.api.action('native-add-mention',{dataset:{account:'two',username:'handle_two'}});assert.equal(app.api.nativeDraft().mentions[0].id,'two');app.nodes.get('home-native-input').value='Hello @handle_two';app.server.replies.set('/api/live/channels/channel/messages',app.response({message:{id:'mention-message',seq:1,channel_id:'channel',text:'Hello @handle_two',revision:1,mention_ids:['two'],created_at:1}},201));await app.api.sendNative();const write=app.calls.find(call=>call.url==='/api/live/channels/channel/messages'&&call.body);assert.deepEqual(Array.from(write.body.mentionIds),['two']);assert.equal(app.api.nativeDraft().mentions.length,0);
});
test('native group add requires an explicit earlier-history review and current management capability',async()=>{
 const app=client();await app.start();const conversation=nativeFixture(app);conversation.kind='group';conversation.name='Test group';conversation.capabilities={canSend:true,canManage:true,canAddMembers:true,canLeave:false};await app.api.openNativeConversation(nativeId);const before=app.calls.filter(c=>c.request.method==='POST').length;await app.api.submit(app.form('native-group-add',{usernames:'friend_b'},{conversation:nativeId}));assert.equal(app.calls.filter(c=>c.request.method==='POST').length,before);app.server.replies.set('/api/messages/conversations/'+nativeId+'/members',app.response({updated:true}));await app.api.submit(app.form('native-group-add',{usernames:'@Friend_B',acknowledgeHistory:'on'},{conversation:nativeId}));const write=app.calls.find(c=>c.url.endsWith('/members')&&c.body);assert.equal(write.body.acknowledgeHistory,true);assert.equal(write.body.acknowledgeStandard,true);assert.equal(write.body.usernames[0],'friend_b');
});
test('native group leave is a confirmed action and clears the active private context',async()=>{
 const app=client();await app.start();const conversation=nativeFixture(app);conversation.kind='group';conversation.capabilities={canLeave:true};await app.api.openNativeConversation(nativeId);let left=false;app.server.replies.set('/api/messages/conversations/'+nativeId+'/leave',()=>{left=true;return app.response({left:true});});app.server.replies.set('/api/messages/conversations',()=>app.response({conversations:left?[]:[conversation]}));app.api.action('native-leave-group');assert.ok(!app.calls.some(c=>c.url.endsWith('/leave')));await app.api.submit(app.form('native-group-leave',{}, {conversation:nativeId}));assert.equal(left,true);assert.equal(app.api.state.nativeId,null);assert.equal(app.api.state.nativeConversations.length,0);
});
test('a delayed bookmark response cannot replace a newer private bookmark revision',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[{...nativeMessage(),revision:1,bookmarkRevision:1,saved:false}]});const held=deferred();app.server.replies.set('/api/messages/messages/message-1/bookmark',held.promise);const saving=app.api.nativeAction('bookmark','message-1',{});app.api.mergeNative([{...nativeMessage(),revision:1,bookmarkRevision:3,saved:false}]);held.resolve(app.response({saved:true,bookmarkRevision:2}));await saving;assert.equal(app.api.state.nativeMessages[0].saved,false);assert.equal(app.api.state.nativeMessages[0].bookmarkRevision,3);
});
function mockEncrypted(app,extra={}){const messenger={status:()=>({phase:'ready',userId:'@native:matrix.example',deviceId:'dedicated-device'}),connect:async()=>{},disconnect:async()=>({locked:true,revocation:'confirmed'}),listRooms:async()=>[],listInvitations:async()=>[],timeline:async()=>[],devices:async()=>[],...extra};Object.assign(app.api.state,{secure:messenger,secureStatus:messenger.status()});return messenger;}
test('normal encrypted enrollment asks only for the ordinary account password and keeps callbacks alive across routes',async()=>{
 const app=client();await app.start();app.server.replies.set('/api/encryption/config',app.response({configured:true,provider:'synapse-jwt',homeserver:'https://matrix.example',nativePasswordAvailable:true}));let callbacks,enrollment;const messenger=mockEncrypted(app);app.api.state.secure=null;app.api.state.secureStatus=null;app.window.VoidSecureMessenger={create:options=>{callbacks=options;return messenger;},async enrollEncryptedMessaging(options){enrollment=options;const created=options.createSecureMessenger({onState:options.onState});options.onReauthenticated({reauthenticatedAt:123});await created.connect();return{messenger:created,session:{userId:'@native:matrix.example',deviceId:'dedicated-device'},resumed:true};}};await app.api.secureConnect();const html=app.nodes.get('home-enrollment-body').innerHTML;assert.match(html,/Voidline account password/);assert.doesNotMatch(html,/name="accessToken"|name="storagePassword"/);await app.api.submit(app.form('secure-enroll',{password:'A native password for unlock'}));assert.equal(enrollment.accountId,'account-a');assert.equal(enrollment.password,'A native password for unlock');assert.equal(app.api.state.session.reauthenticatedAt,123);assert.doesNotMatch(JSON.stringify(app.api.state),/A native password for unlock/);app.api.state.generation++;callbacks.onState({phase:'ready',userId:'@native:matrix.example',deviceId:'changed-after-navigation'});assert.equal(app.api.state.secureStatus.deviceId,'changed-after-navigation');app.api.state.account={...app.api.state.account,id:'another-account'};callbacks.onState({phase:'ready',deviceId:'wrong-account'});assert.equal(app.api.state.secureStatus.deviceId,'changed-after-navigation');
});
test('encrypted invitation preview is read-only and unsupported encryption cannot look accepted',async()=>{
 const app=client();await app.start();let accepted=0;mockEncrypted(app,{listInvitations:async()=>[{roomId:'!invited:example',name:'Unconfirmed room',inviter:'@friend:example',encrypted:false,history:'Joined policy'}],acceptInvitation:async()=>{accepted++;}});await app.api.encryptedInvitations();const html=app.nodes.get('home-encrypted-invitations').innerHTML;assert.match(html,/Encryption is unconfirmed/);assert.match(html,/data-home="secure-invite-accept"[^>]*disabled/);assert.equal(accepted,0);assert.equal(app.api.state.secureRoomId,null);
});
test('pending encrypted acceptance never opens a conversation before synchronized encryption',async()=>{
 const app=client();await app.start();let accepted=0;mockEncrypted(app,{acceptInvitation:async()=>{accepted++;return{roomId:'!waiting:example',joined:true,encrypted:true,pendingSync:true};}});await app.api.encryptedInvitations();await app.api.encryptedInviteAction('accept',{dataset:{room:'!waiting:example'},isConnected:true});assert.equal(accepted,1);assert.equal(app.api.state.secureRoomId,null);assert.equal(app.api.state.secureMessages.length,0);
});
test('message recovery can pause after a persisted stage without claiming a verified restore',async()=>{
 const app=client();await app.start();let progress;mockEncrypted(app,{async setupRecovery(options){options.onProgress({stage:'secret-storage-ready'});progress=app.nodes.get('home-recovery-progress').textContent;throw Error('Provider verification is required');}});await app.api.setupRecovery();assert.match(progress,/secret storage ready/);assert.match(app.nodes.get('home-dialog').innerHTML,/Recovery setup paused/);assert.match(app.nodes.get('home-dialog').innerHTML,/Resume setup/);assert.doesNotMatch(app.nodes.get('home-dialog').innerHTML,/Recovery was verified/);
});
test('replacing a recovery-key acknowledgment preserves the newer dialog and cancels the waiting flow',async()=>{
 const app=client();await app.start();mockEncrypted(app,{async setupRecovery(options){const saved=await options.onRecoveryKey('TEST-ONLY-RECOVERY-KEY');if(!saved)throw Error('Recovery setup canceled');return{ready:true,crossSigningReady:true};}});const setup=app.api.setupRecovery();for(let i=0;i<8;i++)await Promise.resolve();assert.match(app.nodes.get('home-dialog').innerHTML,/TEST-ONLY-RECOVERY-KEY/);app.api.showDialog('New profile dialog','','<p>Unsaved profile controls</p>');await setup;assert.match(app.nodes.get('home-dialog').innerHTML,/Unsaved profile controls/);assert.doesNotMatch(app.nodes.get('home-dialog').innerHTML,/TEST-ONLY-RECOVERY-KEY/);
});
test('provider recovery reauthentication uses only the configured HTTPS service and does not certify recovery',async()=>{
 const app=client();await app.start();app.api.state.enrollmentConfig={homeserver:'https://matrix.example'};let auth;mockEncrypted(app,{async setupRecovery(options){auth=await options.authenticate({operation:'cross-signing',challenge:{session:'test-session',flows:[{stages:['m.login.sso']}]},fallbacks:[{url:'https://matrix.example/_matrix/client/v3/auth/m.login.sso/fallback/web?session=test-session'}]});return{ready:true,crossSigningReady:true,recoveryVerified:false};}});const setup=app.api.setupRecovery();for(let i=0;i<8;i++)await Promise.resolve();assert.match(app.nodes.get('home-dialog').innerHTML,/Open provider verification/);app.api.completeProviderAuthentication(true);await setup;assert.equal(auth.session,'test-session');assert.match(app.nodes.get('home-dialog').innerHTML,/Recovery has not yet been verified/);
 const flow=app.api.secureFlow();const result=await app.api.providerAuthentication({challenge:{session:'other'},fallbacks:[{url:'https://evil.example/steal'}]},flow);assert.equal(result,null);assert.doesNotMatch(app.nodes.get('home-dialog').innerHTML,/href="https:\/\/evil/);
});
test('unconfirmed remote encrypted logout locks locally immediately and preserves newer UI',async()=>{
 const app=client();await app.start();const held=deferred();mockEncrypted(app,{disconnect:()=>held.promise});const disconnecting=app.api.disconnectSecure(true);assert.equal(app.api.state.secure,null);assert.equal(app.api.state.secureMessages.length,0);app.api.showDialog('Current profile','','<p>Preserve these profile controls</p>');held.resolve({locked:true,revocation:'unknown'});const result=await disconnecting;assert.equal(result.revocation,'unknown');assert.match(app.nodes.get('home-dialog').innerHTML,/Preserve these profile controls/);assert.doesNotMatch(app.nodes.get('home-dialog').innerHTML,/confirmed session revocation/);
});


test('browser back to account or chat list clears selected native and encrypted conversation context',async()=>{const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage()]});app.context.location.hash='#you';await app.api.restoreBrowserRoute();assert.equal(app.api.state.nativeId,null);assert.equal(app.api.state.nativeMode,null);assert.match(app.nodes.get('home-root').innerHTML,/Your profile/);app.api.state.secure=mockEncrypted(app);app.api.state.secureRoomId='!old:matrix.example';app.api.state.secureMessages=[{id:'$private',type:'text',text:'Old private text'}];app.context.location.hash='#chats';await app.api.restoreBrowserRoute();assert.equal(app.api.state.secureRoomId,null);assert.equal(app.api.state.secureMessages.length,0);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Old private text/);});
test('late encrypted timeline responses cannot undo a newer refresh',async()=>{const app=client();await app.start();const held=deferred();let calls=0;mockEncrypted(app,{timeline:()=>++calls===1?held.promise:Promise.resolve([{id:'$message',type:'text',sender:'@friend:matrix.example',text:'Newest edit',time:2}])});app.api.state.secureRoomId='!room:matrix.example';app.api.state.secureRooms=[{id:'!room:matrix.example',name:'Encrypted',encrypted:true}];app.api.render();const older=app.api.refreshSecureMessages();await app.api.refreshSecureMessages();held.resolve([{id:'$message',type:'text',sender:'@friend:matrix.example',text:'Stale original',time:1}]);await older;assert.equal(app.api.state.secureMessages[0].text,'Newest edit');});
test('late recovery and fingerprint verification acknowledgments preserve a newer profile editor',async()=>{for(const kind of ['restore','fingerprint']){const app=client();await app.start();const held=deferred();mockEncrypted(app,{restoreRecovery:()=>held.promise,verifyFingerprint:()=>held.promise});const pending=kind==='restore'?app.api.restoreSecureRecovery({recoveryKey:'TEST-ONLY-KEY'}):app.api.verifySecureFingerprint({userId:'@friend:example',deviceId:'device',fingerprint:'PUBLIC-FINGERPRINT'});app.api.showDialog('Profile editing','','<p>Keep these unsaved profile edits</p>');held.resolve({restored:true});await pending;assert.match(app.nodes.get('home-dialog').innerHTML,/Keep these unsaved profile edits/);}});
test('incoming verification events queue without replacing unrelated focused dialogs',async()=>{const app=client();await app.start();mockEncrypted(app);app.api.showDialog('Edit profile','','<p>Unsaved current profile</p>');app.api.receiveSecureVerification({id:'verification-one',userId:'@friend:example',phase:'requested',canAccept:true});assert.match(app.nodes.get('home-dialog').innerHTML,/Unsaved current profile/);assert.equal(app.api.state.verification.id,'verification-one');app.api.action('secure-review-verification');assert.match(app.nodes.get('home-dialog').innerHTML,/Accept verification/);});


test('first-page activity captures a new conversation cohort while paged browsing stays stable',async()=>{const app=client();await app.start();app.server.replies.set('/api/messages/conversations',app.response({conversations:[],page:{scope:'account',currentCursor:'empty-snapshot',offset:0,hasMore:false}}));await app.api.refreshNativeConversations();app.server.replies.set('/api/messages/conversations',app.response({conversations:[{id:nativeId,title:'New incoming friend',kind:'dm',securityMode:'standard',participants:[]}],page:{scope:'account',currentCursor:'new-snapshot',offset:0,hasMore:false}}));await app.api.receiveAccountActivity({detail:{accountId:'account-a',revision:'activity-2',nativeUnread:1}});assert.equal(app.api.state.nativeConversations[0].id,nativeId);const count=app.calls.length;app.api.state.nativeListPageIndex=1;app.api.state.nativeListCursors[1]='stable-page-two';await app.api.receiveAccountActivity({detail:{accountId:'account-a',revision:'activity-3',nativeUnread:2}});assert.equal(app.calls.length,count);assert.equal(app.api.state.nativeListHasNewActivity,true);assert.equal(app.api.state.nativeListCursors[1],'stable-page-two');});
test('healthy live updates bound all conversation-list query variants to a minute while real activity remains immediate',async()=>{
 const app=client();let now=Date.now(),phase='live';class Clock extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}app.context.Date=Clock;app.window.VoidRealtime={create:()=>({state:()=>({phase}),stop(){}})};await app.start();
 const result={conversations:[],page:{scope:'account',currentCursor:'same-cohort',offset:0,hasMore:false}};app.server.replies.set('/api/messages/conversations',app.response(result));app.server.replies.set('/api/messages/conversations?limit=50&cursor=same-cohort',app.response(result));await app.api.refreshNativeConversations();const listCalls=()=>app.calls.filter(call=>call.url.split('?')[0]==='/api/messages/conversations').length,first=listCalls();
 for(let tick=0;tick<11;tick++){now+=5000;await app.api.nativeTick();}assert.equal(listCalls(),first,'cursor-query refreshes are also suppressed while healthy');now+=5000;await app.api.nativeTick();assert.equal(listCalls(),first+1);
 await app.api.receiveAccountActivity({detail:{accountId:'account-a',revision:'actual-new-revision'}});assert.equal(listCalls(),first+2,'new revision catches up immediately');phase='retrying';now+=5000;await app.api.nativeTick();assert.equal(listCalls(),first+3,'an interrupted stream resumes the five-second fallback');
 phase='live';app.server.replies.set('/api/messages/conversations?limit=50&cursor=same-cohort',app.response({error:{code:'temporarily_unavailable',message:'List check interrupted'}},503));assert.equal(await app.api.refreshNativeConversations(),false);assert.match(app.api.state.nativeListError,/interrupted/);const failed=listCalls();app.server.replies.set('/api/messages/conversations?limit=50&cursor=same-cohort',app.response(result));now+=5000;await app.api.nativeTick();assert.equal(listCalls(),failed+1,'a real list failure is retried even if the stream is healthy');
});
test('cached message actions follow current community moderation permissions',async()=>{
 const app=client();await app.start();app.api.state.channelId=nativeId;app.api.state.messages=[{id:'moderated',seq:1,author_id:'other-account',author_name:'Other',author_avatar:'moon',created_at:1700000000000,text:'A community message'}];app.api.state.nativePermissions={canSend:true,canManageMessages:false};let formats=0;app.window.VoidProfilesPanel={avatar:()=>{formats++;return '<span>Avatar</span>';}};let row=app.api.nativeTimelineItems().find(item=>item.key==='message:moderated');assert.doesNotMatch(row.html,/data-native-action="delete"/);app.api.state.nativePermissions.canManageMessages=true;row=app.api.nativeTimelineItems().find(item=>item.key==='message:moderated');assert.match(row.html,/data-native-action="delete"/);assert.equal(formats,2);app.api.state.nativePermissions.canManageMessages=false;row=app.api.nativeTimelineItems().find(item=>item.key==='message:moderated');assert.doesNotMatch(row.html,/data-native-action="delete"/);assert.equal(formats,3);
});
test('cached arrival animations expire once while unchanged message formatting remains reusable',async()=>{
 const app=client();await app.start();const now=Date.now();app.api.state.nativeId=nativeId;app.api.state.nativeMessages=[{...nativeMessage('fresh-cache',1,'Just arrived'),created_at:now}];let formats=0;app.window.VoidProfilesPanel={avatar:()=>{formats++;return '<span>Avatar</span>';}};
 assert.match(app.api.nativeTimelineItems().find(item=>item.key==='message:fresh-cache').html,/is-fresh/);assert.equal(formats,1);
 vm.runInContext('Date.now=()=>'+(now+10000),app.context);
 assert.doesNotMatch(app.api.nativeTimelineItems().find(item=>item.key==='message:fresh-cache').html,/is-fresh/);assert.equal(formats,2,'only the row leaving its arrival window is formatted again');
 app.api.nativeTimelineItems();assert.equal(formats,2,'expired arrival state does not invalidate unchanged history on later refreshes');
});
test('cached history never freezes pending outbox failure and retry state',async()=>{
 const app=client();await app.start();app.api.state.nativeId=nativeId;await app.window.VoidNativeOutbox.importUnconfirmed('account-a','dm:'+nativeId,{clientId:'pending-performance-check',text:'Unconfirmed outgoing message'});await app.api.restoreNativeQueue();let pending=app.api.nativeTimelineItems().find(item=>item.key==='pending:pending-performance-check');assert.match(pending.html,/Failed · not acknowledged|Retry uses/);const row=app.api.nativeQueue()[0];row.error='Another temporary network failure';pending=app.api.nativeTimelineItems().find(item=>item.key==='pending:pending-performance-check');assert.match(pending.html,/Another temporary network failure/);row.status='sending';row.error='';pending=app.api.nativeTimelineItems().find(item=>item.key==='pending:pending-performance-check');assert.match(pending.html,/Pending · waiting for the server/);assert.doesNotMatch(pending.html,/Another temporary network failure/);
});
test('overlapping periodic ticks share the active list check instead of issuing duplicate requests',async()=>{
 const app=client();await app.start();const result={conversations:[],page:{scope:'account',currentCursor:'held-cohort',offset:0,hasMore:false}};app.server.replies.set('/api/messages/conversations',app.response(result));await app.api.refreshNativeConversations();const held=deferred();app.server.replies.set('/api/messages/conversations?limit=50&cursor=held-cohort',held.promise);app.api.state.nativeListCheckedAt=Date.now()-6000;const before=app.calls.length,one=app.api.nativeTick();await app.api.nativeTick();assert.equal(app.calls.slice(before).filter(call=>call.url.startsWith('/api/messages/conversations')).length,1);held.resolve(app.response(result));await one;
});
test('live heartbeat and connection-status updates never rebuild an unchanged message feed',async()=>{
 const app=client(),connections=[];app.window.VoidRealtime={create:options=>{connections.push(options);return{state:()=>({phase:'live'}),stop(){}};}};await app.start();app.api.state.nativeId=nativeId;app.api.state.nativeMode='standard';app.api.state.nativePermissions={canSend:true};app.api.state.nativeMessages=[];app.api.render();const live=connections.at(-1),feed=app.nodes.get('home-native-feed'),label=app.nodes.get('home-native-connection');let paints=0,writes=0,copy='';feed.replaceChildren=()=>{};app.window.VoidNativeTimeline={update(){paints++;},get:()=>({})};Object.defineProperty(label,'textContent',{get:()=>copy,set:value=>{copy=value;writes++;}});
 live.onStatus({phase:'live',copy:'Live updates connected'});for(let heartbeat=0;heartbeat<6;heartbeat++)live.onStatus({phase:'live',copy:'Live updates connected'});assert.equal(copy,'Live updates connected');assert.equal(writes,1);assert.equal(paints,0);live.onStatus({phase:'retrying',copy:'Connection interrupted'});assert.equal(writes,2);assert.equal(paints,0);
});
test('unchanged history reuses formatted rows and reply lookup stays linear while edits invalidate their quotes',async()=>{
 const app=client();await app.start();app.api.state.nativeId=nativeId;app.api.state.nativeMeta={readSeq:0,unreadCount:1};let formats=0;app.window.VoidProfilesPanel={avatar:()=>{formats++;return '<span>Avatar</span>';}};
 const rows=Array.from({length:200},(_,index)=>({id:'perf-'+index,seq:index+1,revision:1,author_id:'another-account',author_name:'Other',author_avatar:'moon',created_at:1700000000000+index*1000,text:'Original '+index,reply_to_id:index?'perf-'+(index-1):null,reactions:[],attachments:[]}));let rescans=0;rows.find=()=>{rescans++;throw Error('A per-reply history rescan is not allowed');};app.api.state.nativeMessages=rows;
 app.api.nativeTimelineItems();assert.equal(formats,200);app.api.nativeTimelineItems();assert.equal(formats,200);assert.equal(rescans,0);
 rows[50].text='Edited source text';rows[50].edited_at=1700000900000;rows[50].revision=2;const edited=app.api.nativeTimelineItems();assert.equal(formats,202);assert.match(edited.find(item=>item.key==='message:perf-51').html,/Edited source text/);
 rows[50].deleted_at=1700000901000;rows[50].revision=3;const deleted=app.api.nativeTimelineItems();assert.match(deleted.find(item=>item.key==='message:perf-51').html,/Deleted message/);assert.doesNotMatch(deleted.find(item=>item.key==='message:perf-51').html,/Edited source text/);
 const before=formats;rows[60].reactions.push({emoji:'👍',count:2,mine:true});rows[70].saved=true;rows[80].authorAvatarMedia={url:'/api/media/'+'f'.repeat(64)};app.api.nativeTimelineItems();assert.equal(formats,before+3,'nested reactions, bookmarks and uploaded avatars invalidate exactly their rows');
 app.api.state.nativeMeta.unreadCount=0;const read=app.api.nativeTimelineItems();assert.ok(!read.some(item=>item.key==='unread'));const unchanged=formats;app.api.nativeTimelineItems();assert.equal(formats,unchanged);
 app.api.lock();app.api.state.account={id:'account-b',displayName:'Second account'};app.api.state.nativeId=nativeId;app.api.state.nativeMessages=rows;app.api.nativeTimelineItems();assert.equal(formats,unchanged+200,'account lock/switch discards private presentation cache');
});

test('native feed scrolling updates Jump to latest immediately without repainting or requesting data',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[nativeMessage()]});const feed=app.nodes.get('home-native-feed'),latest=app.nodes.get('home-native-latest'),input=app.nodes.get('home-native-input');input.value='A draft with its caret';input.selectionStart=4;input.selectionEnd=9;input.focus();let paints=0;feed.replaceChildren=()=>{};app.window.VoidNativeTimeline={update(){paints++;},get:()=>({})};app.api.syncNativeFeed(feed);const before=app.calls.length,initialPaints=paints;feed.scrollHeight=2000;feed.clientHeight=500;
 feed.scrollTop=400;feed.emit('scroll');assert.equal(latest.hidden,false);feed.scrollTop=1490;feed.emit('scroll');assert.equal(latest.hidden,true);assert.equal(app.calls.length,before);assert.equal(paints,initialPaints);assert.equal(app.document.activeElement,input);assert.equal(input.selectionStart,4);assert.equal(input.selectionEnd,9);assert.equal(input.value,'A draft with its caret');assert.ok(feed.eventHandlers.get('scroll').every(handler=>handler.options?.passive===true));
});
test('native More menus close peers, dismiss outside and after actions, and restore Escape focus without stealing the composer',async()=>{
 const app=client({noHover:true});await app.start();await openConsentedNative(app,{messages:[nativeMessage('menu-message')]});
 function menu(){const classes=new Set(['is-touched']),row={classList:{remove(...names){names.forEach(name=>classes.delete(name));},contains:name=>classes.has(name)}},details={open:false,matches:selector=>selector==='.vh-native-more',closest:selector=>selector==='.vh-message'?row:null,contains:node=>node===summary||node===item,querySelector:selector=>selector==='summary'?summary:null},summary={tagName:'SUMMARY',dataset:{},focus(){app.document.activeElement=this;}},item={tagName:'BUTTON',dataset:{nativeAction:'copy',event:'menu-message'},focus(){app.document.activeElement=this;}};for(const control of [summary,item])control.closest=selector=>selector==='.vh-native-more'?details:selector==='.vh-feed .vh-message'?row:selector==='.vh-message-actions'?{}:selector==='button,a'?(control===item?item:null):selector==='button,a,summary,input,textarea,audio,video'?control:null;return{details,summary,item,row};}
 const first=menu(),second=menu(),menus=[first,second];app.document.querySelectorAll=selector=>selector==='.vh-native-more[open]'?menus.filter(m=>m.details.open).map(m=>m.details):selector==='.vh-message.is-touched'?menus.filter(m=>m.row.classList.contains('is-touched')).map(m=>m.row):[];
 first.details.open=true;second.details.open=true;app.listeners.get('toggle')({target:second.details});assert.equal(first.details.open,false);assert.equal(second.details.open,true);
 second.item.focus();let prevented=0;app.listeners.get('keydown')({key:'Escape',target:second.item,defaultPrevented:false,preventDefault(){prevented++;}});assert.equal(prevented,1);assert.equal(second.details.open,false);assert.equal(app.document.activeElement,second.summary);
 second.details.open=true;const input=app.nodes.get('home-native-input');input.focus();app.listeners.get('click')({target:{closest:()=>null},preventDefault(){}});assert.equal(second.details.open,false);assert.equal(app.document.activeElement,input);
 first.details.open=true;first.item.focus();app.listeners.get('click')({target:first.item,preventDefault(){}});for(let i=0;i<8;i++)await Promise.resolve();assert.equal(first.details.open,false);assert.equal(app.document.activeElement,first.summary);assert.equal(app.nodes.get('home-toast').textContent,'Message copied.');
 second.details.open=true;input.focus();app.listeners.get('keydown')({key:'Escape',target:input,defaultPrevented:false,preventDefault(){}});assert.equal(second.details.open,false);assert.equal(app.document.activeElement,input);
});
test('slow optional sidebar refresh never blocks the next queued message and refreshes are coalesced',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const firstAck=deferred(),sidebar=deferred(),sent=[];let lists=0;app.server.replies.set('/api/messages/conversations',()=>{lists++;return lists===1?sidebar.promise:app.response({conversations:[]});});app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',async request=>{const payload=JSON.parse(request.body);sent.push(payload);if(sent.length===1)await firstAck.promise;return app.response({message:{...nativeMessage('unblocked-'+sent.length,sent.length,payload.text),author_id:'account-a'}},201);});
 app.nodes.get('home-native-input').value='First';const first=app.api.sendNative();await until(()=>sent.length===1);app.nodes.get('home-native-input').value='Second';const second=app.api.sendNative();await until(()=>app.api.nativeQueue().some(row=>row.payload.text==='Second'));firstAck.resolve();
 try{await until(()=>sent.length===2);await Promise.all([first,second]);assert.deepEqual(sent.map(payload=>payload.text),['First','Second']);assert.equal(new Set(sent.map(payload=>payload.clientId)).size,2);assert.equal(lists,1,'one sidebar request remains in flight while both sends finish');assert.equal(app.api.nativeQueue().filter(row=>row.status==='accepted').length,2);}finally{sidebar.resolve(app.response({conversations:[]}));}
 await until(()=>lists===2);assert.equal(lists,2,'one follow-up refresh accounts for acknowledgments arriving during the previous check');
});
test('a delayed outgoing sidebar refresh cannot replace the next account or its conversation list',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred();let lists=0;app.server.replies.set('/api/messages/conversations',()=>{lists++;return held.promise;});app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',request=>app.response({message:{...nativeMessage('previous-account-send',1,JSON.parse(request.body).text),author_id:'account-a'}},201));app.nodes.get('home-native-input').value='Old account send';await app.api.sendNative();await until(()=>lists===1);
 app.api.lock();app.api.state.account={...app.server.account,id:'account-next',displayName:'Next account'};app.api.state.session={id:'session-next'};app.api.state.phase='ready';app.api.state.nativeConversations=[{id:'new-conversation',kind:'dm',title:'Next account room',securityMode:'standard',participants:[]}];app.api.render();held.resolve(app.response({conversations:[{id:'old-room',title:'Previous private room',securityMode:'standard'}]}));for(let i=0;i<12;i++)await new Promise(resolve=>setImmediate(resolve));assert.equal(app.api.state.account.id,'account-next');assert.equal(app.api.state.nativeConversations[0].id,'new-conversation');assert.match(app.nodes.get('home-root').innerHTML,/Next account room/);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Previous private room/);
});
test('several Standard messages queue while the first round trip is pending and keep input available',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred(),sent=[];app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',async request=>{const body=JSON.parse(request.body);sent.push(body);if(sent.length===1)await held.promise;return app.response({message:{...nativeMessage('sent-'+sent.length,sent.length,body.text),author_id:'account-a'}},201);});const form=app.form('native-message');app.nodes.get('home-native-input').value='First';const first=app.api.submit(form);await until(()=>sent.length===1);app.nodes.get('home-native-input').value='Second';const second=app.api.submit(form);await until(()=>app.api.nativeQueue().filter(item=>item.status==='queued').length===1);assert.equal(app.api.nativeDraft().enqueueBusy,false);assert.equal(app.nodes.get('home-native-input').value,'');assert.equal(sent.length,1);held.resolve();await Promise.all([first,second]);assert.deepEqual(sent.map(item=>item.text),['First','Second']);assert.equal(new Set(sent.map(item=>item.clientId)).size,2);assert.equal(app.api.state.nativeMessages.length,2);
});
test('cancelling a failed head releases the next queued message without representing cancellation as server deletion',async()=>{
 const app=client();await app.start();await openConsentedNative(app);let fail=true;const sent=[];app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',request=>{const body=JSON.parse(request.body);sent.push(body.text);return fail?app.response({error:{message:'Disconnected after possible commit'}},503):app.response({message:nativeMessage('next',2,body.text)},201);});app.nodes.get('home-native-input').value='Unconfirmed first';await app.api.sendNative();app.nodes.get('home-native-input').value='Next message';await app.api.sendNative();assert.deepEqual(sent,['Unconfirmed first']);fail=false;const failed=app.api.nativeQueue().find(item=>item.status==='failed');await app.api.nativeOutboxAction('cancel',failed.payload.clientId);assert.deepEqual(sent,['Unconfirmed first','Next message']);assert.match(app.nodes.get('home-toast').textContent,/may already exist on the server/);assert.ok(!app.calls.some(call=>call.url.endsWith('/delete')));
});
test('account switch during an in-flight request cannot recreate old queued content or clear the new account composer',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages',held.promise);app.nodes.get('home-native-input').value='Old account body';const sending=app.api.sendNative();await until(()=>app.api.nativeDraft().busy);app.api.lock();app.api.state.account={...app.server.account,id:'account-b'};app.api.state.session={id:'session-b'};app.api.state.phase='ready';app.api.render();held.resolve(app.response({message:nativeMessage('old-result',1,'Old account body')},201));await sending;assert.equal(app.api.state.account.id,'account-b');assert.equal(app.api.state.nativeMessages.length,0);assert.equal((await app.window.VoidNativeOutbox.list('account-a','dm:'+nativeId)).length,0);
});
test('profile/dialog preferences call the document-wide theme controller and reset at lock',async()=>{
 const app=client();await app.start();const applied=[];let resets=0;app.window.VoidTheme={apply:p=>applied.push(p),reset:()=>resets++};app.context.localStorage.setItem('voidline.preferences.v1.account-a',JSON.stringify({font:'19',highContrast:true,reducedMotion:true}));app.api.showDialog('Profile','','<p>Portal surface</p>');app.api.applyPreferences();assert.equal(applied.at(-1).font,'19');assert.equal(applied.at(-1).highContrast,true);assert.equal(applied.at(-1).reducedMotion,true);app.api.lock();assert.equal(resets,1);
});
test('first pane navigation honors saved account and OS reduced motion before starting Web Animations',async()=>{
 for(const scenario of [{name:'normal',saved:false,os:false},{name:'account preference',saved:true,os:false},{name:'OS preference',saved:false,os:true}]){
  const animations=[],storage=new Map([['voidline.preferences.v1.account-a',JSON.stringify({reducedMotion:scenario.saved})]]),app=client({storage,reducedMotion:scenario.os,onAnimate:(node,frames,options)=>{if(node.id==='home-main')animations.push({frames,options});}}),classes=new Set();
  app.document.documentElement.classList={contains:name=>classes.has(name),toggle(name,enabled){if(enabled)classes.add(name);else classes.delete(name);}};
  await app.start();assert.equal(classes.has('vh-reduced-motion'),scenario.saved,'saved account preferences apply before the first ready pane');
  if(scenario.saved||scenario.os)assert.equal(animations.length,0,scenario.name+' disables programmatic pane motion on first navigation');else assert.ok(animations.length>0,'normal navigation still animates');
 }
});
test('sidebar resizing clamps persisted widths per account and supports keyboard boundaries',async()=>{
 const app=client();await app.start();assert.equal(app.api.sidebarWidth(),288);assert.equal(app.api.saveSidebarWidth(999),320);assert.equal(app.api.saveSidebarWidth(100),260);let prevented=0;const target={classList:{contains:name=>name==='vh-sidebar-resize'}};app.listeners.get('keydown')({target,key:'End',preventDefault(){prevented++;}});assert.equal(app.api.sidebarWidth(),320);app.listeners.get('keydown')({target,key:'ArrowLeft',preventDefault(){prevented++;}});assert.equal(app.api.sidebarWidth(),310);app.api.state.account={...app.server.account,id:'other'};assert.equal(app.api.sidebarWidth(),288);assert.equal(prevented,2);
});
test('password changes prepare encrypted credentials before transport and commit only after acknowledgment',async()=>{
 const app=client();await app.start();const events=[],prepared=deferred();app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async options=>{events.push('prepare');assert.equal(options.accountId,'account-a');await prepared.promise;return{commit:async()=>events.push('commit'),abort:async()=>events.push('abort'),retain:async()=>events.push('retain')};}};app.server.replies.set('/api/auth/password/change',()=>{events.push('server');return app.response({account:app.server.account,session:{id:'new'},csrfToken:'new-csrf'});});const changing=app.api.submit(app.form('password-change',{currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'}));await until(()=>events.length===1);assert.deepEqual(events,['prepare']);assert.ok(!app.calls.some(call=>call.url==='/api/auth/password/change'));prepared.resolve();await changing;assert.deepEqual(events,['prepare','server','commit']);assert.equal(app.api.state.session.id,'new');
});
test('password migration aborts before native transport when the account, session, generation or dialog changes while staging',async()=>{
 for(const change of['account','session','generation','dialog']){const app=client();await app.start();const events=[],prepared=deferred();let isCurrent;app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async options=>{isCurrent=options.isCurrent;events.push('prepare');await prepared.promise;return{commit:async()=>events.push('commit'),abort:async()=>events.push('abort'),retain:async()=>events.push('retain')};}};const changing=app.api.submit(app.form('password-change',{currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'}));await until(()=>events.length===1);assert.equal(isCurrent(),true);if(change==='account')app.api.state.account={...app.server.account,id:'another-account'};if(change==='session')app.api.state.session={...app.api.state.session,id:'newer-session'};if(change==='generation')app.api.state.generation++;if(change==='dialog')app.api.showDialog('Current profile','','<p>Preserve newer view</p>');assert.equal(isCurrent(),false);prepared.resolve();await changing;assert.deepEqual(events,['prepare','abort'],change);assert.ok(!app.calls.some(call=>call.url==='/api/auth/password/change'),change);}
});
test('a password acknowledgment from an older session cannot replace a newer same-account session',async()=>{
 const app=client();await app.start();const reply=deferred(),events=[];let isCurrent;app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async options=>{isCurrent=options.isCurrent;return{commit:async()=>{if(!isCurrent())throw Error('session changed');events.push('commit');},abort:async()=>events.push('abort'),retain:async()=>events.push('retain')};}};app.server.replies.set('/api/auth/password/change',()=>reply.promise);const changing=app.api.submit(app.form('password-change',{currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'}));await until(()=>app.calls.some(call=>call.url==='/api/auth/password/change'));app.api.state.session={...app.api.state.session,id:'newer-session'};app.api.state.csrf='newer-csrf';reply.resolve(app.response({account:app.server.account,session:{id:'older-password-response'},csrfToken:'older-csrf'}));await changing;assert.deepEqual(events,['retain']);assert.equal(app.api.state.session.id,'newer-session');assert.equal(app.api.state.csrf,'newer-csrf');
});
test('password-change failures abort definite rejection but preserve pending credentials after an uncertain commit',async()=>{
 for(const status of[400,503]){const app=client();await app.start();const events=[];app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async()=>({commit:async()=>events.push('commit'),abort:async()=>events.push('abort'),retain:async()=>events.push('retain')})};app.server.replies.set('/api/auth/password/change',app.response({error:{message:'Try again'}},status));await app.api.submit(app.form('password-change',{currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'}));assert.deepEqual(events,[status===400?'abort':'retain']);assert.equal(app.api.state.session.id,'session-a');}
});
test('an older credential form cannot release the busy guard of a newer pending password migration',async()=>{
 const app=client();await app.start();const prepared=[deferred(),deferred()],events=[];let index=0;app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async()=>{const id=index++;events.push('prepare'+id);await prepared[id].promise;return{commit:async()=>events.push('commit'+id),abort:async()=>events.push('abort'+id),retain:async()=>events.push('retain'+id)};}};app.server.replies.set('/api/auth/password/change',app.response({account:app.server.account,session:{id:'new'},csrfToken:'new-csrf'}));const fields={currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'};const older=app.api.submit(app.form('password-change',fields));await until(()=>index===1);const newer=app.api.submit(app.form('password-change',fields));await until(()=>index===2);prepared[0].resolve();await older;assert.equal(app.api.state.credentialsBusy,true);assert.ok(events.includes('abort0'));assert.ok(!app.calls.some(call=>call.url==='/api/auth/password/change'));prepared[1].resolve();await newer;assert.equal(app.api.state.credentialsBusy,false);assert.ok(events.includes('commit1'));
});
test('a failed local migration abort retains recoverable wrappers and releases its lock after native rejection',async()=>{
 const app=client();await app.start();const events=[];app.window.VoidSecureMessenger={prepareEncryptedPasswordChange:async()=>({commit:async()=>events.push('commit'),abort:async()=>{events.push('abort');throw Error('IndexedDB unavailable');},retain:async()=>events.push('retain')})};app.server.replies.set('/api/auth/password/change',app.response({error:{message:'Native password rejected'}},400));await app.api.submit(app.form('password-change',{currentPassword:'current long password',newPassword:'new long password',passwordConfirm:'new long password'}));assert.deepEqual(events,['abort','retain']);assert.equal(app.api.state.session.id,'session-a');assert.equal(app.api.state.credentialsBusy,false);
});
test('incoming encrypted writer requests preserve the open dialog until an explicit approval releases that writer',async()=>{
 const app=client();await app.start();let releases=0;const messenger=mockEncrypted(app,{respondToWriterHandoff:async(id,approve)=>{assert.equal(id,'request-one');assert.equal(approve,true);releases++;return{released:true};},status:()=>({phase:'locked'})});app.api.showDialog('Profile editing','','<p>Keep unsaved changes</p>');app.api.receiveWriterHandoff({type:'writer-handoff-request',requestId:'request-one',expiresAt:Date.now()+15000});assert.equal(releases,0);assert.match(app.nodes.get('home-dialog').innerHTML,/Keep unsaved changes/);app.api.action('secure-handoff-review');assert.match(app.nodes.get('home-dialog').innerHTML,/Save and switch/);await app.api.action('secure-handoff-approve');assert.equal(releases,1);assert.equal(app.api.state.secureStatus.phase,'locked');assert.equal(app.api.state.secure,messenger);
});
test('encrypted sidebar previews use locally supplied plaintext only under the selected preview preference',async()=>{
 const app=client();await app.start();app.api.state.secureStatus={phase:'ready',userId:'@me:example'};const target={kind:'matrix',isDirect:true,lastMessage:{type:'text',text:'Locally decrypted text',sender:'@friend:example',senderName:'Friend'}};assert.doesNotMatch(app.api.conversationPreview(target,'',{}),/Locally decrypted text/);app.window.VoidOrganize={getPreferences:()=>({notifications:{preview:'full'}})};assert.match(app.api.conversationPreview(target,'',{}),/Locally decrypted text/);target.lastMessage={type:'unavailable',unavailable:true};assert.match(app.api.conversationPreview(target,'',{}),/unavailable on this device/);app.api.state.secureStatus={phase:'locked'};assert.match(app.api.conversationPreview(target,'',{}),/Locked/);assert.ok(!app.calls.some(call=>call.request.method==='POST'));
});
test('a committed attachment stays queued if refreshing its status fails',async()=>{
 const app=client();await app.start();await openConsentedNative(app);await app.api.drainNativeQueue();
 const outbox=app.window.VoidNativeOutbox;app.context.navigator.onLine=false;
 app.window.VoidNativeOutbox={...outbox,list:async()=>{throw Error('Outbox refresh interrupted');}};
 const asset={id:'a'.repeat(64)};
 await app.api.queueNativeAttachment(asset,'This is the attachment caption');
 const rows=await outbox.list('account-a','dm:'+nativeId);
 assert.equal(rows.length,1);assert.equal(rows[0].status,'queued');assert.deepEqual([...rows[0].payload.attachmentIds],[asset.id]);
 assert.equal(app.api.nativeQueue()[0].payload.clientId,rows[0].payload.clientId);
});
test('native attachment rendering accepts only authenticated local asset routes and tombstones remove the media',async()=>{
 const app=client();await app.start();const id='a'.repeat(64),message={...nativeMessage('file-message',1,''),attachments:[{id,url:'/api/media/'+id,filename:'photo.webp',contentType:'image/webp',bytes:32,width:20,height:20},{id:'bad',url:'https://tracking.example/image',filename:'bad',contentType:'image/png'}]};await openConsentedNative(app,{messages:[message]});assert.match(app.nodes.get('home-native-feed').innerHTML,new RegExp('/api/media/'+id));assert.doesNotMatch(app.nodes.get('home-native-feed').innerHTML,/tracking\.example/);app.api.mergeNative([{...message,deleted_at:1,revision:50}]);app.api.render();assert.doesNotMatch(app.nodes.get('home-native-feed').innerHTML,new RegExp('/api/media/'+id));
});

(async()=>{test('registered collection page is a real routable destination and unregistered pages stay inaccessible',async()=>{
 const app=client();await app.start();let entries=0;app.window.VoidHome.registerExtension({id:'collection-fixture',pageId:'collection',pageHTML:()=>'<section id="test-collection"><h1>Collection</h1></section>',onPage:()=>{entries++;}});
 assert.equal(app.window.VoidHome.openPage('unregistered-private-page'),false);assert.equal(app.api.state.view,'chats');
 assert.equal(app.window.VoidHome.openPage('collection'),true);await Promise.resolve();assert.equal(app.api.state.view,'collection');assert.equal(entries,1);assert.match(app.nodes.get('home-root').innerHTML,/is-extension-page/);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/<aside class="vh-sidebar"/);assert.match(app.nodes.get('home-main').innerHTML||app.nodes.get('home-root').innerHTML,/test-collection/);
 app.context.location.hash='#collection';assert.equal(app.api.route().view,'collection');await app.api.resume();assert.equal(app.api.state.view,'collection');assert.equal(entries,2);
 app.context.location.hash='#unregistered-private-page';assert.equal(app.api.route().view,'chats');
});
test('returning-account Collection stays eligible for the mobile main pane when conversation lists are populated',async()=>{
 // The harness cannot lay out CSS. Combine the actual returning-account shell
 // with the production hide-rule contract that previously blanked this view.
 const css=fs.readFileSync(path.join(__dirname,'../dist/home.css'),'utf8');
 const mainHideSelectors=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([,selector,body])=>selector.includes('.vh-layout')&&selector.includes('>.vh-main')&&/display\s*:\s*none/.test(body)).map(([,selector])=>selector.trim());
 assert(mainHideSelectors.length>0,'the mobile list-only main-hide rule is present');
 for(const selector of mainHideSelectors)assert.match(selector,/:not\(\.is-extension-page\)/,'extension destinations must be excluded from list-only main hiding');
 for(const populated of ['native','secure','both']){
  const app=client();await app.start();
  app.window.VoidHome.registerExtension({id:'returning-collection',pageId:'collection',pageHTML:()=>'<section id="returning-collection-content">Collection</section>'});
  app.api.state.nativeConversations=populated==='secure'?[]:[{id:'existing-native',name:'Existing conversation'}];
  app.api.state.secureRooms=populated==='native'?[]:[{id:'!existing:example',name:'Existing encrypted conversation'}];
  app.window.VoidHome.openPage('collection');
  const html=app.nodes.get('home-root').innerHTML;
  assert.match(html,/class="vh-layout is-extension-page [^"]*" data-view="collection" data-has-locations="true"/);
  assert.match(html,/returning-collection-content/);assert.doesNotMatch(html,/<aside class="vh-sidebar"/);
  assert.equal(app.api.state.nativeConversations.length,populated==='secure'?0:1);
  assert.equal(app.api.state.secureRooms.length,populated==='native'?0:1);
 }
});
test('entering collection captures the Standard draft and invalidates conversation selection without joining or sending',async()=>{
 const app=client();await app.start();app.window.VoidHome.registerExtension({id:'collection-fixture',pageId:'collection',pageHTML:()=>'<section>Collection</section>'});
 const state=app.api.state;state.nativeId='draft-conversation';state.nativeMode='standard';state.nativePermissions={canSend:true};const draft=app.api.nativeDraft();draft.text='Unsent before collection';const generation=state.generation;
 assert.equal(app.window.VoidHome.openPage('collection'),true);assert.equal(state.nativeId,null);assert.equal(state.channelId,null);assert.equal(state.secureRoomId,null);assert(state.generation>generation);state.nativeId='draft-conversation';state.nativeMode='standard';assert.equal(app.api.nativeDraft().text,'Unsent before collection');assert.equal(app.calls.filter(call=>call.request.method==='POST').length,0);
});
test('same collection page rerenders retain scroll and leaving invokes its lifecycle cleanup',async()=>{
 const app=client();await app.start();let left=0;app.window.VoidHome.registerExtension({id:'collection-position-fixture',pageId:'collection',pageHTML:()=>'<section>Loaded collection</section>',onPageLeave:()=>{left++;}});app.window.VoidHome.openPage('collection');app.nodes.get('home-main').scrollTop=487;app.api.render();assert.equal(app.nodes.get('home-main').scrollTop,487);assert.equal(left,0);app.api.view('chats');assert.equal(left,1);app.window.VoidHome.openPage('collection');app.context.location.hash='#you';await app.api.resume();assert.equal(left,2);assert.equal(app.api.state.view,'you');
});
test('a delayed initial route refresh cannot replace newer navigation, a profile dialog or a locked account',async()=>{
 for(const change of ['navigation','dialog','lock']){
  const app=client();await app.start();app.window.VoidHome.registerExtension({id:'delayed-collection',pageId:'collection',pageHTML:()=>'<p>Collection</p>'});
  app.api.state.nativeListLoaded=false;const held=deferred();app.server.replies.set('/api/messages/conversations',held.promise);app.context.location.hash='#collection';const pending=app.api.resume();
  if(change==='navigation')app.api.view('you');
  if(change==='dialog')app.api.showDialog('Profile editor','','<input id="unsaved-profile" value="Still editing">');
  if(change==='lock'){app.api.lock();app.api.state.phase='welcome';}
  held.resolve(app.response({conversations:[]}));await pending;
  assert.notEqual(app.api.state.view,'collection',change);
  if(change==='navigation')assert.equal(app.api.state.view,'you');
  if(change==='dialog')assert.match(app.nodes.get('home-dialog').innerHTML,/unsaved-profile/);
  if(change==='lock'){assert.equal(app.api.state.account,null);assert.equal(app.api.state.phase,'welcome');}
 }
});
test('a newer browser restoration wins and user navigation writes its own route during an older restoration',async()=>{
 const app=client();await app.start();app.api.state.nativeListLoaded=false;const first=deferred(),second=deferred();let reads=0;
 app.server.replies.set('/api/messages/conversations',()=>++reads===1?first.promise:second.promise);
 app.context.location.hash='#servers';const older=app.api.restoreBrowserRoute();app.context.location.hash='#you';const newer=app.api.restoreBrowserRoute();second.resolve(app.response({conversations:[]}));await newer;first.resolve(app.response({conversations:[]}));await older;assert.equal(app.api.state.view,'you');
 app.api.state.nativeListLoaded=false;const held=deferred();app.server.replies.set('/api/messages/conversations',held.promise);app.context.location.hash='#servers';const pending=app.api.restoreBrowserRoute();app.api.view('chats');assert.equal(app.context.location.hash,'#chats');held.resolve(app.response({conversations:[]}));await pending;assert.equal(app.api.state.view,'chats');assert.equal(app.context.location.hash,'#chats');
});
test('community route follow-ups cannot open an old channel or source after newer navigation or a profile dialog',async()=>{
 for(const method of ['resume','navigate'])for(const change of ['navigation','dialog','lock']){
  const app=client();await app.start();app.api.state.communities=[{id:'community-a',name:'Community A'}];
  const held=deferred();app.server.replies.set('/api/live/communities/community-a/channels',held.promise);
  const target={communityId:'community-a',channelId:'channel-a',messageId:'old-source'};
  app.context.location.hash='#servers/community-a/channels/channel-a/messages/old-source';const pending=method==='resume'?app.api.resume():app.api.navigate(target);
  if(change==='navigation')app.api.view('you');
  if(change==='dialog')app.api.showDialog('Profile editor','','<input id="keep-profile">');
  if(change==='lock'){app.api.lock();app.api.state.phase='welcome';}
  held.resolve(app.response({channels:[{id:'channel-a',name:'old-channel'}]}));await pending;
  assert.ok(!app.calls.some(call=>call.url.includes('/api/live/channels/channel-a/messages')||call.url==='/api/live/messages/old-source'),method+': '+change);
  assert.equal(app.api.state.channelId,null);
  if(change==='navigation')assert.equal(app.api.state.view,'you');
  if(change==='dialog')assert.match(app.nodes.get('home-dialog').innerHTML,/keep-profile/);
  if(change==='lock')assert.equal(app.api.state.account,null);
 }
});
test('delayed native route detail cannot fetch an old source after newer navigation',async()=>{
 for(const method of ['resume','navigate']){
  const app=client();await app.start();nativeFixture(app);const held=deferred();app.server.replies.set('/api/messages/conversations/'+nativeId,held.promise);
  app.context.location.hash='#messages/'+nativeId+'/messages/old-source';const pending=method==='resume'?app.api.resume():app.api.navigate({nativeConversationId:nativeId,messageId:'old-source'});
  app.api.view('you');held.resolve(app.response({conversation:{id:nativeId,securityMode:'standard'}}));await pending;
  assert.equal(app.api.state.view,'you');assert.equal(app.api.state.nativeId,null);assert.ok(!app.calls.some(call=>call.url==='/api/messages/messages/old-source'));
 }
});
test('direct community rail and conversation destinations leave collection exactly once after validation',async()=>{
 const app=client();await app.start();let left=0,lastTop=0;
 app.window.VoidHome.registerExtension({id:'direct-collection',pageId:'collection',pageHTML:()=>'<p>Collection</p>',onPageLeave(){left++;lastTop=app.nodes.get('home-main').scrollTop;}});
 app.window.VoidHome.openPage('collection');await app.api.openCommunity('unjoined');assert.equal(left,0);
 app.api.state.communities=[{id:'community-a',name:'Community A'}];app.server.replies.set('/api/live/communities/community-a/channels',app.response({channels:[{id:'channel-a',name:'general'}]}));app.server.replies.set('/api/live/channels/channel-a/messages?limit=50',app.response({messages:[],page:{hasMore:false},securityMode:'standard',permissions:{canSend:true}}));
 app.nodes.get('home-main').scrollTop=391;
 app.listeners.get('click')({target:{closest:()=>({dataset:{homeCommunity:'community-a'}})},preventDefault(){}});
 assert.equal(app.api.state.view,'servers');assert.equal(left,1);assert.equal(lastTop,391);await until(()=>app.api.state.channels.length===1);await app.api.openChannel('channel-a');assert.equal(left,1);
 app.window.VoidHome.openPage('collection');app.api.state.channels=[{id:'channel-a',name:'general'}];await app.api.openChannel('channel-a');assert.equal(left,2);
 app.window.VoidHome.openPage('collection');nativeFixture(app);await app.api.openNativeConversation(nativeId);assert.equal(left,3);
 app.window.VoidHome.openPage('collection');mockEncrypted(app);app.api.state.secureRooms=[{id:'!room:example',name:'Private',encrypted:true}];await app.api.openSecureRoom('!room:example');assert.equal(left,4);
});
test('collection rerender preserves only the same account main position and contained input selection',async()=>{
 const app=client();await app.start();app.window.VoidHome.registerExtension({id:'focused-collection',pageId:'collection',pageHTML:()=>'<input id="collection-query" value="halo">'});app.window.VoidHome.openPage('collection');
 const lookup=app.document.getElementById;app.document.getElementById=id=>{const value=lookup(id);if(id==='home-main')value.contains=child=>child?.id==='collection-query';if(id==='collection-query')value.setSelectionRange=(start,end)=>{value.selectionStart=start;value.selectionEnd=end;};return value;};
 const main=app.document.getElementById('home-main'),input=app.document.getElementById('collection-query');main.scrollTop=412;main.scrollLeft=9;input.selectionStart=1;input.selectionEnd=3;input.focus();app.api.render();const restored=app.document.getElementById('collection-query');assert.notEqual(restored,input);assert.equal(app.document.activeElement,restored);assert.equal(restored.selectionStart,1);assert.equal(restored.selectionEnd,3);assert.equal(app.document.getElementById('home-main').scrollTop,412);assert.equal(app.document.getElementById('home-main').scrollLeft,9);
 const outside=app.document.createElement('input');outside.id='profile-dialog-field';outside.focus();app.api.render();assert.equal(app.document.activeElement,outside);
 app.api.state.account={...app.api.state.account,id:'account-b'};app.api.render();assert.equal(app.document.getElementById('home-main').scrollTop,0);assert.equal(app.document.getElementById('home-main').scrollLeft,0);
});
test('standard messaging is acknowledged once per account on this device and then covers channels, other conversations and new tabs',async()=>{
 const stored=new Map(),app=client({storage:stored});await app.start();nativeFixture(app,{messages:[nativeMessage()]});await app.api.openNativeConversation(nativeId);
 assert.match(app.nodes.get('home-root').innerHTML,/Review standard messaging/);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/id="home-native-input"/);
 await app.api.submit(app.form('native-consent',{acknowledge:'on'},{target:'dm:'+nativeId}));assert.equal(stored.get('voidline.standard.ack.v2.account-a'),'yes');
 Object.assign(app.api.state,{view:'servers',nativeId:null,communityId:'community',channelId:'channel',channels:[{id:'channel',name:'general'}],communities:[{id:'community',name:'Community',role:'owner'}],nativeMode:'standard',nativePermissions:{canSend:true}});app.api.render();
 assert.match(app.nodes.get('home-root').innerHTML,/id="home-native-input"/);assert.doesNotMatch(app.nodes.get('home-root').innerHTML,/Review standard messaging/);
 const tab=client({storage:stored});await tab.start();nativeFixture(tab,{messages:[nativeMessage()]});await tab.api.openNativeConversation(nativeId);
 assert.match(tab.nodes.get('home-root').innerHTML,/id="home-native-input"/);assert.doesNotMatch(tab.nodes.get('home-root').innerHTML,/Review standard messaging/);
 tab.api.action('new-message');const dialog=tab.nodes.get('home-dialog').innerHTML;assert.match(dialog,/name="acknowledge" value="on"/);assert.doesNotMatch(dialog,/type="checkbox" name="acknowledge"/);
 const fresh=client();await fresh.start();fresh.api.action('new-message');assert.match(fresh.nodes.get('home-dialog').innerHTML,/type="checkbox" name="acknowledge" required/);
});
test('a new server takes its icon from its name when the field is blank and opens the channel the server created',async()=>{
 const app=client();await app.start();app.server.communities=[{id:'new-server',name:'Our chosen room',role:'owner'}];app.server.replies.set('/api/live/communities',request=>request.method==='POST'?app.response({community:{id:'new-server'},channel:{id:'general-new',name:'general'}}):app.response({communities:app.server.communities}));app.server.replies.set('/api/live/communities/new-server/channels',app.response({channels:[{id:'general-new',name:'general'}]}));app.server.replies.set('/api/live/channels/general-new/messages?limit=50',app.response({messages:[],page:{hasMore:false},changeCursor:0,securityMode:'standard',permissions:{canSend:true,canManageMessages:false}}));
 await app.api.submit(app.form('create',{name:'Our chosen room',description:'',icon:''}));const write=app.calls.find(c=>c.request.method==='POST');assert.equal(write.body.icon,'OC');assert.equal(app.api.state.communityId,'new-server');assert.equal(app.api.state.channelId,'general-new');
});
test('chat rows show message text by default, drop the per-row storage label and hide encrypted options that are not configured',async()=>{
 const app=client();await app.start();nativeFixture(app,{messages:[nativeMessage()]});app.api.state.view='chats';app.api.render();const html=app.nodes.get('home-root').innerHTML;
 assert.doesNotMatch(html,/server-stored/);assert.doesNotMatch(html,/Message preview hidden/);assert.doesNotMatch(html,/Encrypted messaging options/);
});
test('direct conversations mark own messages for bubbles, show clock-only times and keep stable avatar tones; channels stay rows',async()=>{
 const app=client();await app.start();nativeFixture(app,{messages:[nativeMessage('theirs',1,'From a friend'),{...nativeMessage('mine',2,'From this account'),author_id:'account-a',author_name:'Night A'}]});await app.api.openNativeConversation(nativeId);
 const html=app.nodes.get('home-root').innerHTML,theirs=html.match(/<article class="([^"]*)" data-native-key="message:theirs"/),mine=html.match(/<article class="([^"]*)" data-native-key="message:mine"/);
 assert.match(html,/id="home-native-feed" class="vh-feed vh-feed-direct"/);assert.ok(theirs&&!/is-own/.test(theirs[1]));assert.ok(mine&&/\bis-own\b/.test(mine[1]));
 assert.ok(!/is-fresh/.test(theirs[1]),'an old message does not replay the arrival animation');
 const tones=[...html.matchAll(/class="vh-avatar vh-message-profile" data-tone="(\d)"/g)].map(match=>match[1]);assert.equal(tones.length,2);assert.ok(tones.every(tone=>Number(tone)>=0&&Number(tone)<8));
 const shown=html.match(/<time title="[^"]*">([^<]*)<\/time>/)[1];assert.ok(shown.length<=11&&!/2023|Nov/.test(shown),'the visible time is a clock time; the day comes from the separator');
 const live=client();await live.start();nativeFixture(live,{messages:[{...nativeMessage('arriving',1,'Just arrived'),created_at:Date.now()},{...nativeMessage('sent',2,'Just sent'),author_id:'account-a',created_at:Date.now()}]});await live.api.openNativeConversation(nativeId);
 const arrived=live.nodes.get('home-root').innerHTML;assert.match(arrived,/<article class="vh-message is-fresh" data-native-key="message:arriving"/);assert.doesNotMatch(arrived.match(/<article class="([^"]*)" data-native-key="message:sent"/)[1],/is-fresh/);
 Object.assign(app.api.state,{view:'servers',nativeId:null,communityId:'community',channelId:'channel',channels:[{id:'channel',name:'general'}],communities:[{id:'community',name:'Community',role:'owner'}],nativeMode:'standard',nativePermissions:{canSend:true}});app.api.render();
 const server=app.nodes.get('home-root').innerHTML;assert.match(server,/id="home-native-feed" class="vh-feed"/);assert.doesNotMatch(server,/data-filter="dms"/);assert.match(server,/data-filter="favorites"/);
});
test('conversation identities keep a group glyph, use a permitted DM avatar and never infer Matrix identity',async()=>{
 const app=client();await app.start();const id='a'.repeat(64),person={id:'account-b',username:'friend_b',displayName:'Friend',avatar:'leaf',avatarMedia:{id,url:'/api/media/'+id},nameStyle:'serif',profileAvailable:true},rendered=[];
 app.window.VoidProfilesPanel={avatar:profile=>{rendered.push(profile);return '<img src="'+profile.avatarMedia.url+'" alt="">';}};
 app.api.state.nativeConversations=[{id:nativeId,kind:'group',name:'Our group',participants:[person]},{id:'dm-conversation',kind:'dm',participants:[person]}];app.api.state.secureRooms=[{id:'!friend:example',name:'Friend',isDirect:true}];
 const targets=app.api.getConversationTargets(),group=targets.find(t=>t.targetId===nativeId),dm=targets.find(t=>t.targetId==='dm-conversation'),encrypted=targets.find(t=>t.kind==='matrix');
 assert.match(app.api.locationRows([group]),/<svg class="vh-icon"/);assert.equal(rendered.length,0);assert.match(app.api.locationRows([dm]),new RegExp('/api/media/'+id));assert.equal(rendered[0],person);assert.match(app.api.locationRows([dm]),/data-name-style="serif"/);
 const before=rendered.length;const matrix=app.api.locationRows([encrypted]);assert.equal(rendered.length,before);assert.doesNotMatch(matrix,/<img|data-name-style="serif"/);assert.match(matrix,/>F<\/span>/);
});
test('native group participants use the projected static avatar without replacing the composer or conversation',async()=>{
 const app=client();await app.start();await openConsentedNative(app);const input=app.nodes.get('home-native-input');input.value='Keep this group draft';input.selectionStart=3;input.selectionEnd=7;input.focus();const id='b'.repeat(64),person={id:'account-b',username:'friend_b',displayName:'Friend',avatar:'spark',nameStyle:'mono',profileAvailable:true,avatarMedia:{id,url:'/api/media/'+id,posterUrl:'/api/media/'+id,isGif:true,animationUrl:'/api/media/'+id+'/animation'}},rendered=[];
 app.window.VoidProfilesPanel={avatar:profile=>{rendered.push(profile);return '<img src="'+profile.avatarMedia.posterUrl+'" alt="">';}};app.server.replies.set('/api/messages/conversations/'+nativeId,app.response({conversation:{id:nativeId,kind:'group',name:'Our group',participants:[person],capabilities:{}}}));await app.api.nativeParticipants();
 const html=app.nodes.get('home-native-members').innerHTML;assert.equal(rendered[0].avatarMedia.id,id);assert.match(html,new RegExp('src="/api/media/'+id+'"'));assert.doesNotMatch(html,/src="[^"]+\/animation/);assert.match(html,/data-account="account-b"/);assert.match(html,/data-name-style="mono"/);assert.equal(app.api.state.nativeId,nativeId);assert.equal(app.nodes.get('home-native-input'),input);assert.equal(input.value,'Keep this group draft');assert.equal(input.selectionStart,3);
});
test('community member and mention rows reuse projected avatars while unavailable profiles remain initials',async()=>{
 const app=client();await app.start();const id='c'.repeat(64),member={id:'account-b',username:'friend_b',display_name:'Friend',avatar:'orbit',nameStyle:'serif',profileAvailable:true,avatarMedia:{id,url:'/api/media/'+id}},rendered=[];app.window.VoidProfilesPanel={avatar:profile=>{rendered.push(profile);return '<img src="'+profile.avatarMedia.url+'" alt="">';}};app.api.state.communityId='community';app.server.replies.set('/api/live/communities/community/members',app.response({members:[member],total:1}));await app.api.members();assert.match(app.nodes.get('home-members').innerHTML,new RegExp('/api/media/'+id));assert.match(app.nodes.get('home-members').innerHTML,/data-home="native-profile" data-account="account-b"/);
 app.api.showDialog('Mention','','<div id="home-mention-results"></div>');app.server.replies.set('/api/live/communities/community/members?limit=30&query=Friend',app.response({members:[member]}));await app.api.searchMentionMembers({query:'Friend'});assert.match(app.nodes.get('home-mention-results').innerHTML,new RegExp('/api/media/'+id));assert.equal(rendered.length,2);
 assert.equal(app.api.avatarHTML({...member,profileAvailable:false},'Hidden'),'H');assert.equal(app.api.avatarHTML(undefined,'Matrix friend'),'M');assert.equal(rendered.length,2);
});
test('name style projection is allowlisted, obeys viewer simplicity and invalidates cached authors without navigation',async()=>{
 const app=client();await app.start();app.api.state.nativeId=nativeId;app.api.state.nativeMessages=[{...nativeMessage(),author_name_style:'serif'}];let simple=false;app.window.VoidTheme={state:()=>({simpleProfiles:simple})};assert.match(app.api.nativeTimelineItems().find(item=>item.key==='message:message-1').html,/data-name-style="serif"/);simple=true;assert.match(app.api.nativeTimelineItems().find(item=>item.key==='message:message-1').html,/data-name-style="plain"/);simple=false;assert.equal(app.api.identityNameStyle('bad" onclick="run()'),'plain');assert.equal(app.api.state.nativeId,nativeId);
});
test('conflict errors retain the parsed current profile for an explicit editor rebase',async()=>{
 const app=client();await app.start();const current={profile:{revision:12,displayName:'Current server name'}};app.server.replies.set('/api/profiles/me',app.response({...current,error:{code:'profile_conflict',message:'Profile changed elsewhere'}},409));await assert.rejects(app.api.request('/api/profiles/me',{displayName:'New name'}),error=>error.status===409&&error.code==='profile_conflict'&&error.response.profile.revision===12);
});
test('simple profile appearance is account-scoped, restored and reset when the session locks',async()=>{
 const store=new Map(),app=client({storage:store});await app.start();app.api.action('appearance');assert.match(app.nodes.get('home-dialog').innerHTML,/name="simpleProfiles"/);await app.api.submit(app.form('appearance',{font:'17',simpleProfiles:'on'}));assert.equal(JSON.parse(store.get('voidline.preferences.v1.account-a')).simpleProfiles,true);assert.equal(app.document.documentElement.dataset.vhSimpleProfiles,'true');assert.equal(app.document.body.dataset.vhSimpleProfiles,'true');app.api.lock();assert.equal(app.document.documentElement.dataset.vhSimpleProfiles,'false');app.api.state.account={...app.server.account,id:'account-b'};app.api.applyPreferences();assert.equal(app.document.documentElement.dataset.vhSimpleProfiles,'false');assert.equal(JSON.parse(store.get('voidline.preferences.v1.account-a')).simpleProfiles,true);
});
test('actual identity labels receive scoped fonts and viewer controls immediately restore the app font',()=>{
 const {JSDOM}=require('jsdom'),css=fs.readFileSync(path.join(__dirname,'../dist/home.css'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../dist/social.css'),'utf8'),dom=new JSDOM('<style>'+css+'</style><button class="vh-author-button" data-name-style="serif">Author</button><span class="vh-conversation-title"><b data-name-style="serif">DM</b></span><article class="vh-list-row"><div><b data-name-style="serif">Member</b></div></article><button class="vh-search-result"><b data-name-style="serif">Mention</b></button><div class="vs-person-name"><b data-name-style="mono">Friend</b></div>');
 try{const doc=dom.window.document,labels=[...doc.querySelectorAll('[data-name-style]')],font=node=>dom.window.getComputedStyle(node).fontFamily;for(const label of labels.slice(0,4))assert.match(font(label),/Georgia/);assert.match(font(labels[4]),/monospace/);doc.documentElement.dataset.vhSimpleProfiles='true';for(const label of labels)assert.doesNotMatch(font(label),/Georgia|monospace/);delete doc.documentElement.dataset.vhSimpleProfiles;assert.match(font(labels[0]),/Georgia/);doc.documentElement.classList.add('vh-high-contrast');for(const label of labels)assert.doesNotMatch(font(label),/Georgia|monospace/);}finally{dom.window.close();}
});
test('a profile-only native cursor update changes loaded authors without fetching history or replacing draft, caret or dialog',async()=>{
 const app=client();await app.start();await openConsentedNative(app,{messages:[{...nativeMessage('loaded-one',1,'First text'),revision:6,authorRevision:2},{...nativeMessage('loaded-two',2,'Second text'),revision:7,authorRevision:2}]});const input=app.nodes.get('home-native-input'),feed=app.nodes.get('home-native-feed');input.value='Keep typing here';input.selectionStart=4;input.selectionEnd=9;input.focus();feed.scrollTop=160;app.api.showDialog('Current profile editor','','<textarea>Unsaved edits stay here</textarea>');const dialog=app.nodes.get('home-dialog'),dialogHTML=dialog.innerHTML,before=app.calls.length,id='e'.repeat(64);
 app.server.replies.set('/api/messages/conversations/'+nativeId+'/messages?after=2&changesAfter=1&limit=100',app.response({messages:[],changes:[],authorProfiles:[{author_id:'account-b',author_name:'Renamed friend',author_username:'friend_b',author_avatar:'leaf',authorAvatarMedia:{id,url:'/api/media/'+id},author_avatar_media_id:id,author_profile_available:true,author_name_style:'serif',authorRevision:3}],changeCursor:12,securityMode:'standard'}));await app.api.refreshNativeMessages();
 assert.equal(app.api.state.nativeMessages.length,2);for(const message of app.api.state.nativeMessages){assert.equal(message.author_name,'Renamed friend');assert.equal(message.author_name_style,'serif');assert.equal(message.authorAvatarMedia.id,id);assert.equal(message.authorRevision,3);}assert.equal(app.api.state.nativeMessages[0].text,'First text');assert.equal(app.api.state.nativeMessages[1].revision,7);assert.equal(app.calls.length,before+1);assert.equal(app.api.state.nativeId,nativeId);assert.equal(app.nodes.get('home-native-input'),input);assert.equal(input.value,'Keep typing here');assert.equal(input.selectionStart,4);assert.equal(input.selectionEnd,9);assert.equal(feed.scrollTop,160);assert.equal(dialog.innerHTML,dialogHTML);
});
test('native author revisions advance independently and older identity never rolls back newer content, tombstones or profile projections',async()=>{
 const app=client();await app.start();app.api.state.nativeId=nativeId;const original={...nativeMessage('revision-source',1,'Original text'),revision:10,authorRevision:2};app.api.state.nativeMessages=[original,{...nativeMessage('second-source',2,'Other loaded text'),revision:8,authorRevision:2}];app.api.mergeNative([{...original,author_name:'Latest name',author_name_style:'mono',authorRevision:4,text:'Stale same-revision body'}]);assert.equal(app.api.state.nativeMessages[0].text,'Original text');assert.equal(app.api.state.nativeMessages[0].revision,10);assert.equal(app.api.state.nativeMessages[1].author_name,'Latest name');
 app.api.applyNativeAuthors([{author_id:'account-b',author_name:'Older name',authorRevision:3}]);assert.equal(app.api.state.nativeMessages[0].author_name,'Latest name');app.api.mergeNative([{...original,revision:11,text:'Current acknowledged edit',author_name:'Old name',authorRevision:2},{...nativeMessage('new-source',3,'A newly fetched row'),revision:1,authorRevision:2}]);assert.equal(app.api.state.nativeMessages[0].text,'Current acknowledged edit');for(const message of app.api.state.nativeMessages)assert.equal(message.author_name,'Latest name');
 app.api.mergeNative([{...app.api.state.nativeMessages[0],revision:12,text:'',deleted_at:1700000000001}]);app.api.mergeNative([{...original,revision:11,author_name:'Newest profile',authorRevision:5,text:'Do not resurrect'}]);assert.ok(app.api.state.nativeMessages[0].deleted_at);assert.equal(app.api.state.nativeMessages[0].text,'');assert.equal(app.api.state.nativeMessages[0].author_name,'Newest profile');assert.equal(app.api.state.nativeMessages[1].author_name,'Newest profile');
 app.api.applyNativeAuthors([{author_id:'account-b',author_name:'Newest profile',author_avatar:null,authorAvatarMedia:null,author_avatar_media_id:null,author_profile_available:false,author_name_style:'plain',authorRevision:6}]);for(const message of app.api.state.nativeMessages){assert.equal(message.authorAvatarMedia,null);assert.equal(message.author_avatar_media,null);assert.equal(message.author_name_style,'plain');assert.equal(message.authorRevision,6);}
});
test('restrictive native identity removes cached imagery at equal or deleted counters and stale permissive payloads cannot restore it',async()=>{
 const app=client();await app.start();app.api.state.nativeId=nativeId;const image='f'.repeat(64),original={...nativeMessage('privacy-one',1,'Keep acknowledged content'),revision:12,authorRevision:5,author_profile_available:true,author_avatar:'leaf',authorAvatarMedia:{id:image,url:'/api/media/'+image},author_avatar_media_id:image,author_name_style:'mono'};app.api.state.nativeMessages=[original,{...original,id:'privacy-two',seq:2}];const oldRead=app.api.beginNativeAuthorRead();
 app.api.applyNativeAuthors([{author_id:'account-b',author_name:'Friend',author_profile_available:false,authorRevision:5}]);for(const row of app.api.state.nativeMessages){assert.equal(row.authorAvatarMedia,null);assert.equal(row.author_avatar_media_id,null);assert.equal(row.author_name_style,'plain');assert.equal(row.authorRevision,5);assert.equal(row.text,'Keep acknowledged content');assert.equal(row.revision,12);}
 app.api.mergeNative([{...original,revision:13,text:'New acknowledged body',authorRevision:20}]);app.api.applyNativeAuthors([{...original,author_name:'Stale allowed identity',authorRevision:20}],{authorRead:oldRead});for(const row of app.api.state.nativeMessages){assert.equal(row.author_profile_available,false);assert.equal(row.authorAvatarMedia,null);assert.equal(row.author_name_style,'plain');assert.equal(row.authorRevision,5,'ignored permissive payloads cannot poison the counter');}assert.equal(app.api.state.nativeMessages[0].text,'New acknowledged body');
 const freshRead=app.api.beginNativeAuthorRead();app.api.applyNativeAuthors([{...original,author_name:'Fresh permitted identity'}],{authorRead:freshRead});for(const row of app.api.state.nativeMessages){assert.equal(row.author_profile_available,true);assert.equal(row.authorAvatarMedia.id,image);assert.equal(row.author_name,'Fresh permitted identity');}
 app.api.applyNativeAuthors([{author_id:'account-b',author_name:'Deleted account',author_username:null,author_profile_available:false,authorRevision:0}]);app.api.mergeNative([{...original,revision:14,text:'Most recent content',authorRevision:5}]);for(const row of app.api.state.nativeMessages){assert.equal(row.author_name,'Deleted account');assert.equal(row.author_username,null);assert.equal(row.authorAvatarMedia,null);assert.equal(row.author_avatar,null);assert.equal(row.author_name_style,'plain');assert.equal(row.authorRevision,5);}assert.equal(app.api.state.nativeMessages[0].text,'Most recent content');
});
test('an authorized native read started before a restriction cannot restore imagery; a later scoped read can restore permitted identity',async()=>{
 const app=client();await app.start();const image='a'.repeat(64),original={...nativeMessage(),revision:4,authorRevision:8,author_profile_available:true,author_avatar:'leaf',authorAvatarMedia:{id:image,url:'/api/media/'+image},author_name_style:'serif'};await openConsentedNative(app,{messages:[original]});const input=app.nodes.get('home-native-input');input.value='Draft survives identity changes';input.selectionStart=7;input.selectionEnd=12;input.focus();const held=deferred(),url='/api/messages/conversations/'+nativeId+'/messages?after=1&changesAfter=1&limit=100';app.server.replies.set(url,held.promise);const pending=app.api.refreshNativeMessages();app.api.applyNativeAuthors([{author_id:'account-b',author_name:'Restricted member',author_profile_available:false,authorRevision:0}]);held.resolve(app.response({messages:[],changes:[original],authorProfiles:[original],changeCursor:1,securityMode:'standard'}));await pending;assert.equal(app.api.state.nativeMessages[0].author_profile_available,false);assert.equal(app.api.state.nativeMessages[0].authorAvatarMedia,null);
 app.server.replies.set(url,app.response({messages:[],changes:[],authorProfiles:[original],changeCursor:2,securityMode:'standard'}));await app.api.refreshNativeMessages();assert.equal(app.api.state.nativeMessages[0].author_profile_available,true);assert.equal(app.api.state.nativeMessages[0].authorAvatarMedia.id,image);assert.equal(app.nodes.get('home-native-input'),input);assert.equal(input.value,'Draft survives identity changes');assert.equal(input.selectionStart,7);assert.equal(input.selectionEnd,12);assert.equal(app.api.state.nativeId,nativeId);
});
let failed=0;for(const[name,run]of tests){try{await run();console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name+'\n'+error.stack);}}console.log(`${tests.length-failed}/${tests.length} production-entry behavior checks passed. VM DOM/transport; browser layouts and live account/Matrix networks are not exercised.`);process.exitCode=failed?1:0;})();
