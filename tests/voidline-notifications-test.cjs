'use strict';
// Production notification client and service worker with a controlled DOM,
// permission broker, PushManager and HTTP transport. No browser/device delivery.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const clientSource=fs.readFileSync(path.join(__dirname,'../dist/notifications.js'),'utf8');
const workerSource=fs.readFileSync(path.join(__dirname,'../dist/push-worker.js'),'utf8');
const tests=[],test=(name,run)=>tests.push([name,run]);
const deferred=()=>{let resolve,reject;return {promise:new Promise((a,b)=>{resolve=a;reject=b;}),resolve:value=>resolve(value),reject:error=>reject(error)};};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const publicKey=Buffer.from([4,...Array(64).fill(7)]).toString('base64url');
function client(options={}){
 const nodes=new Map(),events=new Map(),calls=[],announcements=[],replies=new Map(),registrations=[],subscriptions=[],unsubscriptions=[];
 const state={account:{id:'account-a',username:'alice'},generation:0,dialogGeneration:0};let extension,permissionRequests=0,currentSubscription;
 const config={configured:options.configured!==false,publicKey,privacy:'Generic notifications only.',reason:options.configured===false?'Push is not configured.':'Ready for browser opt-in.'};let serverSubscriptions=options.existing?[{id:'server-device-a'}]:[];
 function node(id=''){let html='';const n={id,textContent:'',isConnected:true,dataset:{},disabled:false};Object.defineProperty(n,'innerHTML',{get:()=>html,set:value=>{html=String(value);for(const [,childId]of html.matchAll(/\bid="([^"]+)"/g))if(childId!==id)nodes.set(childId,node(childId));}});return n;}
 function subscription(label='new'){
  const result={options:{applicationServerKey:Uint8Array.from([4,...Array(64).fill(7)]).buffer},toJSON:()=>({endpoint:'https://fcm.googleapis.com/fcm/send/FIXTURE_'+label,keys:{p256dh:'PUBLIC_TEST_KEY',auth:'TEST_AUTH'}}),async unsubscribe(){unsubscriptions.push(label);const accepted=options.unsubscribe?await options.unsubscribe(result):true;if(accepted&&currentSubscription===result)currentSubscription=null;return accepted;}};return result;
 }
 if(options.existing)currentSubscription=subscription('existing');
 const registration={pushManager:{async getSubscription(){return options.getSubscription?await options.getSubscription():currentSubscription||null;},async subscribe(value){subscriptions.push(value);const result=options.subscribe?await options.subscribe(value):subscription('new');currentSubscription=result;return result;}}};
 const navigator={serviceWorker:{async register(url,value){registrations.push({url,value});return options.register?await options.register(url,value):registration;},ready:Promise.resolve(registration),async getRegistration(){return registration;}}};
 const notification={permission:options.permission||'default',async requestPermission(){permissionRequests++;const value=options.requestPermission?await options.requestPermission():options.grant||'granted';notification.permission=value;return value;}};
 const home={state,esc:value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),guard(){const id=state.account?.id,g=state.generation;return ()=>id===state.account?.id&&g===state.generation;},async request(route,body){calls.push({route,body,accountId:state.account?.id});if(replies.has(route)){const result=replies.get(route);return typeof result==='function'?result(body):await result;}if(route==='/api/notifications/config')return {...config,subscriptions:serverSubscriptions};if(route==='/api/notifications/subscribe'){serverSubscriptions=[{id:'server-device-a'}];return {subscribed:true};}if(route.startsWith('/api/notifications/remove/')){serverSubscriptions=[];return {removed:true};}if(route==='/api/notifications/test')return {queued:true,deliveryConfirmed:false};throw Error('Unexpected route '+route);},showDialog(title,copy,html){for(const n of nodes.values())n.isConnected=false;nodes.clear();state.dialogGeneration++;const dialog=node('dialog');dialog.innerHTML=title+copy+html;nodes.set('dialog',dialog);return state.dialogGeneration;},announce:text=>announcements.push(text),registerExtension(value){extension=value;extension.init(home);}};
 const window={VoidHome:home,addEventListener(){}};
 if(options.supported!==false){window.PushManager=function(){};window.Notification=notification;}else navigator.serviceWorker=undefined;
 const context={window,document:{getElementById:id=>nodes.get(id)||null,addEventListener:(name,fn)=>events.set(name,fn)},navigator,Notification:notification,Uint8Array,atob:value=>Buffer.from(value,'base64').toString('binary'),console};
 vm.createContext(context);vm.runInContext(clientSource.replace(/\}\)\(\);\s*$/,'window.__notificationTest={action};})();'),context,{filename:'dist/notifications.js'});
 return {state,home,nodes,events,calls,announcements,replies,config,registrations,subscriptions,unsubscriptions,registration,notification,extension,api:context.window.VoidNotifications,seam:context.window.__notificationTest,subscription,get permissionRequests(){return permissionRequests;}};
}
function worker(options={}){
 const events=new Map(),shown=[],navigations=[],focused=[],opened=[];let closes=0;
 const origin='https://voidline.example';
 const windows=(options.windows||[]).map(value=>({url:value,async navigate(path){navigations.push({client:value,path,resolved:new URL(path,origin).href});},async focus(){focused.push(value);}}));
 const self={location:{origin},registration:{async showNotification(title,value){shown.push({title,...value});}},clients:{async matchAll(){return windows;},async openWindow(path){opened.push(new URL(path,origin).href);}},addEventListener:(name,fn)=>events.set(name,fn)};
 const context={self,URL,console,fetch(){throw Error('A push notification must not fetch private content.');},caches:{open(){throw Error('Private content must not enter a service-worker cache.');}}};
 vm.createContext(context);vm.runInContext(workerSource,context,{filename:'dist/push-worker.js'});
 return {events,shown,navigations,focused,opened,get closes(){return closes;},async push(data,{malformed=false}={}){let pending;events.get('push')({data:{json(){if(malformed)throw Error('Malformed push');return data;}},waitUntil:value=>{pending=value;}});await pending;},async click(data){let pending;events.get('notificationclick')({notification:{data,close(){closes++;}},waitUntil:value=>{pending=value;}});await pending;}};
}

test('opening notification settings is read-only and never requests permission or subscribes',async()=>{const f=client();await f.api.settings();assert.equal(f.permissionRequests,0);assert.equal(f.registrations.length,0);assert.equal(f.subscriptions.length,0);assert.ok(f.calls.every(call=>call.body===undefined));assert.match(f.nodes.get('vn-settings').innerHTML,/generic|Generic/);assert.match(f.nodes.get('vn-settings').innerHTML,/does not confirm/);});
test('unsupported and unconfigured devices show unavailable controls without a permission prompt',async()=>{for(const options of [{supported:false},{configured:false}]){const f=client(options);await f.api.settings();assert.match(f.nodes.get('vn-settings').innerHTML,/data-vn="enable" disabled/);await f.seam.action('enable');assert.equal(f.permissionRequests,0);assert.equal(f.registrations.length,0);assert.equal(f.calls.some(call=>call.body!==undefined),false);}});
test('explicit enable requests permission, registers the intended worker and binds a real subscription to the current account',async()=>{const f=client();await f.api.settings();const task=f.seam.action('enable');assert.equal(f.permissionRequests,1,'request permission synchronously during the tap');await task;assert.equal(f.registrations[0].url,'/push-worker.js');assert.equal(f.registrations[0].value.scope,'/');assert.equal(f.subscriptions[0].userVisibleOnly,true);assert.deepEqual(Array.from(f.subscriptions[0].applicationServerKey),[4,...Array(64).fill(7)]);const saved=f.calls.find(call=>call.route==='/api/notifications/subscribe');assert.equal(saved.accountId,'account-a');assert.match(saved.body.subscription.endpoint,/FIXTURE_new/);assert.ok(f.announcements.some(text=>/subscription saved/i.test(text)));assert.ok(f.announcements.every(text=>!/delivered|displayed successfully/i.test(text)));});
test('denied browser permission creates no worker registration or server subscription',async()=>{const f=client({grant:'denied'});await f.api.settings();await f.seam.action('enable');assert.equal(f.permissionRequests,1);assert.equal(f.registrations.length,0);assert.equal(f.calls.some(call=>call.route==='/api/notifications/subscribe'),false);assert.match(f.nodes.get('vn-error').textContent,/not granted/);});
test('an existing compatible subscription is reused rather than replaced',async()=>{const f=client({existing:true,permission:'granted'});await f.api.settings();await f.seam.action('enable');assert.equal(f.subscriptions.length,0);assert.equal(f.unsubscriptions.length,0);assert.match(f.calls.find(call=>call.route==='/api/notifications/subscribe').body.subscription.endpoint,/FIXTURE_existing/);});
test('leaving settings during its delayed configuration read never launches a permission prompt',async()=>{const f=client();const held=deferred();f.replies.set('/api/notifications/config',held.promise);const task=f.api.settings();await f.seam.action('enable');f.home.showDialog('Profile editor','','<textarea id="profile-editor">Keep this new draft</textarea>');held.resolve({...f.config,subscriptions:[]});await task;assert.equal(f.permissionRequests,0);assert.equal(f.registrations.length,0);assert.match(f.nodes.get('dialog').innerHTML,/Keep this new draft/);});
test('a late subscription acknowledgment never replaces a newer editing dialog',async()=>{const f=client();await f.api.settings();const held=deferred();f.replies.set('/api/notifications/subscribe',held.promise);const task=f.seam.action('enable');for(let n=0;n<20&&!f.calls.some(call=>call.route==='/api/notifications/subscribe');n++)await Promise.resolve();assert.ok(f.calls.some(call=>call.route==='/api/notifications/subscribe'));f.home.showDialog('Profile editor','','<textarea id="profile-editor">Unsaved profile</textarea>');held.resolve({subscribed:true});await task;assert.match(f.nodes.get('dialog').innerHTML,/Unsaved profile/);});
test('an account switch during subscription creation cannot bind that subscription to the new account',async()=>{const held=deferred();const f=client({subscribe:()=>held.promise});await f.api.settings();const task=f.seam.action('enable');for(let n=0;n<20&&!f.subscriptions.length;n++)await Promise.resolve();f.extension.onLock();f.state.account={id:'account-b',username:'bob'};f.state.generation++;const fresh=f.subscription('late');held.resolve(fresh);await task;assert.equal(f.calls.some(call=>call.route==='/api/notifications/subscribe'),false);assert.ok(f.unsubscriptions.includes('late'));});
test('overlapping enable actions are coalesced before permission and subscription work',async()=>{const held=deferred();const f=client({requestPermission:()=>held.promise});await f.api.settings();const first=f.seam.action('enable'),second=f.seam.action('enable');for(let n=0;n<20&&!f.permissionRequests;n++)await Promise.resolve();assert.equal(f.permissionRequests,1);held.resolve('granted');await Promise.all([first,second]);assert.equal(f.calls.filter(call=>call.route==='/api/notifications/subscribe').length,1);});
test('disable attempts local unsubscribe even when server configuration is offline',async()=>{const f=client({existing:true});await f.api.settings();f.replies.set('/api/notifications/config',()=>Promise.reject(Error('Server offline')));await f.seam.action('disable');assert.equal(f.unsubscriptions.length,1);assert.match(f.nodes.get('vn-error').textContent,/server|offline|retry|cleanup/i);});
test('a failed browser unsubscribe is not reported as confirmed browser disable',async()=>{const f=client({existing:true,unsubscribe:async()=>false});await f.api.settings();await f.seam.action('disable');assert.equal(f.unsubscriptions.length,1);assert.ok(!f.announcements.includes('Notifications disabled for this browser session.'));assert.match(f.nodes.get('vn-error').textContent,/browser|unsubscribe|retry/i);});
test('successful disable removes current server references after browser opt-out',async()=>{const f=client({existing:true});await f.api.settings();await f.seam.action('disable');assert.equal(f.unsubscriptions.length,1);const removed=f.calls.find(call=>call.route==='/api/notifications/remove/server-device-a');assert.equal(removed.accountId,'account-a');assert.ok(removed.body);assert.ok(f.announcements.some(text=>/disabled/i.test(text)));});
test('a test notification reports queued status without claiming device delivery',async()=>{const f=client({existing:true,permission:'granted'});await f.api.settings();await f.seam.action('test');assert.ok(f.calls.some(call=>call.route==='/api/notifications/test'&&call.body.endpoint.endsWith('FIXTURE_existing')));assert.ok(f.announcements.some(text=>/queued/i.test(text)&&/not.*confirmed/i.test(text)));assert.ok(f.announcements.every(text=>!/delivered|displayed successfully/i.test(text)));});

test('a saved record alone cannot enable test delivery after the browser subscription expires',async()=>{
 const f=client({existing:true,permission:'granted',getSubscription:async()=>null});
 await f.api.settings();assert.match(f.nodes.get('vn-settings').innerHTML,/data-vn="test" disabled/);
 await f.seam.action('test');assert.equal(f.calls.some(call=>call.route==='/api/notifications/test'),false);
});
test('a cold notification click carries the exact message route through the worker',async()=>{
 const f=worker(),path='#messages/conversation-id/messages/message-id';
 await f.push({path});await f.click(f.shown[0].data);
 assert.deepEqual(f.opened,['https://voidline.example/'+path]);
});
test('service-worker push discards private payload text and never installs a fetch/cache handler',async()=>{const f=worker();await f.push({title:'PRIVATE_TITLE',body:'PRIVATE_MESSAGE_CANARY',path:'https://outside.example',tag:'x'.repeat(150),extra:'PRIVATE_EXTRA'});assert.equal(f.shown.length,1);assert.equal(f.shown[0].title,'VOIDLINE');assert.equal(f.shown[0].body,'You have new activity in VOIDLINE.');assert.equal(f.shown[0].data.path,'#chats');assert.equal(f.shown[0].tag.length,100);assert.equal(JSON.stringify(f.shown).includes('PRIVATE_'),false);assert.equal(f.events.has('fetch'),false);});
test('malformed push falls back to a generic notification and connected tests use fixed copy',async()=>{const f=worker();await f.push(null,{malformed:true});assert.equal(f.shown[0].body,'You have new activity in VOIDLINE.');await f.push({body:'Notifications are connected.',path:'#inbox'});assert.equal(f.shown[1].body,'Notifications are connected.');assert.equal(f.shown[1].data.path,'#inbox');});
test('a notification prefers an exact open conversation without replacing another app page',async()=>{
 const matching='https://voidline.example/chats#messages/conversation';
 const f=worker({windows:['https://voidline.example/install.html','https://voidline.example/#messages/draft',matching]});
 await f.click({path:'#messages/conversation'});
 assert.deepEqual(f.navigations,[]);
 assert.deepEqual(f.focused,[matching]);
 assert.deepEqual(f.opened,[]);
 assert.equal(f.closes,1);
});
test('a different notification destination preserves open drafts, uploads and account recovery',async()=>{
 const f=worker({windows:['https://voidline.example/#messages/draft','https://voidline.example/?reset=private#inbox','https://outside.example/#inbox']});
 await f.click({path:'#inbox'});
 assert.deepEqual(f.navigations,[]);
 assert.deepEqual(f.focused,[]);
 assert.deepEqual(f.opened,['https://voidline.example/#inbox']);
});
test('previously denied permission explains how to change it without requesting it again',async()=>{
 const f=client({permission:'denied'});await f.api.settings();
 assert.match(f.nodes.get('vn-settings').innerHTML,/data-vn="enable" disabled/);
 await f.seam.action('enable');assert.equal(f.permissionRequests,0);assert.equal(f.registrations.length,0);
});
test('untrusted notification-click paths cannot navigate to another origin',async()=>{for(const candidate of ['//outside.example/path','///outside.example/path','https://outside.example/','javascript:alert(1)','\\\\outside.example/path']){const f=worker();await f.click({path:candidate});assert.equal(new URL(f.opened[0]).origin,'https://voidline.example');assert.equal(f.opened[0],'https://voidline.example/#chats');}});

(async()=>{let failed=0;for(const[name,run]of tests){try{await run();console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name,error);}}console.log(`${tests.length-failed}/${tests.length} notification client/service-worker checks passed. Controlled DOM/permissions/transport, not a browser subscription or provider/device delivery test.`);process.exitCode=failed?1:0;})();
