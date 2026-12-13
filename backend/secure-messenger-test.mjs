import assert from 'node:assert/strict';
import {fixture} from './secure-fixture.mjs';
import {create} from '../src/secure-messenger.js';
import {CryptoEvent} from 'matrix-js-sdk/lib/crypto-api/index.js';
import {initAsync} from '@matrix-org/matrix-sdk-crypto-wasm';
await initAsync();

const cases=[];const test=(name,fn)=>cases.push([name,fn]);
const wait=()=>{let resolve;return {promise:new Promise(r=>{resolve=r;}),resolve:v=>resolve(v)};};
function event(id,content,{sender='@member:matrix.example',time=100,type='m.room.message',redacted=false}={}){return {getId:()=>id,getSender:()=>sender,getTs:()=>time,isRedacted:()=>redacted,isEncrypted:()=>true,getContent:()=>content,getType:()=>type};}

test('private notes use the original two identities, hide previews and reuse the same encrypted transaction',async()=>{
 const f=fixture(),routes=[],self='@owner:matrix.example',peer='@member:matrix.example';
 const app=create({giftRoute:async body=>{routes.push(body);return {self,peer};}},f.deps);
 try{
  await app.connect({homeserver:'https://matrix.example',accountId:'app-account',accessToken:'isolated-token',storagePassword:'local vault test passphrase'});
  f.room.getDMInviter=()=>peer;
  assert.equal(await app.verifyGiftChat({matrixUserId:'@other:matrix.example'}),false);
  assert.equal(await app.verifyGiftChat({matrixUserId:peer}),true);
  const input={recipientId:'recipient',requestId:'request-one',catalogId:'gift-still-awake-pager-clear-circuit',message:'private greeting',phrase:'Good night'};
  await assert.rejects(app.sendGiftNote({...input,phrase:'a'.repeat(25)}));
  await app.sendGiftNote(input);await app.sendGiftNote(input);
  const sent=f.calls.filter(c=>c[0]==='send');
  assert.equal(sent.length,1);assert.equal(sent[0][4],'gift.note.request-one');
  assert.ok(!JSON.stringify(routes).includes('private greeting'));
  f.records.push(event('$gift',sent[0][3],{sender:self}));
  assert.equal((await app.timeline(f.room.roomId))[0].giftNote.phrase,input.phrase);
  assert.equal((await app.listRooms())[0].lastMessage.text,'Private gift dedication');
  assert.ok(!JSON.stringify(await app.listRooms()).includes('Good night'));
  f.latest.getJoinedRoomMembers=async()=>({joined:{[self]:{},[peer]:{},'@stranger:matrix.example':{}}});
  await assert.rejects(app.sendGiftNote({...input,requestId:'other'}));
  assert.equal(f.calls.filter(c=>c[0]==='send').length,1);
 }finally{await app.disconnect();}
});
test('adapter subscribes to actual Crypto API event names when the SDK top-level namespace omits them',async()=>{
 const f=fixture();const sdk={...f.deps.sdk};delete sdk.CryptoEvent;
 const app=create({}, {...f.deps,sdk});
 try{
  await app.connect({homeserver:'https://matrix.example',accountId:'app-account',accessToken:'isolated-token',storagePassword:'local vault test passphrase'});
  assert.equal(app.status().phase,'ready');
  assert(f.latest.listenerCount(CryptoEvent.VerificationRequestReceived)>0);
  assert(f.latest.listenerCount(CryptoEvent.UserTrustStatusChanged)>0);
  assert(f.latest.listenerCount(CryptoEvent.DevicesUpdated)>0);
 }finally{await app.disconnect();}
});
test('explicit connection validates server identity, encrypts the account/device scoped store, and serializes writers',async()=>{
 const f=fixture();try{await f.connect();assert.equal(f.app.status().phase,'ready');const init=f.calls.find(c=>c[0]==='initCrypto')[1];assert.equal(init.useIndexedDB,true);assert.match(init.cryptoDatabasePrefix,/app-account/);assert.match(init.cryptoDatabasePrefix,/DEV/);assert.equal(init.storagePassword,'private vault passphrase');assert.equal(f.crypto.globalBlacklistUnverifiedDevices,true);
 assert.ok(f.calls.find(c=>c[0]==='isolation')[1].strict);assert.equal(f.latest.opts.disableVoip,true);assert.equal(f.latest.opts.accessToken,'MEMORY_TOKEN');
 }finally{await f.app.disconnect();}
});
test('no protected send reaches SDK transport for plaintext, missing verification or changed identity',async()=>{
 const f=fixture();try{await f.connect();f.setPlain(true);await assert.rejects(()=>f.app.sendText(f.room.roomId,'private'),e=>e.code==='VOID_PLAINTEXT');f.setPlain(false);f.setVerified(false);await assert.rejects(()=>f.app.sendText(f.room.roomId,'private'),e=>e.code==='VOID_UNVERIFIED');f.setVerified(true);f.setChanged(true);await assert.rejects(()=>f.app.sendText(f.room.roomId,'private'),e=>e.code==='VOID_IDENTITY_CHANGED');assert.equal(f.calls.filter(c=>c[0]==='send').length,0);}finally{await f.app.disconnect();}
});
test('encrypted send retry binds one content payload to one stable transaction identifier',async()=>{
 const f=fixture();try{await f.connect();const first=await f.app.sendText(f.room.roomId,'private',{clientId:'retry-1'});const second=await f.app.sendText(f.room.roomId,'private',{clientId:'retry-1'});assert.deepEqual(first,second);assert.equal(f.calls.filter(c=>c[0]==='send').length,1);await assert.rejects(()=>f.app.sendText(f.room.roomId,'different',{clientId:'retry-1'}),e=>e.code==='VOID_RETRY_CONFLICT');assert.equal(first.status,'sent');}finally{await f.app.disconnect();}
});
test('the final fetch boundary blocks SDK plaintext fallback, including standard unencrypted reactions',async()=>{
 const f=fixture();try{await f.connect();for(const type of ['m.room.message','m.reaction','future.unknown'])await assert.rejects(async()=>f.latest.opts.fetchFn(`https://matrix.example/_matrix/client/v3/rooms/!room/send/${type}/txn`,{method:'PUT'}),e=>e.code==='VOID_PLAINTEXT');await f.latest.opts.fetchFn('https://matrix.example/_matrix/client/v3/rooms/!room/send/m.room.encrypted/txn',{method:'PUT'});await assert.rejects(async()=>f.latest.opts.fetchFn('https://other.example/_matrix/client/v3/sync'),e=>e.code==='VOID_ORIGIN');await f.app.react(f.room.roomId,'$event','💜');assert.equal(f.calls.find(c=>c[0]==='send')[2],'io.voidline.reaction');}finally{await f.app.disconnect();}
});
test('room creation installs encryption and joined-only history without public discovery',async()=>{
 const f=fixture();try{await f.connect();await f.app.createRoom({name:'Room',invites:['@member:matrix.example'],isDirect:true});const opts=f.calls.find(c=>c[0]==='create')[1];assert.equal(opts.visibility,'private');assert.equal(opts.preset,'private_chat');assert.equal(opts.initial_state.find(e=>e.type==='m.room.encryption').content.algorithm,'m.megolm.v1.aes-sha2');assert.equal(opts.initial_state.find(e=>e.type==='m.room.history_visibility').content.history_visibility,'joined');assert.equal(opts.is_direct,true);assert.deepEqual(f.calls.find(c=>c[0]==='accountData'),['accountData','m.direct',{'@member:matrix.example':[f.room.roomId]}]);f.latest.getAccountData=()=>({getContent:()=>({'@member:matrix.example':[f.room.roomId]})});assert.equal((await f.app.listRooms())[0].isDirect,true);await assert.rejects(()=>f.app.createRoom({isDirect:true,invites:[]}),e=>e.code==='VOID_RECIPIENT');}finally{await f.app.disconnect();}
});
test('timeline excludes plaintext injected into an encrypted room and never emits HTML',async()=>{
 const f=fixture();try{await f.connect();for(const encrypted of [false,true])f.records.push({getId:()=>encrypted?'$encrypted':'$plain',getSender:()=> '@member:matrix.example',getTs:()=>100,isRedacted:()=>false,isEncrypted:()=>encrypted,getContent:()=>({body:'<script>literal</script>'}),getType:()=> 'm.room.message'});const list=await f.app.timeline(f.room.roomId);assert.equal(list.length,1);assert.equal(list[0].id,'$encrypted');assert.equal(list[0].text,'<script>literal</script>');assert.equal(list[0].html,undefined);}finally{await f.app.disconnect();}
});
test('fingerprint mismatch cannot mark a device verified and disconnect locks all operations',async()=>{
 const f=fixture();await f.connect();await assert.rejects(()=>f.app.verifyFingerprint('@member:matrix.example','DEV','WRONG'),e=>e.code==='VOID_FINGERPRINT');assert.equal(f.calls.filter(c=>c[0]==='verify').length,0);await f.app.verifyFingerprint('@member:matrix.example','DEV','MEMBERKEY');assert.equal(f.calls.filter(c=>c[0]==='verify').length,1);await f.app.disconnect({revokeSession:true});assert.equal(f.app.status().phase,'locked');assert.ok(f.calls.some(c=>c[0]==='logout'));await assert.rejects(()=>f.app.listRooms(),e=>e.code==='VOID_LOCKED');
});
test('recovery requires the user acknowledgement before SDK backup writes and never silently resets keys',async()=>{
 const f=fixture();try{await f.connect();await assert.rejects(()=>f.app.setupRecovery({onRecoveryKey:async()=>false}),e=>e.code==='VOID_RECOVERY_CANCELLED');assert.equal(f.calls.filter(c=>c[0]==='backup').length,0);let displayed='';await f.app.setupRecovery({onRecoveryKey:async key=>{displayed=key;return true;}});assert.equal(displayed,'USER-RECOVERY-SECRET');assert.equal(f.calls.filter(c=>c[0]==='backup'&&c[1].setupNewKeyBackup).length,1);const repeat=await f.app.setupRecovery();assert.equal(repeat.ready,true);assert.equal(repeat.recoveryVerified,false);assert.equal(f.calls.filter(c=>c[0]==='backup'&&c[1].setupNewKeyBackup).length,1);}finally{await f.app.disconnect();}
});
test('an already published Matrix device cannot be silently reinitialized with different keys',async()=>{
 const f=fixture(),original=f.deps.sdk.createClient;f.deps.sdk.createClient=opts=>{const c=original(opts);c.downloadKeysForUsers=async()=>({device_keys:{'@owner:matrix.example':{DEV:{keys:{'ed25519:DEV':'OTHERKEY','curve25519:DEV':'OTHERIDENTITY'}}}}});return c;};await assert.rejects(()=>f.connect(),e=>e.code==='VOID_DEVICE_CONFLICT');assert.equal(f.app.status().phase,'error');assert.equal(f.states.some(s=>s.phase==='ready'),false);
});
test('decryption alone cannot display an event with an unverified sender shield',async()=>{
 const f=fixture();try{await f.connect();f.crypto.getEncryptionInfoForEvent=async()=>({shieldColour:1});f.records.push({getId:()=> '$untrusted',getSender:()=> '@member:matrix.example',getTs:()=>100,isRedacted:()=>false,isEncrypted:()=>true,getContent:()=>({body:'UNTRUSTED_PRIVATE_CONTENT'}),getType:()=> 'm.room.message'});const list=await f.app.timeline(f.room.roomId);assert.equal(list[0].type,'unavailable');assert.equal(JSON.stringify(list).includes('UNTRUSTED_PRIVATE_CONTENT'),false);}finally{await f.app.disconnect();}
});
test('stale SDK membership blocks sending until revocation synchronization and rotates the outbound session',async()=>{
 const f=fixture();try{await f.connect();f.room.getEncryptionTargetMembers=async()=>[{userId:'@owner:matrix.example'},{userId:'@removed:matrix.example'}];let rotations=0;f.crypto.forceDiscardSession=async()=>rotations++;await assert.rejects(()=>f.app.sendText(f.room.roomId,'blocked'),e=>e.code==='VOID_MEMBERSHIP_SYNC');assert.equal(rotations,1);assert.equal(f.calls.filter(c=>c[0]==='send').length,0);}finally{await f.app.disconnect();}
});
test('an account switch during fingerprint lookup cannot verify an old device',async()=>{
 const f=fixture();await f.connect();const held=wait(),original=f.crypto.getUserDeviceInfo;f.crypto.getUserDeviceInfo=async users=>{await held.promise;return original(users);};const mutation=f.app.verifyFingerprint('@member:matrix.example','DEV','MEMBERKEY');await f.app.disconnect();held.resolve();await assert.rejects(()=>mutation,e=>e.code==='VOID_ACCOUNT_CHANGED');assert.equal(f.calls.filter(c=>c[0]==='verify').length,0);
});
test('an old recovery lookup cannot display a key after disconnect',async()=>{
 const f=fixture();await f.connect();const held=wait();f.crypto.getKeyBackupInfo=()=>held.promise;let shown=0;const setup=f.app.setupRecovery({onRecoveryKey:async()=>{shown++;return true;}});await f.app.disconnect();held.resolve(null);await assert.rejects(()=>setup,e=>e.code==='VOID_ACCOUNT_CHANGED');assert.equal(shown,0);assert.equal(f.calls.filter(c=>c[0]==='backup').length,0);
});
test('simultaneous connection intents cannot both initialize or let an old catch disconnect the winner',async()=>{
 const f=fixture();const first=f.app.connect({homeserver:'https://old.example',accountId:'old-google',accessToken:'oldtoken',storagePassword:'old vault passphrase'});const second=f.app.connect({homeserver:'https://matrix.example',accountId:'new-google',accessToken:'newtoken',storagePassword:'new vault passphrase'});const result=await Promise.allSettled([first,second]);assert.equal(result[0].status,'rejected');assert.equal(result[0].reason.code,'VOID_ACCOUNT_CHANGED');assert.equal(result[1].status,'fulfilled');assert.equal(f.app.status().phase,'ready');assert.equal(f.calls.filter(c=>c[0]==='initCrypto').length,1);assert.equal(f.latest.opts.baseUrl,'https://matrix.example');await f.app.disconnect();
});
test('loading older history expands the visible window rather than silently discarding the loaded page',async()=>{
 const f=fixture();try{await f.connect();for(let i=0;i<160;i++)f.records.push({getId:()=>'$'+i,getSender:()=> '@member:matrix.example',getTs:()=>i,isRedacted:()=>false,isEncrypted:()=>true,getContent:()=>({body:'record '+i}),getType:()=> 'm.room.message'});f.latest.scrollback=async()=>{};assert.equal((await f.app.timeline(f.room.roomId)).length,150);const expanded=await f.app.older(f.room.roomId);assert.equal(expanded.length,160);assert.equal(expanded[0].text,'record 0');}finally{await f.app.disconnect();}
});
test('a delayed previous-session logout cannot replace a newer connected account status',async()=>{
 const f=fixture();await f.connect();const held=wait();f.latest.logout=()=>held.promise;const oldLogout=f.app.disconnect({revokeSession:true});await f.app.connect({homeserver:'https://other.example',accountId:'new-google',accessToken:'newtoken',storagePassword:'new private vault passphrase'});assert.equal(f.app.status().phase,'ready');held.resolve();await oldLogout;assert.equal(f.app.status().phase,'ready');assert.equal(f.latest.opts.baseUrl,'https://other.example');await f.app.disconnect();
});
test('thread drafts persist independently and a failed local outbox write prevents network transmission',async()=>{
 const f=fixture();try{await f.connect();await f.app.saveDraft(f.room.roomId,{text:'Main draft'});await f.app.saveDraft(f.room.roomId,{text:'Thread draft',threadRootId:'$root',replyToId:'$reply'});assert.equal((await f.app.getDraft(f.room.roomId)).text,'Main draft');assert.equal((await f.app.getDraft(f.room.roomId,{threadRootId:'$root'})).text,'Thread draft');assert.equal((await f.app.listDrafts()).length,2);f.setVaultDenied(true);await assert.rejects(()=>f.app.sendText(f.room.roomId,'Must stay local',{clientId:'durable-id'}),e=>e.code==='VOID_VAULT_WRITE');assert.equal(f.calls.filter(c=>c[0]==='send').length,0);}finally{await f.app.disconnect();}
});
test('unconfirmed sends survive reconnect with their original ID and cannot retry under a changed Matrix token',async()=>{
 const f=fixture();await f.connect();f.latest.sendEvent=async()=>{throw Error('Lost connection');};await assert.rejects(()=>f.app.sendText(f.room.roomId,'Unconfirmed text',{clientId:'recover-send'}));await f.app.disconnect();await f.connect();assert.equal((await f.app.pendingSends(f.room.roomId))[0].clientId,'recover-send');const retried=await f.app.retryPending(f.room.roomId,'recover-send');assert.equal(retried.clientId,'recover-send');assert.equal((await f.app.pendingSends(f.room.roomId)).length,0);
 f.latest.sendEvent=async()=>{throw Error('Lost connection');};await assert.rejects(()=>f.app.sendText(f.room.roomId,'Another pending',{clientId:'token-bound'}));await f.app.disconnect();await f.app.connect({homeserver:'https://matrix.example',accountId:'app-account',accessToken:'CHANGED_TOKEN',storagePassword:'private vault passphrase'});assert.equal((await f.app.pendingSends(f.room.roomId))[0].requiresOriginalSession,true);await assert.rejects(()=>f.app.retryPending(f.room.roomId,'token-bound'),e=>e.code==='VOID_RETRY_SESSION_CHANGED');await f.app.disconnect();
});
test('timeline reconciles same-author edits, encrypted reaction toggles, source previews and thread counts',async()=>{
 const f=fixture();try{await f.connect();f.records.push(event('$root',{body:'Original'}),event('$edit',{'m.new_content':{body:'Refined'},'m.relates_to':{rel_type:'m.replace',event_id:'$root'}},{time:101}),event('$forged',{'m.new_content':{body:'Forged'},'m.relates_to':{rel_type:'m.replace',event_id:'$root'}},{sender:'@other:matrix.example',time:102}),event('$reply',{body:'Thread reply','m.relates_to':{rel_type:'m.thread',event_id:'$root','m.in_reply_to':{event_id:'$root'}}},{time:103}),event('$react1',{reaction:'💜',target:'$root',active:true},{sender:'@owner:matrix.example',type:'io.voidline.reaction',time:104}),event('$react2',{reaction:'💜',target:'$root',active:false},{sender:'@owner:matrix.example',type:'io.voidline.reaction',time:105}),event('$react3',{reaction:'💜',target:'$root',active:true},{sender:'@member:matrix.example',type:'io.voidline.reaction',time:106}));const rows=await f.app.timeline(f.room.roomId);assert.equal(rows.length,2);assert.equal(rows[0].text,'Refined');assert.equal(rows[0].edited,true);assert.equal(rows[0].threadCount,1);assert.deepEqual(rows[0].reactions,[{emoji:'💜',count:1,mine:false}]);assert.equal(rows[1].replyPreview.text,'Refined');}finally{await f.app.disconnect();}
});
test('thread sends use standard Matrix thread relations and pins require actual room permission',async()=>{
 const f=fixture();try{await f.connect();await f.app.sendText(f.room.roomId,'In the thread',{threadRootId:'$root',clientId:'thread-send'});const content=f.calls.find(c=>c[0]==='send')[3];assert.equal(content['m.relates_to'].rel_type,'m.thread');assert.equal(content['m.relates_to'].event_id,'$root');await assert.rejects(()=>f.app.setPinned(f.room.roomId,'$root'),e=>e.code==='VOID_PERMISSION');}finally{await f.app.disconnect();}
});
test('opening empty Saved does not create a conversation or upload a note',async()=>{
 const f=fixture();try{await f.connect();f.latest.getAccountDataFromServer=async()=>null;const saved=await f.app.listSaved();assert.equal(saved.roomId,null);assert.deepEqual(saved.messages,[]);assert.equal(f.calls.filter(c=>c[0]==='create'||c[0]==='send').length,0);}finally{await f.app.disconnect();}
});
test('an older delayed draft validation cannot overwrite a newer per-thread draft',async()=>{
 const f=fixture();try{await f.connect();const held=wait();let first=true;f.crypto.isEncryptionEnabledInRoom=async()=>{if(first){first=false;await held.promise;}return true;};
 const older=f.app.saveDraft(f.room.roomId,{text:'Earlier input',threadRootId:'$thread'});await f.app.saveDraft(f.room.roomId,{text:'Latest input',threadRootId:'$thread'});held.resolve();assert.equal((await older).superseded,true);
 assert.equal((await f.app.getDraft(f.room.roomId,{threadRootId:'$thread'})).text,'Latest input');await f.app.disconnect();await f.connect();assert.equal((await f.app.getDraft(f.room.roomId,{threadRootId:'$thread'})).text,'Latest input');
 }finally{await f.app.disconnect();}
});
test('simultaneous conflicting retry payloads cannot both enter the SDK transport',async()=>{
 const f=fixture();try{await f.connect();const results=await Promise.allSettled([f.app.sendText(f.room.roomId,'First intent',{clientId:'collision'}),f.app.sendText(f.room.roomId,'Other intent',{clientId:'collision'})]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.find(r=>r.status==='rejected').reason.code,'VOID_RETRY_CONFLICT');assert.equal(f.calls.filter(c=>c[0]==='send').length,1);const receipt=await f.app.retryPending(f.room.roomId,'collision');assert.equal(receipt.status,'sent');assert.equal(f.calls.filter(c=>c[0]==='send').length,1);
 }finally{await f.app.disconnect();}
});
test('a cached source cannot be reopened after authoritative membership revocation and shared Saved is rejected',async()=>{
 const f=fixture();try{await f.connect();f.records.push(event('$private',{body:'Private source'}));f.latest.getJoinedRoomMembers=async()=>({joined:{'@member:matrix.example':{}}});
 await assert.rejects(()=>f.app.jumpToEvent(f.room.roomId,'$private'),e=>e.code==='VOID_MEMBERSHIP');assert.equal(f.calls.filter(c=>c[0]==='decrypt').length,0);
 f.latest.getAccountDataFromServer=async()=>({roomId:f.room.roomId});f.latest.getJoinedRoomMembers=async()=>({joined:{'@owner:matrix.example':{},'@member:matrix.example':{}}});await assert.rejects(()=>f.app.listSaved(),e=>e.code==='VOID_SAVED_PRIVACY');assert.equal(f.calls.filter(c=>c[0]==='send').length,0);
 }finally{await f.app.disconnect();}
});
test('SDK replacement content cannot bypass independent edit authenticity checks',async()=>{
 const f=fixture();try{await f.connect();const original=event('$original',{body:'Original verified text'});original.getOriginalContent=()=>({body:'Original verified text'});original.getContent=()=>({body:'Unverified injected replacement'});f.records.push(original,event('$untrusted-edit',{'m.new_content':{body:'Unverified edit'},'m.relates_to':{rel_type:'m.replace',event_id:'$original'}},{time:101}));
 f.crypto.getEncryptionInfoForEvent=async e=>({shieldColour:e.getId()==='$untrusted-edit'?1:0});const rows=await f.app.timeline(f.room.roomId);assert.equal(rows[0].text,'Original verified text');assert.equal(JSON.stringify(rows).includes('Unverified'),false);
 }finally{await f.app.disconnect();}
});
test('real Rust attachment encryption uploads no plaintext filename or bytes and authenticates downloaded media',async()=>{
 const f=fixture();try{await f.connect();const plain=new TextEncoder().encode('PRIVATE_ATTACHMENT_CONTENT'),file=new File([plain],'private-name.txt',{type:'text/plain'});let ciphertext,uploadedOptions;
 f.latest.uploadContent=async(blob,opts)=>{ciphertext=new Uint8Array(await blob.arrayBuffer());uploadedOptions=opts;return {content_uri:'mxc://matrix.example/opaque_media'};};
 await f.app.sendAttachment(f.room.roomId,file,{clientId:'file-send'});assert.equal(Buffer.from(ciphertext).includes(Buffer.from('PRIVATE_ATTACHMENT_CONTENT')),false);assert.equal(uploadedOptions.includeFilename,false);assert.equal(uploadedOptions.type,'application/octet-stream');
 const sent=f.calls.find(c=>c[0]==='send')[3];assert.equal(sent.filename,'private-name.txt');assert.ok(sent.file.key.k);f.records.push(event('$file',sent));
 const view=(await f.app.timeline(f.room.roomId))[0];assert.equal(view.attachment.name,'private-name.txt');assert.equal(JSON.stringify(view).includes(sent.file.key.k),false);assert.equal(JSON.stringify(view).includes('mxc://'),false);
 let downloadedURL,headers;f.setFetch(async(url,opts)=>{downloadedURL=url;headers=opts.headers;return new Response(ciphertext);});
 const download=await f.app.downloadAttachment(f.room.roomId,'$file');assert.equal(await download.blob.text(),'PRIVATE_ATTACHMENT_CONTENT');assert.ok(downloadedURL.includes('/_matrix/client/v1/media/download/'));assert.equal(downloadedURL.includes('Bearer'),false);assert.equal(headers.Authorization,'Bearer MEMORY_TOKEN');
 ciphertext[0]^=1;await assert.rejects(()=>f.app.downloadAttachment(f.room.roomId,'$file'),e=>e.code==='VOID_ATTACHMENT_TAMPERED');
 }finally{await f.app.disconnect();}
});
test('attachment validation blocks fake images, oversize files and cancelled uploads before a message send',async()=>{
 const f=fixture();try{await f.connect();await assert.rejects(()=>f.app.sendAttachment(f.room.roomId,new File(['<svg>not png</svg>'],'fake.png',{type:'image/png'})),e=>e.code==='VOID_FILE_TYPE');await assert.rejects(()=>f.app.sendAttachment(f.room.roomId,{size:9*1024*1024,arrayBuffer:async()=>new ArrayBuffer(0)}),e=>e.code==='VOID_FILE_SIZE');const controller=new AbortController();controller.abort();await assert.rejects(()=>f.app.sendAttachment(f.room.roomId,new File(['cancelled'],'note.txt',{type:'text/plain'}),{signal:controller.signal}),e=>e.code==='VOID_CANCELLED');assert.equal(f.calls.filter(c=>c[0]==='send').length,0);}finally{await f.app.disconnect();}
});
test('concurrent attachment retries share one ciphertext descriptor and remain retryable after acknowledgement',async()=>{
 const f=fixture();try{await f.connect();const held=wait(),file=new File(['One protected attachment'],'one.txt',{type:'text/plain'});let uploads=0;f.latest.uploadContent=async()=>{uploads++;await held.promise;return {content_uri:'mxc://matrix.example/shared_ciphertext'};};
 const first=f.app.sendAttachment(f.room.roomId,file,{clientId:'one-file'}),second=f.app.sendAttachment(f.room.roomId,file,{clientId:'one-file'});await new Promise(resolve=>setImmediate(resolve));held.resolve();const [a,b]=await Promise.all([first,second]);assert.deepEqual(a,b);assert.equal(uploads,1);assert.equal(f.calls.filter(c=>c[0]==='send').length,1);
 assert.deepEqual(await f.app.sendAttachment(f.room.roomId,file,{clientId:'one-file'}),a);assert.equal(uploads,1);assert.equal(f.calls.filter(c=>c[0]==='send').length,1);await assert.rejects(()=>f.app.sendAttachment(f.room.roomId,new File(['Other attachment'],'one.txt',{type:'text/plain'}),{clientId:'one-file'}),e=>e.code==='VOID_RETRY_CONFLICT');
 }finally{await f.app.disconnect();}
});
let failures=0;for(const[name,fn]of cases){try{await fn();console.log('PASS '+name);}catch(e){failures++;console.error('FAIL '+name,e);}}
console.log(`${cases.length-failures}/${cases.length} Matrix adapter boundary checks passed. Mock SDK transport; not a homeserver, WASM browser or two-account security test.`);process.exitCode=failures?1:0;
