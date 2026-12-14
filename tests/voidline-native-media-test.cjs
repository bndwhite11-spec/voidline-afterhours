'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'../dist/native-media.js'),'utf8'),tests=[],test=(name,run)=>tests.push([name,run]),held=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};};
function fixture(){const nodes=new Map(),requests=[],uploads=[],enqueued=[],announcements=[],stopped=[],timers=new Set();let identity=true,permissions=0,recorders=0;
 const make=()=>({textContent:'',innerHTML:'',disabled:false,value:'',isConnected:true,dataset:{},classList:{toggle(){}},setAttribute(){},removeAttribute(){},events:{},addEventListener(type,fn){this.events[type]=fn;}});
 const root=make();root.querySelector=selector=>nodes.get(selector);root.closest=()=>({open:true});for(const key of ['status','preview','upload','send','file','caption','record','stop','cancel-recording'])nodes.set('[data-vn-'+key+']',make());
 class Recorder{static isTypeSupported(type){return type==='audio/webm;codecs=opus';}constructor(stream,{mimeType}){this.state='inactive';this.events={};this.mimeType=mimeType;this.stream=stream;recorders++;}addEventListener(type,fn){this.events[type]=fn;}start(){this.state='recording';}stop(){if(this.state==='inactive')throw Error('Already stopped');this.state='inactive';this.events.stop?.();}}
 const bridge={kind:'attachment',accountId:'account-a',conversationId:webcrypto.randomUUID(),channelId:null,isCurrent:()=>identity,request:async(route,body)=>{requests.push({route,body});return{};},showDialog(_title,_copy,html){root.isConnected=true;root.innerHTML=_title+_copy+html;},closeDialog(){root.isConnected=false;},announce:text=>announcements.push(text),enqueueAttachment:async(asset,text)=>{enqueued.push({asset,text});}};
 const context={window:{VoidHome:{registerExtension(extension){bridge.extension=extension;}},addEventListener(){},VoidMediaValidation:{inspectImage(){}},VoidProfileMedia:{async upload(options){uploads.push(options);return{id:'a'.repeat(64),url:'/api/media/'+'a'.repeat(64)};}},MediaRecorder:Recorder},MediaRecorder:Recorder,Blob,File,Uint8Array,crypto:webcrypto,Date,URL,console,setInterval:fn=>{timers.add(fn);return fn;},clearInterval:fn=>timers.delete(fn),navigator:{mediaDevices:{async getUserMedia(){permissions++;return{getTracks:()=>[{stop(){stopped.push('mic');}}]};}}},document:{getElementById:id=>id==='vn-media'?root:null,body:{}}};vm.createContext(context);vm.runInContext(source.replace(/\}\)\(\);\s*$/,'window.__nativeMediaTest={select,upload,record,send,active:()=>active};})();'),context);
 return{api:context.window.VoidNativeMedia,seam:context.window.__nativeMediaTest,bridge,root,nodes,requests,uploads,enqueued,announcements,stopped,timers,context,get permissions(){return permissions;},get recorders(){return recorders;},setCurrent(value){identity=value;}};}
