// Tiny, independently animated details for the short interval between case
// and performance. Each one is drawn around its centre on a 24-unit grid.
// Exact design IDs let an older, saved opening keep its own illustration.
export const insignia=new Map();
const ink='#242435',pearl='#fff7d9',gold='#ffd770',rose='#ff9c99',mint='#9deab8',
  blue='#84d9ff',lilac='#c8b6ff',silver='#e0e7ff',rust='#fc975b';
const paint=(d,fill=pearl,stroke=ink,w=1.4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const wire=(d,stroke=ink,w=1.6)=>paint(d,'none',stroke,w);
const disc=(x,y,r,fill=pearl,edge=ink,w=1.3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
const pin=(x,y,r=1.2,c=ink)=>disc(x,y,r,c,'none');
const gem=(id,motion,svg)=>insignia.set('gift-'+id,{motion,svg});
const star=(color)=>paint('M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z',color);
const rays=(n,d,stroke,w)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n})">${wire(d,stroke,w)}</g>`).join('');
const heart=c=>paint('M0 10-9 1Q-14-9-5-9Q-2-9 0-5Q6-14 11-6Q14 0 0 10Z',c)+wire('M-8-3Q-8-6-5-6',pearl);
const wheel=c=>disc(0,0,10,c)+disc(0,0,6,ink)+rays(5,'M0-2V-7',c,2.9)+disc(0,0,2,pearl);

// The plush's sewing box.
gem('chudjak-original','spin',disc(0,0,10,gold)+disc(0,0,7,'#db954d')+wire('M-3-3 3 3M-3 3 3-3',pearl,2.4));
gem('chudjak-midnight-hoodie','swing',paint('M-5-8H5V7L0 11-5 7Z',lilac)+wire('M-2-5H2M-2-1H2M-2 3H2')+disc(0,-9,3,gold));
gem('chudjak-helmet','hop',paint('M-10-7 0-11 10-7V3L0 11-10 3Z',mint)+wire('M-6-2 0-6 6-2M-6 3 0-1 6 3',ink,2.5));
gem('chudjak-patchwork','sail',paint('M-9-9H9V9H-9Z',rose)+paint('M0 0H9V9H0ZM0 0H-9V-9H0Z',gold)+wire('M-6-6 6 6M-6 6 6-6',pearl));
gem('chudjak-silver-thread','swing',paint('M-10-8H10L6-5V5L10 8H-10L-6 5V-5Z',silver)+wire('M-6-4 6-2-6 1 6 3-6 5M-6 5Q-12 3-12 9'));
gem('chudjak-velvet-eclipse','drift',paint('M3-11A11 11 0 1 0 10 4Q-5 7 3-11Z',lilac)+paint('M8-10 10-6 13-5 9-3 8 0 6-4 3-5 7-6Z',gold));

// Keycap materials: legend, traces, sleep, pond, hot mineral, eclipse.
gem('pepe-desk-green','hop',paint('M-7-8H7L11 5V9H-11V5Z',mint)+wire('M-10 5H10M0 2V-5M-4-1 0-5 4-1',ink,2));
gem('pepe-terminal-clear','pulse',wire('M-10-6H-3V5H10M3-10V-3H9M-9 1V8H-3',mint,2.8)+disc(-10,-6,2)+disc(10,5,2)+disc(3,-9,2));
gem('pepe-night-shift','drift',paint('M-10-9H9L-2 2H10V9H-10L1-2H-10Z',blue)+wire('M-7-6H1',pearl));
gem('pepe-porcelain-pond','sail',paint('M0 9Q-13 9-11-4Q-4-3 0 3Q4-3 11-4Q13 9 0 9',mint)+paint('M0 6Q-10-1 0-11Q10-1 0 6Z',rose));
gem('pepe-meteor-core','fall',paint('M-10 5Q-12-4-3-10V-5L10-11 6-3 11-4Q7 11-3 11Z',rust)+disc(-3,4,5,gold));
gem('pepe-black-opal-eclipse','spin',disc(0,0,10,lilac)+disc(2,-1,8,ink,pearl)+wire('M-9-1V7M-13 3H-5',gold,2.2));

// Cassette transport and printing details.
gem('tape-graphite-session','spin',wheel(silver));
gem('tape-clear-leader','sail',paint('M-11-6Q-6-11 0-6T11-6V6Q6 11 0 6T-11 6Z',blue)+wire('M0-5V5M-7-2V3M7-3V2',pearl,2));
gem('tape-splice-repair','swing',paint('M-9-10 11 4 7 10-12-4Z',rust)+paint('M8-11-10 6-4 11 12-5Z',pearl)+wire('M-1-1 3 3'));
gem('tape-brushed-deck','pulse',wire('M-9 6V0M-3 6V-8M3 6V-4M9 6V-10',mint,3.4)+wire('M-10 10H10',silver));
gem('tape-night-press','spin',disc(0,0,10,ink,gold)+disc(0,0,6,gold)+rays(4,'M0-12V-4',pearl,1.5)+pin(0,0,2));

