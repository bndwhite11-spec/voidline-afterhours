import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';

// UI actions use the same delivered document across account changes. Independent
// D1 reads check that a rendered message is durable and its identity is stable.
export async function verifyMessaging({action,click,element,until,$,event,fill,one,state,registerForm,loginWithPassword,exchange,owner,beforeLogout,seeStage}){
  const peer={username:'quality_contact',password:randomBytes(26).toString('hex')};
  const submit=form=>form.dispatchEvent(event('submit'));
  const social=name=>'[data-social-action="'+name+'"]';
  const tab=view=>click(social('tab')+'[data-view="'+view+'"]');
  async function logout(){
    if($('#home-dialog[open]'))await action('close-dialog');
    await action('you');beforeLogout();await action('logout');
    await element('[data-home-form="login"]');
    assert.equal(state().account,null,'Account cleared on sign out');
    assert.ok(!$('#home-native-input'),'Composer cleared on sign out');
  }
  async function switchTo(person){
    await logout();
    await loginWithPassword(person.login||person.username,person.password);
    await until(()=>state().phase==='ready'&&state().account?.id===person.id);
  }
  async function openDirect(person){
    await action('social-open');
    await click(social('message')+'[data-username="'+person.username+'"]');
    const form=await element('[data-home-form="native-create"]');
    assert.equal(form.elements.namedItem('usernames').value,person.username,'Exact friend selected');
    form.elements.namedItem('acknowledge').checked=true;submit(form);
    await until(()=>state().nativeId&&$('#home-native-input')&&!$('#home-dialog[open]'));
    return state().nativeId;
  }
  const row=id=>state().nativeMessages?.find(message=>message.id===id);
  async function messageAction(id,name){
    const button=await element('[data-native-action="'+name+'"][data-event="'+id+'"]');
    const menu=button.closest('details');
    if(menu&&!menu.open)menu.querySelector('summary').click();
    button.click();
  }
  async function send(text,author){
    const composer=await element('#home-native-input');
    composer.value=text;composer.dispatchEvent(event('input'));
    submit($('[data-home-form="native-message"]'));
    const message=()=>state().nativeMessages?.find(row=>row.text===text);
    await until(message);
    const saved=await one('SELECT id,author_id,conversation_id FROM native_messages WHERE text=?',text);
    assert.ok(saved?.id===message().id&&saved.author_id===author.id&&saved.conversation_id===dm,'Exact DM, sender and persisted identity');
    return saved.id;
  }
  seeStage('second account');await logout();
  const {form,login}=await registerForm(peer.username+'@example.test');
  peer.login=login;
  fill(form,{username:peer.username,password:peer.password,passwordConfirm:peer.password,displayName:'Contact fixture'});
  submit(form);await action('finish-recovery');
  await until(()=>state().phase==='ready'&&state().account?.username===peer.username&&!$('[data-home="finish-recovery"]'));
  peer.id=state().account.id;assert.notEqual(peer.id,owner.id);
  seeStage('lookup');await action('social-open');
  const lookup=await element('[data-social-form="lookup"]');fill(lookup,{username:owner.username});submit(lookup);
  await click(social('send'));await element(social('cancel')+'[data-account="'+owner.id+'"]');
  seeStage('incoming');await switchTo(owner);await action('social-open');await tab('incoming');
  await click(social('accept')+'[data-account="'+peer.id+'"]');
  await until(()=>!$(social('accept'))&&$('#social-results .vs-empty'));
  await action('close-dialog');
  seeStage('first message');
  const dm=await openDirect(peer);
  const first=await send('First line\nSecond line',owner);
  seeStage('recipient history');await switchTo(peer);
  assert.equal(await openDirect(owner),dm,'Same pair reuses the existing DM');
  await until(()=>state().nativeMessages.some(row=>row.id===first&&row.text==='First line\nSecond line'));
  seeStage('private bookmark');
  await messageAction(first,'bookmark');await until(()=>row(first)?.saved);
  seeStage('reaction');
  await messageAction(first,'react');
  await click('#home-dialog [data-native-action="reaction"][data-emoji="👍"]');
  await until(()=>row(first)?.reactions?.some(item=>item.emoji==='👍'&&item.mine));
  seeStage('recipient reply');
  await messageAction(first,'reply');
  await until(()=>!$('#home-native-context')?.hidden);
  const second=await send('Reply from the other account',peer);
  assert.equal(row(second).reply_to_id,first,'Reply is bound to the original message');
  seeStage('recipient edit');
  await messageAction(second,'edit');
  const edit=await element('[data-home-form="native-edit"]');
  fill(edit,{text:'Edited reply'});submit(edit);
  await until(()=>row(second)?.text==='Edited reply'&&!$('#home-dialog[open]'));
  seeStage('file upload');
  await action('native-attach');
  const input=await element('[data-vn-file]');
  const content='A private file • fixture';
  const file=new File([content],'fixture.txt',{type:'text/plain'});
  Object.defineProperty(input,'files',{configurable:true,value:[file]});
  input.dispatchEvent(event('change'));
  await click('[data-vn-upload]:enabled');
  const caption=await element('[data-vn-caption]');
  caption.value='File caption';caption.dispatchEvent(event('input'));
  await click('[data-vn-send]:enabled');
  const attachment=()=>state().nativeMessages.find(item=>item.text==='File caption'&&item.attachments?.length);
  await until(attachment);
  const third=attachment().id;
  seeStage('sender history');await switchTo(owner);
  assert.equal(await openDirect(peer),dm,'Reopening a DM keeps its identity');
  await until(()=>row(third));
  assert.deepEqual(Array.from(state().nativeMessages,row=>row.id),[first,second,third],'All messages restored in order');
  assert.ok(!row(first).saved,'Recipient bookmark stays private');
  assert.ok(row(first).reactions.some(item=>item.emoji==='👍'&&!item.mine),'Shared reaction synced');
  assert.equal(row(second).text,'Edited reply','Updated message loaded from the server');
  assert.equal(row(second).reply_to_id,first,'Edit preserves reply identity');
  seeStage('received file');
  const asset=row(third).attachments[0];
  assert.match(asset.url,/^\/api\/media\/[a-f0-9]{64}$/);
  const download=await exchange(asset.url);
  assert.equal(download.status,200,'Other member can read the uploaded file');
  assert.match(download.headers.get('content-disposition')||'',/^attachment/);
  assert.equal(await download.text(),content,'Download matches the uploaded bytes');
  seeStage('delete original');
  await messageAction(first,'delete');
  submit(await element('[data-home-form="native-delete"]'));
  await until(()=>row(first)?.deleted_at&&!$('#home-dialog[open]'));
  const erased=await one('SELECT text,deleted_at FROM native_messages WHERE id=?',first);
  assert.ok(erased.deleted_at&&!erased.text,'Original became a persistent deletion marker');
  assert.equal(row(second).text,'Edited reply','Reply survives deletion of its parent');
  assert.equal((await one('SELECT count(*) n FROM native_conversations')).n,1,'One DM after multiple opens');
  assert.equal((await one('SELECT count(*) n FROM native_messages')).n,3,'No duplicate deliveries');
  seeStage('complete');
  return {friendRequestAccepted:true,accounts:2,conversations:1,messages:3,attachment:true,orderedHistory:true,privateBookmark:true,reaction:true,reply:true,edit:true,deletion:true};
}