test('Standard upload review never requests microphone on opening and rejects Matrix scope',()=>{const f=fixture();f.api.open(f.bridge);assert.match(f.root.innerHTML,/not end-to-end encrypted/);assert.match(f.root.innerHTML,/Add to outbox/);assert.equal(f.permissions,0);assert.throws(()=>f.api.open({...f.bridge,conversationId:'!room:matrix.example'}),/Standard/);f.api.dispose();});
test('closing while microphone permission is pending stops the late stream without constructing a recorder',async()=>{const f=fixture(),permission=held();let stopped=0;f.context.navigator.mediaDevices.getUserMedia=()=>permission.promise;f.api.open({...f.bridge,kind:'voice'});const pending=f.seam.record(f.seam.active());f.api.dispose();permission.resolve({getTracks:()=>[{stop(){stopped++;}}]});await pending;assert.equal(stopped,1);assert.equal(f.recorders,0);assert.equal(f.requests.length,0);});
test('repeated voice taps while waiting for permission share one capture and release every track',async()=>{
 const f=fixture(),permission=held();let requests=0,releases=0;
 f.context.navigator.mediaDevices.getUserMedia=()=>{requests++;return permission.promise;};
 f.api.open({...f.bridge,kind:'voice'});const state=f.seam.active(),first=f.seam.record(state),second=f.seam.record(state);
 permission.resolve({getTracks:()=>[{stop(){releases++;}}]});await Promise.all([first,second]);
 assert.equal(requests,1);assert.equal(f.recorders,1);f.api.dispose();assert.equal(releases,1);assert.equal(f.timers.size,0);
});
test('live recorder starts only on deliberate action and account lock releases microphone and timer',async()=>{const f=fixture();f.api.open({...f.bridge,kind:'voice'});await f.seam.record(f.seam.active());assert.equal(f.permissions,1);assert.equal(f.recorders,1);assert.equal(f.timers.size,1);assert.match(f.nodes.get('[data-vn-status]').textContent,/Recording/);f.bridge.extension.onLock();assert.equal(f.stopped.length,1);assert.equal(f.timers.size,0);assert.equal(f.enqueued.length,0);});
test('failed upload preserves retry ID and acknowledged uploads enter the original outbox before closing',async()=>{const f=fixture();f.api.open(f.bridge);const state=f.seam.active();await f.seam.select(state,new File(['plain text'],'note.txt',{type:'text/plain'}));let calls=0;f.context.window.VoidProfileMedia.upload=async options=>{f.uploads.push(options);if(++calls===1)throw Error('Storage unavailable');return{id:'b'.repeat(64),url:'/api/media/'+'b'.repeat(64)};};await f.seam.upload(state);assert.match(f.nodes.get('[data-vn-status]').textContent,/Storage unavailable/);await f.seam.upload(state);assert.equal(f.uploads[0].clientId,f.uploads[1].clientId);assert.equal(f.uploads[1].conversationId,f.bridge.conversationId);assert.equal(f.enqueued.length,0);f.nodes.get('[data-vn-caption]').value='My file';await f.seam.send(state);assert.equal(f.enqueued.length,1);assert.equal(f.enqueued[0].text,'My file');assert.equal(f.root.isConnected,false);assert.equal(f.requests.length,0);});
test('cancelling an acknowledged unclaimed upload queues server cancellation; stale account never queues content',async()=>{const f=fixture();f.api.open(f.bridge);let state=f.seam.active();await f.seam.select(state,new File(['x'],'note.txt',{type:'text/plain'}));await f.seam.upload(state);f.api.dispose();assert.equal(f.requests[0].route,'/api/media/'+'a'.repeat(64)+'/cancel');const g=fixture();g.api.open(g.bridge);state=g.seam.active();await g.seam.select(state,new File(['x'],'note.txt',{type:'text/plain'}));await g.seam.upload(state);g.setCurrent(false);await g.seam.send(state);assert.equal(g.enqueued.length,0);g.api.dispose();assert.equal(g.requests.length,0);});
test('a slower earlier image inspection cannot replace a newer selected file',async()=>{const f=fixture(),decode=held();f.api.open(f.bridge);const state=f.seam.active(),older={size:32,type:'image/png',name:'older.png',arrayBuffer:()=>decode.promise};const first=f.seam.select(state,older);await f.seam.select(state,new File(['newer image'],'newer.png',{type:'image/png'}));decode.resolve(new Uint8Array([1,2,3]).buffer);await first;assert.equal(state.file.name,'newer.png');assert.match(f.nodes.get('[data-vn-preview]').innerHTML,/newer.png/);f.api.dispose();});
test('selecting another file after an upload resets the upload button and never resends the old asset',async()=>{
 const f=fixture();f.api.open(f.bridge);const state=f.seam.active(),upload=f.nodes.get('[data-vn-upload]'),send=f.nodes.get('[data-vn-send]');
 await f.seam.select(state,new File(['old'],'first.txt',{type:'text/plain'}));await f.seam.upload(state);
 assert.equal(upload.disabled,true);assert.equal(send.disabled,false);
 await f.seam.select(state,new File(['bad'],'bad.exe',{type:'application/octet-stream'}));
 assert.equal(upload.disabled,true);assert.equal(send.disabled,false);assert.equal(f.requests.length,0);
 await f.seam.select(state,new File(['new'],'second.txt',{type:'text/plain'}));
 assert.equal(upload.disabled,false);assert.equal(upload.textContent,'Upload file');assert.equal(send.disabled,true);
 await f.seam.send(state);assert.equal(f.enqueued.length,0);assert.equal(f.requests.length,1);f.api.dispose();
});
test('voice mode rejects non-audio files before uploading and describes the accepted types',async()=>{
 const f=fixture();f.api.open({...f.bridge,kind:'voice'});const state=f.seam.active();
 await f.seam.select(state,new File(['old'],'note.txt',{type:'text/plain'}));await f.seam.upload(state);
 assert.equal(f.uploads.length,0);assert.equal(f.nodes.get('[data-vn-upload]').disabled,true);
 assert.match(f.nodes.get('[data-vn-status]').textContent,/audio/);assert.doesNotMatch(f.root.innerHTML,/PNG, JPEG/);f.api.dispose();
});
test('a new recording cannot enqueue a previous voice upload until the replacement recording is discarded',async()=>{
 const f=fixture(),permission=held();f.api.open({...f.bridge,kind:'voice'});const state=f.seam.active(),send=f.nodes.get('[data-vn-send]');
 await f.seam.select(state,new File(['old'],'old.ogg',{type:'audio/ogg'}));await f.seam.upload(state);assert.equal(send.disabled,false);
 f.context.navigator.mediaDevices.getUserMedia=()=>permission.promise;
 const pending=f.seam.record(state);assert.equal(send.disabled,true);await f.seam.send(state);assert.equal(f.enqueued.length,0);
 permission.resolve({getTracks:()=>[{stop(){}}]});await pending;
 assert.equal(send.disabled,true);await f.seam.send(state);assert.equal(f.enqueued.length,0);
 state.cancelRecording();assert.equal(send.disabled,false);await f.seam.send(state);assert.equal(f.enqueued.length,1);
});
test('disconnecting a microphone releases the recording and leaves an actionable error after the stop event',async()=>{
 const f=fixture(),events={};let released=0;
 const track={stop(){released++;},addEventListener(name,fn){events[name]=fn;}};
 f.context.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[track]});
 f.api.open({...f.bridge,kind:'voice'});const state=f.seam.active();await f.seam.record(state);
 events.ended();assert.equal(released,1);assert.equal(f.timers.size,0);
 assert.match(f.nodes.get('[data-vn-status]').textContent,/disconnected/);assert.equal(f.nodes.get('[data-vn-record]').disabled,false);
 assert.equal(f.nodes.get('[data-vn-stop]').disabled,true);assert.equal(f.uploads.length,0);f.api.dispose();
});

