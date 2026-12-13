// A variant's slug is a permanent identity; edit display strings independently.
// Weights are basis points within the family, never weights across families.
const settings=[
 ['Desk lamp','Key legends','#815d47','#302331','#bc9162','#fff9ea'],
 ['After midnight','Circuit traces','#4c6484','#172137','#86a9bf','#eff8ff'],
 ['Window seat','Ripples','#42746c','#172f36','#8fbda6','#edfff7']
];
const family=(id,name,theme,occasion,rows)=>({
 id,name,theme,occasion,tiers:['Common','Uncommon','Rare'],weights:[5000,3500,1500],
 entries:rows.map(([slug,title,material,description,alt],i)=>({
   id:'gift-'+id+'-'+slug,name:title,material,description,alt,setting:settings[i]
 }))
});
export const editionFourFamilies=[
 family('frogboard','Frogboard','Afterhours Desk','Hello',[
  ['office-beige','Office Beige','Worn ABS and soft rubber','Two tall keys spring back as Pepe types hi.','Pepe in a blue sweater leans over a beige keyboard with a red heart key.'],
  ['smoke-circuit','Smoke Circuit','Smoked acrylic and copper','Light follows the traces beneath the low switches.','Pepe in a blue sweater taps the low keys of a smoked acrylic keyboard.'],
  ['matcha-ceramic','Matcha Ceramic','Glazed ceramic and rubber','A soft finger slips on the polished heart key.','Pepe rests his blue sleeves and green hands on a glazed ceramic keyboard.']
 ]),
 family('buffer-cat','Buffer Cat','Afterhours Desk','Checking in',[
  ['silver-crochet','Silver Crochet','Silver yarn and felt','The headphones settle before the little pom-pom does.','A crocheted cat with a spinning patch and padded headphones.'],
  ['pumpkin-fleece','Pumpkin Fleece','Pumpkin fleece and velvet','Two floppy ears trail a particularly soft landing.','An orange fleece cat with floppy ears and oversized paws.'],
  ['midnight-velvet','Midnight Velvet','Midnight velvet and satin','A slow wave ends with a sleepy head tuck.','Dark velvet cat with one upright ear and a stitched loading patch.']
 ]),
 family('touch-grass-terrarium','Touch Grass Terrarium','Quiet Company','Take a break',[
  ['rainy-lawn','Rainy Lawn','Glass, soil and enamel','Rain rolls down the sloping roof as the grass reaches up for a high five.','Glass greenhouse with grass, raindrops and a cursor ornament.'],
  ['moss-jar','Moss Jar','Round glass, moss and cork','The lid turns as the moss unfolds beneath the cursor.','A round moss jar with a loose lid and enamel cursor.'],
  ['concrete-survivor','Concrete Survivor','Concrete and enamel','A single blade nudges a pebble out of a crack in the pavement.','Grass growing through a cracked paving slab beside a cursor.']
 ]),
 family('load-bearing-hamster','Load-Bearing Hamster','Small Victories','Thanks for helping',[
  ['exam-carry','Exam Carry','Felt, bookcloth and paper','A quick catch closes the top textbook before the salute.','A tiny vested hamster beside three heavy textbooks.'],
  ['server-carry','Server Carry','Felt, steel and braided cable','A cable sways after three servers touch down.','A hamster in a work vest with three miniature servers.'],
  ['night-shift','Night Shift','Felt and corrugated board','A flick of the tail shuts the top pizza box.','A determined hamster and three pizza boxes.']
 ]),
 family('plot-armour-duck','Plot Armour Duck','Small Victories','Good luck',[
  ['kitchen-knight','Kitchen Knight','Rubber and brushed steel','The saucepan handle wobbles as paper bounces away.','Rubber duck in a saucepan helmet holding a small shield.'],
  ['cardboard-champion','Cardboard Champion','Rubber, tape and cardboard','A taped corner peels up as the helmet flaps bend.','A duck wearing folded cardboard armour with a taped corner.'],
  ['orbital-survivor','Orbital Survivor','Rubber and clear acrylic','A protective ring turns, locks and holds through a calm blink.','A duck beneath a transparent helmet with an orbital ring.']
 ]),
 family('shared-umbrella','Shared Umbrella','Quiet Company','Here for you',[
  ['clear-dome','Clear Dome','Enamel and clear vinyl','Droplets slide down a clear canopy as two birds shuffle closer.','Two enamel pigeons beneath a transparent umbrella.'],
  ['storm-canvas','Storm Canvas','Enamel, canvas and steel','The heavy canopy opens in two steps, just in time.','Two pigeons sharing a sturdy canvas umbrella over a puddle.'],
  ['paper-parasol','Paper Parasol','Enamel, bamboo and paper','Fine ribs fan out and settle between the birds.','Two enamel birds sheltered by a folded-paper parasol.']
 ]),
 family('five-more-minutes','Five More Minutes','Afterhours Desk','Goodnight',[
  ['nightstand-knit','Nightstand Knit','Wool and enamel','A heavy knit blanket rolls over the bells after snooze.','A sleepy twin-bell clock tucked beneath a knitted blanket.'],
  ['travel-snooze','Travel Snooze','Brushed steel and quilted cotton','A quilted pillow compresses around the leaning clock.','A steel alarm clock on a quilted travel pillow.'],
  ['porcelain-sunday','Porcelain Sunday','Porcelain and down','The duvet puffs around the bells as the dial falls asleep.','A porcelain alarm clock nestled in a puffy duvet.']
 ]),
 family('pocket-applause','Pocket Applause','Small Victories','Congratulations',[
  ['walnut-encore','Walnut Encore','Walnut, velvet and enamel','The velvet parts for three claps and a falling star.','A walnut theatre with velvet curtains and two enamel hands.'],
  ['tin-matinee','Tin Matinee','Stamped tin and paint','Painted panels slide apart with a springy stop.','A tin theatre with sliding panels and stamped hands.'],
  ['clear-mechanism','Clear Mechanism','Acrylic, brass and enamel','Visible gears drive two hands through a tiny ovation.','A clear theatre showing its gears behind the clapping hands.']
 ]),
 family('still-awake-pager','Still Awake? Pager','Afterhours Desk','Checking in',[
  ['clear-circuit','Clear Circuit','Clear resin and copper','Two buzzes light the traces around the dot-matrix screen.','Transparent pager showing a decorative 03:33 display.'],
  ['brushed-aluminium','Brushed Aluminium','Aluminium and smoked glass','A sliding display shutter reveals a late-night hello.','Metal pager with a sliding shutter over a recessed display.'],
  ['ivory-rubber','Ivory Rubber','Ivory rubber and steel','The bumper and belt clip spring back after a double buzz.','Ivory pager with a thick bumper and flexible clip.']
 ])
];
