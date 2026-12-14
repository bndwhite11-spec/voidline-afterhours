// Matrix carries the SDP inside the existing verified encrypted room. The browser
// owns ICE, DTLS and SRTP; this module never handles private media keys.
export const CALL_EVENT = 'io.voidline.call.v1';
const RING_MS = 45000, DISCONNECT_MS = 35000;
const uuid = value => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
function within(promise,ms,message,signal) {
  let timer,cancel;
  const deadline=new Promise((_,reject)=>{
    cancel=()=>reject(err('Call ended.'));
    if(signal.aborted)return cancel();
    signal.addEventListener('abort',cancel,{once:true});
    timer=setTimeout(()=>reject(err(message)),ms);
  });
  return Promise.race([promise,deadline]).finally(()=>{
    clearTimeout(timer);signal.removeEventListener('abort',cancel);
  });
}
const err = message => Object.assign(new Error(message), {code:'VOID_CALL'});
const safeSDP = (s,type) => s?.type===type && typeof s.sdp==='string' && s.sdp.length<=50000 && s.sdp.startsWith('v=0');
export async function verifiedCallSignal(matrixCrypto,event){
  const sender=event.getSender(),device=event.getContent()?.from,key=event.getSenderKey();
  if(!sender||!key||typeof device!=='string'||!device||device.length>255)return false;
  const trust=await matrixCrypto.getEncryptionInfoForEvent(event);
  if(trust?.shieldColour!==0)return false;
  const devices=await matrixCrypto.getUserDeviceInfo([sender],true);
  return devices.get(sender)?.get(device)?.getIdentityKey()===key;
}
export async function verifiedCallDevice(matrixCrypto,peer,{deviceId,identityKey}={}){
  if(typeof deviceId!=='string'||!deviceId||typeof identityKey!=='string'||!identityKey)return false;
  const devices=await matrixCrypto.getUserDeviceInfo([peer],true),selected=devices.get(peer)?.get(deviceId);
  if(!selected||selected.getIdentityKey()!==identityKey)return false;
  const trust=await matrixCrypto.getDeviceVerificationStatus(peer,deviceId);
  return !!trust?.isVerified();
}
export function relayConfiguration(result) {
  const urls = (Array.isArray(result?.uris) ? result.uris : []).filter(uri =>
    typeof uri==='string' && /^turns?:(?:\[[0-9a-f:]+\]|[a-z0-9.-]+)(?::\d{1,5})?(?:\?transport=(?:udp|tcp))?$/i.test(uri));
  if(!urls.length || !result.username || !result.password || !(result.ttl>=60))
    throw err('The messaging service has no usable TURN relay. Ask its operator to check calling.');
  return {iceTransportPolicy:'relay',iceServers:[{urls,username:result.username,credential:result.password}]};
}
function gathered(pc) {
  if(pc.iceGatheringState==='complete')return Promise.resolve();
  return new Promise((resolve,reject)=>{
    function finish(error){clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);pc.removeEventListener('signalingstatechange',check);error?reject(error):resolve();}
    function check(){if(pc.signalingState==='closed')finish(err('Call ended.'));else if(pc.iceGatheringState==='complete')finish();}
    const timer=setTimeout(()=>finish(err('The TURN relay could not be reached. Check your connection and try again.')),14000);
    pc.addEventListener('icegatheringstatechange',check);pc.addEventListener('signalingstatechange',check);check();
  });
}
export function createSecureCalls({device,user,allow,send,relay,onChange=()=>{},media=globalThis.navigator?.mediaDevices,Peer=globalThis.RTCPeerConnection,now=Date.now}) {
  let active=null,closed=false;
  const seen=new Map();
  function current(c){if(closed||active!==c)throw err('Call has ended on this device.');}
  function publish(c,reason=''){
    onChange({phase:c.phase,room:c.room,peer:c.peer||'',kind:c.kind,reason,local:c.local||null,remote:c.remote||null,
      mic:c.local?.getAudioTracks().some(t=>t.enabled)||false,camera:c.local?.getVideoTracks().some(t=>t.enabled)||false,everConnected:!!c.connected});
  }
  function phase(c,value){current(c);c.phase=value;publish(c);}
  function cleanup(c,reason,notify=true) {
    if(active!==c)return;
    active=null;c.abort.abort();clearTimeout(c.timeout);clearTimeout(c.disconnected);clearInterval(c.policy);
    c.pc?.close();
    for(const t of c.local?.getTracks()||[]){t.removeEventListener?.('ended',c.trackEnded);t.stop();}
    for(const t of c.remote?.getTracks()||[])t.stop();
    c.local=null;c.remote=null;c.phase='ended';if(notify)publish(c,reason);
  }
  function envelope(c,action,extra={}){return {v:1,id:c.id,action,from:device,to:c.otherDevice||null,...extra};}
  const selectedDevice=c=>({deviceId:c.otherDevice||null,identityKey:c.otherKey||null});
  async function signal(c,action,extra={}){
    current(c);
    try{
      const sent=send(c.room,envelope(c,action,extra),selectedDevice(c),c.abort.signal);
      await within(sent,15000,'The calling service did not respond. Check your connection and try again.',c.abort.signal);
    }catch(error){
      current(c);
      // A lost acknowledgement for an earlier phase must not tear down a live call.
      if(action==='offer'&&c.otherDevice||action==='ringing'&&c.phase!=='ringing'||
         c.connected&&['answer','selected'].includes(action))return;
      throw error;
    }
    current(c);
  }
  function end(reason='Call ended.',remoteReason='hangup'){
    const c=active;if(!c)return;
    const payload=envelope(c,'end',{reason:remoteReason});
    cleanup(c,reason);if(c.sent||c.inbound)Promise.resolve().then(()=>send(c.room,payload,selectedDevice(c))).catch(()=>{});
  }
  function timer(c,delay,message,reason){clearTimeout(c.timeout);c.timeout=setTimeout(()=>{if(active===c)end(message,reason);},delay);}
  async function eligible(c){const who=await within(allow(c.room,selectedDevice(c)),12000,'Could not verify calling access.',c.abort.signal);current(c);if(!who||who===user||(c.peer&&who!==c.peer))throw err('The participants in this call changed.');c.peer=who;}
  async function mediaAndConnection(c) {
    await eligible(c);
    const config=relayConfiguration(await within(relay(),10000,'The TURN service did not respond.',c.abort.signal));current(c);
    const video=c.kind==='video',devices=video?'microphone and camera':'microphone';
    // Browsers can keep a permission prompt open indefinitely. A stream granted
    // after cancellation still belongs to this call and must be stopped.
    const capture=async()=>{
      let stream;
      try{stream=await media.getUserMedia({audio:true,video});}
      catch(error){
        if(error?.name==='NotAllowedError')throw err('Allow access to your '+devices+' in site settings and try again.');
        if(['NotFoundError','OverconstrainedError'].includes(error?.name))throw err('Connect your '+devices+' and try again.');
        throw err('Check your '+devices+' and close other apps using the same devices.');
      }
      if(active!==c||closed){for(const t of stream.getTracks())t.stop();throw err('Call ended.');}
      c.local=stream;
      c.trackEnded=event=>{
        if(active===c)end((event.target.kind==='video'?'Camera':'Microphone')+' disconnected. Check the device and call again.','failed');
      };
      for(const track of stream.getTracks())track.addEventListener?.('ended',c.trackEnded);
      if(!stream.getAudioTracks().some(t=>t.readyState!=='ended'))throw err('Microphone unavailable. Check the device and call again.');
      if(video&&!stream.getVideoTracks().some(t=>t.readyState!=='ended'))throw err('Camera unavailable. Check the device and call again.');
      return stream;
    };
    const stream=await within(capture(),45000,'Request timed out. Allow access to your '+devices+' and try again.',c.abort.signal);
    current(c);
    // Capture permission can stay pending while the selected device is revoked.
    // Revalidate its identity before creating transports with the new stream.
    await eligible(c);const pc=c.pc=new Peer(config);
    for(const t of stream.getTracks())pc.addTrack(t,stream);
    pc.ontrack=event=>{
      if(active!==c)return;
      if(event.streams?.length)c.remote=event.streams[0];
      else {c.remote ||= new MediaStream();c.remote.addTrack(event.track);}
      publish(c);
    };
    pc.onconnectionstatechange=()=>{
      if(active!==c)return;
      if(pc.connectionState==='connected'){c.connected=true;clearTimeout(c.timeout);if(!c.round)restored(c);return;}
      if(!['disconnected','failed'].includes(pc.connectionState))return;
      if(!c.connected){if(pc.connectionState==='failed')end('The relay connection failed.','failed');return;}
      if(c.disconnected)return;
      recovering(c);
      const recovery=c.inbound?signal(c,'restart'):restartOffer(c);
      recovery.catch(()=>{if(active===c)end('The relay connection could not be restored.','failed');});
    };
    c.policy=setInterval(()=>{if(c.checking)return;c.checking=true;eligible(c).catch(()=>{if(active===c)end('Call ended because access could no longer be verified.','failed');}).finally(()=>{c.checking=false;});},15000);
    publish(c);return pc;
  }
  function recovering(c){
    if(!c.disconnected)c.disconnected=setTimeout(()=>{if(active===c)end('Connection lost. Start a new call to reconnect.','failed');},DISCONNECT_MS);
    if(c.phase!=='reconnecting')phase(c,'reconnecting');
  }
  function restored(c){
    clearTimeout(c.disconnected);c.disconnected=null;
    if(c.phase!=='connected')phase(c,'connected');
  }
  async function renewRelay(c){
    await eligible(c);
    const config=relayConfiguration(await within(relay(),10000,'The TURN service did not respond.',c.abort.signal));current(c);c.pc.setConfiguration(config);
  }
  async function restartOffer(c){
    if(c.inbound||c.round||!c.otherDevice||c.pc.signalingState!=='stable')return;
    c.round=crypto.randomUUID();recovering(c);await renewRelay(c);
    const offer=await description(c,'offer',c.pc,true);
    await signal(c,'ice-offer',{round:c.round,description:offer});
  }
  async function negotiate(c,operation){
    const value=await within(operation,12000,'Call setup timed out. Check your connection and try again.',c.abort.signal);
    current(c);return value;
  }
  async function description(c,type,pc,restart=false){
    const local=await negotiate(c,type==='offer'?pc.createOffer(restart?{iceRestart:true}:undefined):pc.createAnswer());
    await negotiate(c,pc.setLocalDescription(local));await gathered(pc);current(c);
    const value=pc.localDescription;
    if(!safeSDP(value,type)||!/^a=candidate:.* typ relay(?: |$)/m.test(value.sdp.replaceAll('\r','')))throw err('The TURN relay did not return a usable media candidate.');
    return {type:value.type,sdp:value.sdp};
  }
  const supported=()=>!closed&&!!Peer&&typeof media?.getUserMedia==='function';
  function open(room,id,kind,inbound){
    if(!supported())throw err('Calling is unavailable in this browser.');
    if(active)throw err('Finish your current call first.');
    const c=active={room,id,kind,inbound,abort:new AbortController(),phase:inbound?'checking':'preparing'};return c;
  }
  async function start(room,kind){
    if(!['voice','video'].includes(kind))throw err('Choose a voice or video call.');
    const c=open(room,crypto.randomUUID(),kind,false);publish(c);
    try{
      const pc=await mediaAndConnection(c);const desc=await description(c,'offer',pc);
      c.sent=true;await signal(c,'offer',{kind,description:desc});
      if(c.phase==='preparing')phase(c,'calling');
      // The answer/transport can arrive before the offer's HTTP acknowledgement.
      // Never overwrite its media timeout (or a connected call) with No answer.
      if(!c.otherDevice&&!c.connected)timer(c,RING_MS,'No answer.','timeout');
    }catch(error){if(active===c)end(error?.code==='VOID_CALL'?error.message:'Call setup failed. Check device verification, hardware and service connectivity.','failed');}
  }
  async function answer(){
    const c=active;if(!c?.inbound||c.phase!=='ringing')return;
    phase(c,'answering');clearTimeout(c.timeout);
    try{
      const pc=await mediaAndConnection(c);await negotiate(c,pc.setRemoteDescription(c.offer));
      const desc=await description(c,'answer',pc);await signal(c,'answer',{description:desc});
      if(!c.connected){phase(c,'connecting');timer(c,RING_MS,'The media connection timed out.','failed');}
    }catch(error){if(active===c)end(error?.code==='VOID_CALL'?error.message:'Could not answer this call.','failed');}
  }
  function remember(id){
    seen.set(id,now());
    for(const [key,t] of seen)if(t<now()-2*RING_MS||seen.size>256)seen.delete(key);
  }
  async function incoming({room,sender,senderKey,content:b,time}){
    if(closed||!supported()||!b||b.v!==1||!uuid(b.id)||!Number.isFinite(time)||time>now()+10000||now()-time>RING_MS||typeof b.from!=='string'||!b.from||b.from.length>255)return;
    if(b.to!=null && b.to!==device)return;
    if(sender===user)return;
    if(!active && b.action==='end'){remember(b.id);return;}
    if(b.action==='offer'){
      if(active||seen.has(b.id)||!['voice','video'].includes(b.kind)||!safeSDP(b.description,'offer'))return;
      const c=open(room,b.id,b.kind,true);c.peer=sender;c.otherDevice=b.from;c.otherKey=senderKey||null;
      remember(b.id);
      try{
        await eligible(c);relayConfiguration(await within(relay(),10000,'The TURN service did not respond.',c.abort.signal));current(c);
        if(now()-time>=RING_MS){cleanup(c,'Missed call.');return;}
        c.offer=b.description;phase(c,'ringing');timer(c,RING_MS-(now()-time),'Missed call.','timeout');
        await signal(c,'ringing');
      }catch{if(active===c)cleanup(c,'Call invitation could no longer be verified.',c.phase!=='checking');}return;
    }
    const c=active;if(!c||c.id!==b.id||room!==c.room||sender!==c.peer||c.otherDevice&&b.from!==c.otherDevice)return;
    if(b.action==='ringing'&&!c.inbound&&['preparing','calling'].includes(c.phase)){phase(c,'remote-ringing');return;}
    if(b.action==='end'){
      const reason=b.reason==='declined'?'Call declined.':c.inbound&&c.phase==='ringing'?'Missed call.':'Call ended.';
      cleanup(c,reason);return;
    }
    if(b.action==='selected'&&c.inbound&&b.selected!==device){cleanup(c,'Answered on another device.');return;}
    if(c.connected&&c.otherDevice&&['restart','ice-offer','ice-answer'].includes(b.action)){
      try{
        if(b.action==='restart'){await restartOffer(c);return;}
        if(!uuid(b.round))return;
        if(b.action==='ice-offer'&&c.inbound&&!c.round&&c.lastRound!==b.round&&safeSDP(b.description,'offer')){
          c.round=b.round;c.lastRound=b.round;recovering(c);await renewRelay(c);
          await negotiate(c,c.pc.setRemoteDescription(b.description));
          const answer=await description(c,'answer',c.pc);
          await signal(c,'ice-answer',{round:b.round,description:answer});
        }else if(b.action==='ice-answer'&&!c.inbound&&c.round===b.round&&safeSDP(b.description,'answer')){
          await negotiate(c,c.pc.setRemoteDescription(b.description));
        }else return;
        c.round=null;if(c.pc.connectionState==='connected')restored(c);
      }catch{if(active===c)end('The relay connection could not be restored.','failed');}return;
    }
    if(b.action==='answer'&&!c.inbound&&!c.otherDevice&&safeSDP(b.description,'answer')){
      c.otherDevice=b.from;c.otherKey=senderKey||null;
      try{await eligible(c);await negotiate(c,c.pc.setRemoteDescription(b.description));
        await signal(c,'selected',{to:null,selected:b.from});
        if(!c.connected){phase(c,'connecting');timer(c,RING_MS,'The media connection timed out.','failed');}
      }catch{if(active===c)end('The call could not connect.','failed');}
    }
  }
  function toggle(kind){const c=active;if(!c?.local)return;const tracks=kind==='camera'?c.local.getVideoTracks():c.local.getAudioTracks();const enabled=!tracks.some(t=>t.enabled);for(const t of tracks)t.enabled=enabled;publish(c);}
  return {supported,start,answer,incoming,toggle,end,decline:()=>end('Call declined.','declined'),
    close(){closed=true;if(active)cleanup(active,'Messaging device locked.');seen.clear();},
    recheck(){const c=active;if(c&&c.phase!=='checking')eligible(c).catch(()=>{if(active===c)end('The participants or verified devices changed.','failed');});}};
}
