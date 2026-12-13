'use strict';
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/cosmetics.js'),'utf8');
async function settle(){for(let n=0;n<5;n++)await new Promise(setImmediate);}
async function client({available=true,changed=false,fail=false}={}){
 const dom=new JSDOM('<!doctype html><dialog id="home-dialog" open></dialog>',{url:'https://gift.example',runScripts:'outside-only'});
 const {window}=dom,{document}=window,dialog=document.querySelector('dialog'),calls=[],notes=[];
 window.matchMedia=()=>({matches:false});
 const account={id:'sender'},person={id:'recipient-id',displayName:'River',username:'river'};
 const model={id:'gift-rose',type:'gift',active:true,acquisitionPolicy:'legacy-free',name:'Chrome Rose'};
 const state={account,dialogGeneration:0,view:'chats'},esc=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const bridge={
  state,esc,guard:()=>()=>account===state.account,announce(){},render(){},
  showDialog(title,copy,html){dialog.innerHTML='<h2>'+esc(title)+'</h2>'+html;return ++state.dialogGeneration;},
  registerExtension(extension){this.extension=extension;extension.init(this);},
  async request(path,body){
   calls.push({path,body});
   if(path.endsWith('/catalog'))return {items:[model]};
   if(path.endsWith('/inventory'))return {owned:[],instances:[]};
   if(path.includes('/recipient?'))return {recipient:changed?{...person,id:'other-account'}:person,wished:true};
   if(path.endsWith('/gifts')){
    if(fail)throw Error('Connection interrupted.');
    return {acknowledged:true,gift:{id:'request-1',state:'pending'}};
   }
   if(path.endsWith('/request-status'))return {record:{id:'request-1',state:'pending'}};
   throw Error('Unexpected endpoint '+path);
  }
 };
 window.VoidHome=bridge;
 window.VoidGiftNotes={available:()=>available,send:async note=>{notes.push(note);}};
 window.eval(source);
 await bridge.extension.onAccount();
 await window.VoidCosmetics.sendTo(person);
 const get=selector=>dialog.querySelector(selector);
 const click=action=>{const button=get('[data-vc-action="'+action+'"]');assert(button,action);button.click();};
 click('send-form');assert.equal(get('[name=username]').value,'river');assert(get('[name=username]').readOnly);
 get('form').requestSubmit();await settle();
 const type=(name,value)=>{const field=get('[name='+name+']');field.value=value;field.dispatchEvent(new window.Event('input',{bubbles:true}));};
 return {window,dialog,notes,calls,type,get,click,close:()=>window.close()};
}
(async()=>{
 for(const mode of ['encrypted','unavailable','lost','changed']){
  const app=await client({available:mode!=='unavailable',changed:mode==='changed',fail:mode==='lost'});
  try{
   if(mode==='changed'){
    assert.match(app.dialog.textContent,/recipient changed/);assert.equal(app.get('[name=dedication]'),null);continue;
   }
   assert.match(app.dialog.textContent,/On their wishlist/);
   const privateText='A private\n<message> & surprise';
   app.type('wrapping','thanks');app.type('dedication',privateText);
   assert.equal(app.get('[data-vc-preview=dedication]').textContent,privateText);
   app.click('review-presentation');
   if(mode==='unavailable'){
    assert(app.get('[data-vc-review]').hidden);
    app.get('[name=without]').click();app.click('review-presentation');
    assert(app.get('[data-vc-private]').hidden);
   }
   assert(!app.get('[data-vc-review]').hidden);
   assert.equal(app.calls.filter(c=>c.path.endsWith('/gifts')).length,0);
   app.get('form').requestSubmit();await settle();
   const request=app.calls.find(c=>c.path.endsWith('/gifts')).body;
   assert.equal(request.wrapping,'thanks');assert.equal(request.recipientId,'recipient-id');
   assert(!JSON.stringify(app.calls).includes('private'));assert(!JSON.stringify(app.window.sessionStorage).includes('private'));
   if(mode==='lost'){
    app.click('check-status');await settle();
    assert.equal(app.calls.filter(c=>c.path.endsWith('/gifts')).length,1);
   }
   assert.match(app.dialog.textContent,/request-1/);
   assert.equal(app.notes.length,mode==='encrypted'?1:0);
   if(mode==='encrypted'){assert.equal(app.notes[0].message,privateText);assert.equal(app.notes[0].requestId,'request-1');}
   assert(!app.dialog.textContent.includes(privateText));
  }finally{app.close();}
 }
 console.log('PASS personal gift DOM controls, recipient identity, wrapping, private drafts, unavailable encryption and lost acknowledgement.');
})().catch(error=>{console.error(error);process.exitCode=1;});