// Reserve hardware and the six cartridge punchlines.
gem('tank-field-enamel','spin',disc(0,0,8,'none',rust,4)+rays(4,'M0-8V-1',rust,2.6)+disc(0,0,3,gold));
gem('tank-sight-glass','rise',disc(-2,1,8,'#60ced8',pearl)+wire('M-7 0Q-7-3-4-4',pearl,2)+disc(7,-7,3,blue,pearl));
gem('tank-field-repair','spin',paint('M-6-10H6L12 0 6 10H-6L-12 0Z',silver)+disc(0,0,5,ink)+wire('M-8-2-5-7H2',pearl));
gem('tank-kiln-white','rise',paint('M-3-11Q-1-4-6-3L-7-7Q-16 11 0 11Q14 10 8-5L5 0Q5-8-3-11Z',rust)+paint('M0-2Q-7 8 0 9Q7 8 0-2Z',gold));
gem('edition-cartridge-text-back','rise',paint('M-8-8H8Q11-8 11-5V4Q11 7 8 7H1L-5 11V7H-8Q-11 7-11 4V-5Q-11-8-8-8Z',mint)+pin(-5,0,1.5)+pin(0,0,1.5)+pin(5,0,1.5));
gem('edition-cartridge-one-more-game','spin',wire('M7 5A9 9 0 1 1 8-4',mint,3.6)+paint('M1-4 11 1 12-10Z',mint));
gem('edition-cartridge-next-in-queue','swing',paint('M-5-6 9-11V5Q6 12 2 7Q-1 3 6 1V-5L-2-2V7Q-6 14-10 9Q-12 5-5 3Z',gold));
gem('edition-cartridge-it-was-lag','pulse',wire('M-10-4Q0-13 10-4M-7 1Q0-6 7 1',blue,2.7)+disc(0,6,2.4,blue)+wire('M-9 10 9-10',rose,2));
gem('edition-cartridge-still-early','hop',wire('M-11 8-4 1 0 5 9-7',rose,3.3)+paint('M1-9 11-10 10 0Z',rose));
gem('edition-cartridge-last-excuse','spin',disc(-4,0,7,'none',blue,3.3)+disc(4,0,7,'none',gold,3.3));

// Pocket terminals and bound volumes.
gem('terminal-greenline','pulse',paint('M-10-8H10V9H-10Z',ink,mint)+wire('M-6-4-2 0-6 4M0 4H6',mint,2));
gem('terminal-amber-relay','sail',paint('M-8-11H8V10L4 7 0 10-4 7-8 10Z',gold)+wire('M-4-6H4M-4-2H4M-4 2H1'));
gem('terminal-field-service','pulse',wire('M-12 1H-7L-4-9 1 9 5-5 8 1H12',mint,2.9));
gem('terminal-glass-console','spin',paint('M-8-9H5L9-5V9H-9V-9Z',blue)+paint('M-4-8H3V-2H-4ZM-5 2H5V9H-5Z',silver));
gem('volume-marginalia','sail',paint('M-8 4Q-4-12 11-11L7-3 3-2 6 0Q-2 7-8 4Z',pearl)+wire('M-11 10 5-7',gold,1.9));
gem('volume-clasped-copy','swing',disc(-5,-5,5,'none',gold,3.4)+wire('M-1-1 10 10M8 8 11 5M4 4 7 1',gold,3.1));
gem('volume-night-binding','fall',paint('M-6-11H6V11L0 5-6 11Z',lilac)+wire('M-3-5H3M0-8V-2',pearl,2));
gem('volume-opal-frontispiece','spin',paint('M0-12 10-4 7 8 0 12-7 8-10-4Z',blue)+wire('M0-11-5 0 0 10 5 0ZM-9-4 5 0-6 6',pearl));

