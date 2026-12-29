const styles=['Sweet','Teasing','Reserved','Mischievous']
const phases=[
 ['21:42','Closing time','Talk to REM at the counter','rem'],
 ['21:48','The photograph','Look at the photo by the window','photo'],
 ['22:14','Cup Hunt','Find your cup on the shelf','cups'],
 ['22:26','Secret Order','Make your drink at the machine','brew'],
 ['22:38','A little promise','Talk to REM about hints','rem'],
 ['23:06','Cup Hunt','Find REM’s cup on the shelf','cups'],
 ['23:18','Secret Order','Make REM’s drink at the machine','brew'],
 ['23:32','The last train','Join REM at the window','photo'],
 ['23:36','After hours','Open your journal','photo']
]
function lines(g,k){
 const say=(...a)=>a[g.p],you=g.name.trim()?', '+g.name.trim():''
 const cats=g.pets?spoken('scarf','~Miso is asleep on your scarf. REM gently tucks the loose end under his chin.'):''
 const song=g.played?spoken('ours','~Your first song has finished, but REM is still humming along.'):''
 const next=phases[g.s][2]
 const v=spoken
 const text={
 welcome:[v(say('hello','regular','lamp','keys'),v('hello')),v('date'),
 '>I still remember what we ordered. Both cups, too.',
 say(v('listen'),v('challenge'),v('usual'),v('again')),v('photo')],
 photo:['~The back of the photo reads “Two drinks, one missed train. 23:32.” A folded receipt slips out.',
 v('moon'),'>Let me try before you help. For the cups and the drinks.',v('wait'),v('shelf')],
 cup1:[v('found'),v('machine')],
 brew1:[v('mocha'),v('come')],
 ask:[v('care'),v('ask')],
 change:[v(g.fixed?'fixed':'follow'),'~The station bell rings. The last train is due at 23:32.',
 '>We’re cutting it close. Give me hints straight away from now on.',v('sooner')],
 cup2:[v('love'),v('guess')],
 brew2:[v('chai'),v(g.fixed?'remembered':'together',g.fixed?'I almost told you. Then I remembered our promise.':'I gave you a little help, just like you asked.'),v('window')],
 finale:[cats,song,v(say('closer','cheek','close','forks')),g.p===1?v('better'):g.p===3?v('near'):'',
 '~The glass trembles. Two gold crescents catch the light of the approaching train.',
 '>Last year you said you missed it because I took so long with the drinks.',
 v('foam'),'>I felt terrible. You had to walk all the way home.',
 v(say('umbrella','hand','sleeve','planned'),v('umbrella')),
 v('secret'),v(g.p===1||g.p===3?'train':'confess'),v('stay'),'~The shutter clicks. Two cups, one more year. This time you both let it go.'],
 cat:g.pets===1?[say('~REM kneels beside you.','~REM narrows her eyes at her competition.','~Miso presses his nose into your palm.','~REM salutes the café’s smallest manager.'),v('miso')]:g.pets===2?[v('loaf')]:['~Miso stretches one paw toward you, then rolls over.',v('mine',v('loaf'))],
 record:[g.music?say('~The needle drops. A soft piano waltz fills the café.','~She offers a hand and glances pointedly at your shoes.','~Her fingers find yours beneath the counter.','~She steals a little spin before the first note.'):'~The last note melts into the rain.',v(g.music?'song':'rain')],
 cake:[say('~A strawberry wobbles under the glass dome.','~Your hand inches closer. REM taps the glass.','~You notice the tiny heart she’s piped into the cream.','~She slides a second fork into your pocket.'),v('cake')],
 bell:['~Ding!  '+say('She sets down a cup and smiles.','One raised eyebrow. You’re in trouble.','She looks up, a little pink around the ears.','She rings it back. Twice.'),v('bell')],
 talk:[cats||song||v(say('crease','lucky','here','help'),v('rightHere')),'~'+next+'.'],
 blocked:['~'+next+' first.']
 }
 return text[k].filter(Boolean)
}
