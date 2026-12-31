// Short fiction and plates created for this pair. Each paragraph is one turn.
export const books=[
 ['The Last Lighthouse','Mira Vale','#535842','#ffda81','The Last','Lighthouse',[
 'On the morning the sea went missing, Nell climbed the hundred and nine steps to switch off the lamp.',
 'The boats lay on their sides in the grass. An old road ran out from the foot of the tower, white as bone, straight to the horizon.',
 'Someone was coming up it with a suitcase. Every few yards he stopped, took a bearing and looked up at the unlit glass.',
 'Nell turned the lamp back on. In that beam, for the first time in thirty years, her father found his way home.']],
 ['A Forest of Hours','Ellis Moss','#efaa55','#421915','A Forest','of Hours',[
 'We kept our spare hours in the pines. The longer the summer, the deeper we went to hide them.',
 'When winter came, everyone wanted the same afternoon. The last picnic, with the blue blanket and the jar of pears.',
 'I put my ear to six hundred trunks before I heard the sound of a little brass lid rolling away.',
 'We got there early enough to catch it. That was the only thing about that day we changed.']],
 ['Small Planets','Leo Noon','#20347b','#f4dcab','Small','Planets',[
 'There were seven planets in the drawer when I took over the flat. Six were sleeping. One was trying to escape.',
 'The previous tenant had left a note about feeding them, but said nothing about the tides.',
 'At dawn the bath was full. A little silver ring was turning slowly in the water.',
 'I opened the window. By nightfall there was a tiny new light above the laundrette.']],
 ['Paper Fleet','June Park','#9ccdc2','#102e37','Paper','Fleet',[
 'Every afternoon the printer folded the unsold papers into boats and took them down to the canal.',
 'By the time they reached the first lock, the headlines had dissolved and only the photographs remained.',
 'At the second lock a boy lifted a picture of his lost dog from the water.',
 'The dog was waiting on the opposite bank. It crossed, a little nervously, on the sports pages.']],
 ['The Night Train','Ivo Bell','#a5331d','#ffe8af','The Night','Train',[
 'My ticket had no destination. Where a town should have been, someone had written a time in pencil.',
 'At eleven the other passengers began to put on clothes I remembered from my childhood.',
 'We stopped at a platform behind our old kitchen. I could see my brother through the window, setting an extra place.',
 'I stepped down. For once the clock over the stove was exactly right.']],
 ['Radio City','Ana Kim','#e9c5dc','#3b203e','Radio','City',[
 'The station on the roof played the sounds of the city one day ahead.',
 'On Tuesday I heard glass breaking, a bicycle bell and a woman laughing. I spent Wednesday watching the windows.',
 'At sunset a cyclist delivered a box of broken chandeliers to the theatre next door.',
 'My mother laughed when I told her. I knew that laugh. I was already on the air.']],
 ['Up in the Air','Theo Finch','#273f31','#f2df9c','Up in','the Air',[
 'A balloon came down in our garden with a letter addressed to the tallest person in the house.',
 'My sister was taller by half an inch. She read it twice and asked for a pencil.',
 'We watched the envelope climb, tied to the basket with a shoelace.',
 'The next morning a ladder hung from the clouds. There were two names on the bottom rung.']],
 ['A Winter Room','Ada Snow','#faf0d4','#2b4468','A Winter','Room',[
 'The cabin was warm when we arrived. A line of footprints ran from the hearth to the locked front door.',
 'There was soup on the table and a map of the valley with a small red cross at every house.',
 'At midnight the snow stopped. We packed a little wood, the map and what was left of the soup.',
 'The next cabin was cold. We had just enough time to light a fire before the footsteps came.']]
].map(([title,author,paper,ink,first,last,pages],id)=>({id,title,author,paper,ink,first,last,pages}))
export const pad=n=>String(n).padStart(2,'0')