// Afterhours. The little object leaving a case anticipates that design's
// own performance, including the textbooks, saucepan and pager signals.
gem('frogboard-office-beige','hop',paint('M-10-7H10V7H3L-2 11V7H-10Z',pearl)+wire('M-6-3V3M-1-3V3M-6 0H-1M4 0V3',ink,2)+pin(4,-3));
gem('frogboard-smoke-circuit','pulse',wire('M2-11-7 2H0L-3 11 8-2H2Z',blue,2.8));
gem('frogboard-matcha-ceramic','hop',heart(mint));
gem('buffer-cat-silver-crochet','spin',disc(-1,-1,9,silver)+wire('M-8 2Q-6-4 2-9M-5 6Q0-2 6-6M-1 7Q8 3 7-2M3 6Q10 12 12 4'));
gem('buffer-cat-pumpkin-fleece','hop',paint('M0-6C-14-12-14 12 0 9C14 12 14-12 0-6Z',rust)+wire('M1-6Q-5 2 0 9M-1-6Q5 2 1 9')+paint('M-2-6-1-11 5-12 2-6Z',mint));
gem('buffer-cat-midnight-velvet','drift',disc(0,5,6,lilac)+disc(-9,-2,3,lilac)+disc(-3,-8,3,lilac)+disc(4,-8,3,lilac)+disc(10,-2,3,lilac));
gem('touch-grass-terrarium-rainy-lawn','fall',paint('M0-11Q-16 9 0 11Q16 9 0-11Z',blue)+wire('M-4 1Q-6 4-2 7',pearl,2));
gem('touch-grass-terrarium-moss-jar','swing',paint('M8-11Q-13-8-8 7Q10 10 8-11Z',mint)+wire('M-11 11 3-6M-4 3H3M-2-1V-5'));
gem('touch-grass-terrarium-concrete-survivor','hop',paint('M-1 3Q-12 3-11-6Q-3-7-1 3M0 0Q0-11 11-11Q10-1 0 0Z',mint)+wire('M1-2-2 8M-7 9H5',mint,2.6));
gem('load-bearing-hamster-exam-carry','swing',paint('M-10-7 7-10 10 6-7 10Z',rose)+paint('M-7 5 9 2 10 6-7 10Z',pearl)+wire('M-6-3 4-5'));
gem('load-bearing-hamster-server-carry','pulse',paint('M-10-8H10V-1H-10ZM-10 1H10V8H-10Z',blue)+pin(6,-4,1.8,ink)+pin(6,4,1.8,mint)+wire('M-6-4H1M-6 4H1'));
gem('load-bearing-hamster-night-shift','spin',paint('M-9-7Q0-15 11-6L-3 11Z',gold)+wire('M-7-5Q1-11 9-4',rust,3)+disc(-2,-2,2,rose)+disc(4,-4,1.8,rose)+disc(-2,4,1.5,rose));
gem('plot-armour-duck-kitchen-knight','hop',paint('M-10-4H5V5Q-2 10-10 5Z',silver)+wire('M5-2 12-7',silver,3)+wire('M-10-6H5M-4-9H0',pearl,2));
gem('plot-armour-duck-cardboard-champion','sail',paint('M-11-5 0-10 11-5V5L0 11-11 5Z',gold)+wire('M-11-5 0 0 11-5M0 0V11M-5-7 5-3V1'));
gem('plot-armour-duck-orbital-survivor','spin',disc(0,0,8,lilac)+wire('M-8 1Q-18 13 1 4Q18-5 7-5',gold,2.2)+pin(-3,-3,1.8,pearl));
gem('shared-umbrella-clear-dome','rise',paint('M-11 0Q0-20 11 0Q5-3 0 0Q-6-3-11 0Z',blue)+wire('M0 0V8Q-3 12-5 7',pearl,2));
gem('shared-umbrella-storm-canvas','fall',paint('M-10 0Q-13-6-6-7Q-1-15 5-7Q14-6 10 0Z',silver)+paint('M-1 0 6 0-4 12-2 5-6 5Z',gold));
gem('shared-umbrella-paper-parasol','sail',rays(5,'M0 0V-7',rose,7)+disc(0,0,3,gold));
gem('five-more-minutes-nightstand-knit','drift',paint('M-10 1Q-13-4-5-4Q1-14 7-4Q13-3 10 4Q7 6-6 6Q-9 6-10 1Z',lilac)+wire('M-4 0Q-2 3 0 0M3 0Q5 3 7 0'));
gem('five-more-minutes-travel-snooze','swing',paint('M-10-5H10V9H-10Z',rust)+wire('M-4-5V-9H4V-5M-6-5V9M6-5V9'));
gem('five-more-minutes-porcelain-sunday','rise',paint('M-9-3H5Q6 10-2 9Q-9 10-9-3Z',pearl)+wire('M5-2Q14-1 6 5M-3-6Q-6-8-3-11',gold,2.2));
gem('pocket-applause-walnut-encore','spin',star(gold)+wire('M-4-1 0-2 1-5',pearl));
gem('pocket-applause-tin-matinee','sail',paint('M-11-7H11V-3Q5 0 11 3V7H-11V3Q-5 0-11-3Z',rose)+wire('M-2-4V4M2-4V4'));
gem('pocket-applause-clear-mechanism','spin',rays(8,'M0-6V-11',blue,4.2)+disc(0,0,8,blue)+disc(0,0,3.5,ink));
gem('still-awake-pager-clear-circuit','pulse',paint('M-8-10H8V10H-8Z',mint)+wire('M-3-5V0H3V6M-8-5H-12M-8 5H-12M8-5H12M8 5H12',pearl,2)+pin(-3,-5,2)+pin(3,6,2));
gem('still-awake-pager-brushed-aluminium','sail',paint('M-11-7H11V8H-11Z',silver)+wire('M-10-6 0 2 10-6M-10 7-4 1M4 1 10 7'));
gem('still-awake-pager-ivory-rubber','pulse',disc(0,0,3.4,gold)+wire('M-6-5Q-11 0-6 5M6-5Q11 0 6 5M-9-8Q-16 0-9 8M9-8Q16 0 9 8',pearl,2));