test('a reviewed replacement recording cancels only the old asset and queues the new recording with its caption',async()=>{
 const f=fixture();f.api.open({...f.bridge,kind:'voice'});const state=f.seam.active();
 await f.seam.select(state,new File(['old'],'old.ogg',{type:'audio/ogg'}));await f.seam.upload(state);
 await f.seam.record(state);
 state.recorder.events.dataavailable({data:new Blob(['new recording'])});state.recorder.stop();
 assert.equal(f.requests.length,1);assert.equal(state.file.name,'voice.webm');assert.equal(await state.file.text(),'new recording');
 assert.equal(f.nodes.get('[data-vn-send]').disabled,true);assert.equal(f.nodes.get('[data-vn-upload]').disabled,false);
 f.context.window.VoidProfileMedia.upload=async options=>{f.uploads.push(options);return{id:'b'.repeat(64)};};
 await f.seam.upload(state);assert.notEqual(f.uploads[1].clientId,f.uploads[0].clientId);
 f.nodes.get('[data-vn-caption]').value='New voice note';await f.seam.send(state);
 assert.equal(f.enqueued.length,1);assert.equal(f.enqueued[0].asset.id,'b'.repeat(64));assert.equal(f.enqueued[0].text,'New voice note');assert.equal(f.timers.size,0);
});

(async()=>{let failed=0;for(const[name,run]of tests){try{await run();console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name,error.stack);}}console.log(`${tests.length-failed}/${tests.length} Standard media controller checks passed. Controlled DOM, recorder and transport; no actual microphone, file picker or browser layout claim.`);process.exitCode=failed?1:0;})();
