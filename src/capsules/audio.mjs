// The stage supplies live getters for the device audio context, account and
// voice list. Cancelling a stale cue must never stop a later opening.
export function makeAudio(state){
  // Synthetic contact sounds. A short, filtered noise burst models friction.
  // Lower-frequency damped pitches supply the plastic, wood or rubber impact.
  // [frequency, length, peak gain, noise, attack, end frequency ratio]
  const instruments={
    paper:[1350,.14,.046,true],fabric:[620,.19,.062,true],zip:[2600,.19,.039,true],
    clip:[1080,.042,.021],tap:[330,.06,.026],key:[155,.085,.041],drop:[620,.082,.021,false,.005,1.5],
    spring:[1150,.093,.01],motor:[98,.25,.013],rubber:[288,.12,.023],chime:[790,.18,.009,false,.005,.98],
    clap:[1260,.075,.068,true],air:[2100,.16,.042,true],
    peel:[1550,.138,.043,true,.052,2.1],fold:[840,.124,.047,true,.026,.49],
    slide:[1140,.193,.042,true,.068,.48],catch:[735,.038,.016,false,.003,.39],
    wood:[246,.094,.029,false,.003,.72],snap:[1760,.053,.038,true,.004,.58],
    felt:[425,.17,.058,true,.036,.53],rain:[3150,.25,.022,true,.074,.58],
    brass:[930,.104,.011,false,.003,.88],paw:[235,.08,.023,false,.012,.79],
    // Tonal voices take pitches in semitones from C5. Most ring only
    // briefly so the mechanical sounds of the gift stay distinct.
    bloom:[523.25,.26,.011,false,.024,1],glint:[523.25,.184,.008,false,.013,1],
    bell:[523.25,.155,.009,false,.004,1],reed:[523.25,.17,.011,false,.023,.987],
    boot:[523.25,.092,.008,false,.005,1],plop:[523.25,.121,.012,false,.006,1.16],
    // Ratchet teeth, the spring, and the two contact surfaces of the lock.
    tooth:[1350,.026,.009,false,.001,.53],coil:[102,.235,.009,false,.14,2.88],
    click:[3300,.047,.031,true,.001,.37],knock:[183,.167,.035,false,.002,.39],
    lift:[334,.178,.009,false,.013,2.09],breath:[390,.493,.047,true,.192,5.3],
    body:[261.625,.565,.012,false,.028,1],spark:[523.25,.461,.009,false,.008,1]
  };
  // One physical opening and its performance share a voice list. A seek,
  // tap, new opening or external mute always ends that handoff. Weak keys
  // let the player discard every voice when it closes the context.
  const scores=new WeakMap();
  function score(events,elapsed=0,{handoff,play,until=0}={}){
    const ctx=state.context;
    if(!ctx||state.account!==state.owner()||!state.opted()||state.reduced())return ()=>{};
    const previous=scores.get(state.voices);
    if(!play||play!==previous?.handoff||ctx.currentTime>previous.until)state.silence();
    const group=state.voices,start=ctx.currentTime-elapsed;
    const ticket={handoff,until:start+until};
    scores.set(group,ticket);
    for(const [delay,kind,steps=0,level=1] of events){
      if(delay<elapsed)continue;
      const [base,length,volume,noise,attack=.005,ratio]=instruments[kind];
      const hz=base*2**(steps/12);
      const t=start+delay;
      try{
        const gain=ctx.createGain();
        let src;
        if(noise){
          const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate);
          const data=buffer.getChannelData(0);
          for(let i=0;i<data.length;i++){
            // Tape stretches and releases in short, accelerating bursts.
            const u=i/data.length;
            const friction=kind==='peel' ? .63+.37*Math.sin(34*u+50*u*u) : .82+.17*Math.sin(i*.036);
            data[i]=(Math.random()*2-1)*friction;
          }
          src=ctx.createBufferSource();src.buffer=buffer;
          const filter=ctx.createBiquadFilter();filter.type='bandpass';
          filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(hz*(ratio??.65),t+length);
          src.connect(filter);filter.connect(gain);
        }else{
          src=ctx.createOscillator();src.type=(kind==='motor'||kind==='reed'||kind==='boot')?'triangle':'sine';
          src.frequency.setValueAtTime(hz,t);
          src.frequency.exponentialRampToValueAtTime(hz*(ratio??.52),t+length);
          src.connect(gain);
        }
        const peak=volume*level;
        gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(peak,t+attack);
        // Leave room for the transient before the body of the note decays.
        if(kind==='body'||kind==='spark'||kind==='breath'){
          gain.gain.exponentialRampToValueAtTime(peak*.28,t+length*.57);
        }
        gain.gain.exponentialRampToValueAtTime(.00001,t+length);
        gain.connect(ctx.destination);src.start(t);src.stop(t+length);group.push(src);
      }catch{/* Sound is optional on devices without full Web Audio support. */}
    }
    return ()=>{if(group===state.voices&&scores.get(group)===ticket)state.silence();};
  }
  const cues={
    'chudjak-plush':[[.32,'fabric'],[.68,'fabric']],
    'pepe-keycap':[[.25,'key'],[.53,'spring']],
    'midnight-tape':[[.12,'clip'],[.26,'motor'],[.68,'motor']],
    'copium-reserve':[[.18,'tap'],[.46,'air']],
    'copium-cartridge':[[.18,'clip'],[.52,'air']],
    'pocket-terminal':[[.16,'tap'],[.54,'chime']],
    'egoists-volume':[[.15,'clip'],[.38,'paper'],[.74,'paper']],
    frogboard:[[.24,'key'],[.35,'key'],[.76,'key']],
    'buffer-cat':[[.18,'fabric'],[.68,'rubber']],
    'touch-grass-terrarium':[[.09,'clip'],[.28,'fabric'],[.72,'drop']],
    'load-bearing-hamster':[[.14,'fabric'],[.53,'paper'],[.8,'tap']],
    'plot-armour-duck':[[.19,'tap'],[.36,'tap'],[.52,'tap'],[.77,'rubber']],
    'shared-umbrella':[[.06,'drop'],[.17,'drop'],[.39,'paper']],
    'five-more-minutes':[[.08,'chime'],[.36,'clip'],[.6,'fabric']],
    'pocket-applause':[[.09,'clip'],[.32,'clap'],[.42,'clap'],[.54,'clap']],
    'still-awake-pager':[[.03,'chime'],[.11,'chime']]
  };
  function performance(family,motion,tap,elapsed=0){
    if(!Object.hasOwn(cues,family))return ()=>{};
    let beats=cues[family];
    if(tap)beats=family==='pocket-applause'?[[.27,'clap'],[.71,'clap']]:[[.35,beats[0][1]]];
    if(family==='pepe-keycap'){
      const frames=motion.layers.find(l=>l.name==='keycap')?.frames;
      if(frames)beats=frames.filter((f,i)=>f.y>1&&(frames[i-1]?.y||0)<f.y&&(frames[i+1]?.y||0)<=f.y).map(f=>[f.at,'key']);
    }
    return score(beats.map(([fraction,kind])=>[fraction*motion.duration/1000,kind]),elapsed,
      {play:!tap&&!elapsed&&family});
  }
  const wrapping={
    birthday:[[.12,'chime']],thanks:[[.1,'paper']],goodnight:[[.15,'fabric']],
    congratulations:[[.09,'clap']],plain:[[.2,'paper']],
  };

  // The sound of the package belongs to the family. It never hints at
  // which model is inside. The last notes sound as the prize clears the rim.
  const openings={
    'afterhours-objects':[[.1,'wood'],[.3,'fold'],[.44,'brass'],[.53,'bell',-8],[.66,'glint',4]],
    'internet-relics':[[.09,'key'],[.23,'snap'],[.36,'boot',-9],[.53,'boot',-5],[.62,'boot',2]],
    'afterhours-guild':[[.1,'brass'],[.22,'clip'],[.36,'slide'],[.54,'reed',-7],[.65,'reed',0]],
    'ego-archive':[[.1,'snap'],[.27,'slide'],[.43,'air'],[.54,'glint',5],[.64,'glint',12]],
    'chain-signals':[[.09,'catch'],[.19,'brass'],[.29,'brass'],[.52,'bell',-2],[.65,'bell',5]],
    'classic-cartridges':[[.12,'clip'],[.32,'motor'],[.45,'slide'],[.55,'plop',0],[.67,'glint',7]],
    'chudjak-plush':[
      [.10,'peel'],[.24,'fold'],[.32,'fold',-4],[.44,'felt'],
      [.50,'bloom',-10],[.593,'glint',-3]],
    'pepe-keycap':[
      [.10,'clip'],[.16,'clip'],[.485,'spring'],
      [.54,'bloom',0],[.62,'glint',7]],
    'midnight-tape':[
      [.12,'clip',-3],[.254,'snap'],[.31,'motor'],[.422,'motor',5],
      [.51,'reed',-7],[.613,'reed',-2]],
    'copium-reserve':[
      [.11,'tap',-5],[.285,'slide',-7],[.37,'brass',-8],[.455,'key',-2],
      [.51,'bloom',-12],[.553,'glint',-5]],
    'copium-cartridge':[
      [.10,'peel',3],[.265,'slide',5],[.485,'catch'],
      [.534,'plop',-2],[.64,'bell',5]],
    'pocket-terminal':[
      [.075,'zip'],[.288,'fold'],[.391,'fabric'],
      [.514,'boot',-5],[.574,'boot',2],[.634,'boot',7]],
    'egoists-volume':[
      [.10,'fabric'],[.23,'slide'],[.404,'paper'],[.458,'paper',5],
      [.49,'bell',-3],[.555,'bloom',0],[.62,'bell',4]],
    'frogboard':[
      [.10,'clip',-4],[.16,'clip',1],[.24,'slide'],[.375,'key'],[.443,'key',4],
      [.515,'boot',7],[.577,'boot',4],[.639,'boot',0]],
    'buffer-cat':[
      [.10,'peel'],[.224,'catch'],[.28,'fold'],[.365,'fold'],[.49,'fabric'],
      [.54,'bloom',0],[.62,'glint',4]],
    'touch-grass-terrarium':[
      [.12,'clip',4],[.247,'slide'],[.39,'air',-4],
      [.493,'bell',2],[.566,'plop',9],[.64,'bell',14]],
    'load-bearing-hamster':[
      [.109,'snap'],[.21,'fold',-5],[.288,'wood'],[.37,'wood',3],[.465,'paw'],
      [.51,'reed',-8],[.605,'bell',4]],
    'plot-armour-duck':[
      [.113,'catch'],[.215,'brass'],[.302,'brass',7],[.402,'rubber'],
      [.52,'glint',0],[.61,'plop',5]],
    'shared-umbrella':[
      [.118,'drop',4],[.214,'rain'],[.297,'snap',-4],[.427,'drop',-2],
      [.515,'glint',9],[.62,'glint',2]],
    'five-more-minutes':[
      [.105,'felt'],[.235,'tap',-4],[.328,'fold'],[.456,'felt',-3],
      [.495,'bloom',-3],[.60,'glint',-7]],
    'pocket-applause':[
      [.11,'clip'],[.247,'slide',-4],[.311,'fabric'],[.43,'wood',7],
      [.495,'reed',-5],[.565,'reed',0],[.634,'bell',4]],
    'still-awake-pager':[
      [.142,'snap'],[.234,'slide'],[.425,'catch',4],
      [.502,'boot',4],[.599,'boot',11]]
  };
  const fallback=[[.12,'clip'],[.34,'fabric'],[.54,'bloom'],[.62,'glint',7]];
  // Common through Mythic rise along the C major scale. Keep the energy
  // constant across rarities so a higher tier never produces a louder cue.
  const transpose=[0,2,4,5,7,9];
  const tonal=new Set(['bloom','glint','bell','reed','boot','plop']);
  // The heavy snap leads the rise. Keep the same material and pitch for
  // every possible award within a family until its lid clears the seam.
  const mechanism=[
    [.135,'tooth',-6,.64],[.211,'tooth',-4,.76],[.271,'tooth',-2,.84],
    [.314,'tooth',0,.93],[.347,'tooth',2],[.37,'tooth',4,.79],
    [.166,'coil'],[.355,'click',-6,.61],[.431,'breath'],
    [.495,'knock'],[.5,'click'],[.532,'lift']
  ];
  // [attack, interval in semitones from the last family note]. Tail length
  // follows the motion of the ripples, leaves, shards, helix, wings or comets.
  const tails=[
    [[.91,0]],
    [[.843,-5],[.939,0]],
    [[.837,0],[.908,7],[1.037,0]],
    [[.837,-5],[.909,0],[.981,4],[1.055,7]],
    [[.861,-12],[.878,-5],[1,0],[1.021,7]],
    [[.838,-12],[.887,-5],[.932,0],[.972,7],[1.016,4],[1.074,12]]
  ];
  function physicalIntro(handoff,phrase,tier,beat){
    const last=phrase.at(-1)[2];
    const cadence=tails[tier]||[[.869,-5],[.972,0]];
    const events=phrase.map(([at,kind,step])=>at<.49
      ?[at,kind,step,.88]
      :[.633+(at-.49)*1.03,kind,step]);
    events.push(...mechanism,[.682,'body',last-12],[.716,'body',last-5,.58]);
    // Similar loudness for a single pearl and a shower of six comets.
    for(const [at,interval] of cadence){
      events.push([at,'spark',last+interval,.92/Math.sqrt(cadence.length)]);
    }
    const scaled=events.map(([at,...cue])=>[at*beat,...cue]);
    return score(scaled,0,{handoff,until:1.48*beat});
  }
  function intro(family,modelId,tierIndex,physicalBeat){
    if(Object.hasOwn(wrapping,family))return score(wrapping[family]);
    if(!Object.hasOwn(openings,family))return score(fallback);
    // A stable key for each design within the edition. Transpose the
    // whole phrase to keep its intervals intact, never the mechanical cues.
    const shift=modelId&&Number.isInteger(tierIndex)?transpose[tierIndex]:0;
    const notes=openings[family];
    const phrase=shift?notes.map(event=>{
      const [at,voice,steps]=event;
      return tonal.has(voice)?[at,voice,steps+shift]:event;
    }) : notes;
    if(!physicalBeat)return score(phrase);
    // The original cartridge and its five Standard siblings are filed in
    // two gallery series but share one object-performance sound bank.
    const cartridge=family==='classic-cartridges'||modelId==='gift-copium-cartridge';
    return physicalIntro(cartridge?'copium-cartridge':family,phrase,tierIndex,physicalBeat);
  }
  return {intro,performance};
}
