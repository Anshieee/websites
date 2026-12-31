// Bias / all geometry in stage units. No run-time model or external resources.
const looks=[
 ['Plissé','Organza','Sunray pleats open from the waist.','Vermilion'],
 ['Cocoon','Wool','A stand collar curves into a rounded back.','Ink'],
 ['Drift','Chiffon','Bias-cut panels spiral from the shoulder.','Sky'],
 ['Veil','Mohair','Open knit falls past the wrist.','Sand'],
 ['Crush','Taffeta','Gathered folds hold a sculpted shoulder.','Citron'],
 ['Sweep','Tulle','Circular tiers flare from a fitted bodice.','Oxblood']
]
const num=n=>String(n+1).padStart(2,'0')
const sources=looks.map((_,i)=>new URL('./look-'+i+'.webp',import.meta.url).href)
const mark='<svg viewBox="0 0 62 50" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M1 34C20 54 51 3 37 3C27 4 18 51 8 46C-4 40 14 11 39 5C70 -3 55 25 29 25C12 25 38 15 51 26C70 44 15 55 16 40C17 32 42 28 60 46"/></svg>'
// Five-row counters follow one common grid rather than scaled type.
function stencil(){
 const glyphs=[
  ['1111110','1100011','1111110','1100011','1111110'],
  ['111','111','111','111','111'],
  ['0111110','1100011','1111111','1100011','1100011'],
  ['0111111','1100000','1111111','0000011','1111110']]
 let x=0,path=''
 for(const rows of glyphs){
  rows.forEach((row,y)=>{for(const m of row.matchAll(/1+/g))path+='M'+(x+m.index)+' '+y+'h'+m[0].length+'v1H'+(x+m.index)+'z'})
  x+=rows[0].length+.48
 }
 return '<svg aria-hidden="true" viewBox="0 0 '+(x-.48)+' 5" preserveAspectRatio="none"><path d="'+path+'"/></svg>'
}
const alphabet=stencil()
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
const lerp=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>b.map((n,i)=>lerp(a[i],n,t))
const px=n=>n+'px'
const place=(el,x,y,w,h)=>Object.assign(el.style,{left:px(x),top:px(y),width:w?px(w):'',height:h?px(h):''})
const angle=(el,a)=>el.style.transform='translate(-50%,-50%) rotate('+a+'deg)'
const motionTime=560

// Pattern / traces live in the original plate coordinates. Only the exposed
// cloth is inked. The figure is a separate, lighter drawing beneath it.
// The last path in each study follows a fold, not an inferred sewing line.
const sourceW=442,sourceH=578
const studies=[
 { // Plissé — a fan in profile. The bare arm interrupts both banks of pleats.
  caption:'Two fans of pleats meet at the arm.',
  figure:'M229 112C223 64 260 25 302 30Q333 33 344 58L361 60Q371 65 364 72Q373 72 374 81Q380 86 375 91Q386 106 371 113L345 125Q339 131 338 146Q324 179 323 198L252 192Z M231 325L258 275L279 309L270 358L320 484L360 582H288L227 386Z',
  face:'M229 103Q229 45 301 29Q268 55 297 84C274 57 266 94 298 95Q291 111 310 155M234 101Q257 50 285 46M231 97Q238 61 280 41M284 83Q279 71 301 90L289 87Q283 96 303 91M306 58Q323 37 338 50M316 55Q325 60 340 58L331 54L328 58M358 62Q348 70 361 71Q365 68 356 69M357 81L368 78L375 82M362 88L373 90M294 105Q310 131 344 126M340 127Q315 143 301 117M244 307Q231 354 242 385M246 359C241 400 286 480 299 519M291 485Q306 526 310 554M254 319Q268 293 260 283M234 82Q247 39 299 30M242 69Q259 46 276 42M240 96Q251 54 290 47',
  cloth:'M-4 104L6 90Q2 75 17 63Q32 45 80 65L95 58L94 37L117 8L133 -2H190Q202 12 215 91L228 91L234 122L244 124L277 144Q321 178 337 225L348 225L374 201L404 177Q429 161 446 171V417L390 448Q417 487 415 530L410 546L416 582H358C353 553 325 521 307 476C294 441 280 399 269 367Q265 342 275 314L258 274L233 324C231 353 225 372 237 405C255 455 277 484 288 529L296 581H-3V562L34 536L-3 531Z',
  folds:'M0 103Q27 69 87 64L126 158M95 58L133 152M93 39Q122 60 147 53Q157 23 190 4M190 3Q113 44 124 155M147 57Q152 109 226 140M215 91L224 121Q247 127 270 156M4 403Q-2 349 29 337L24 303L40 237L75 191L93 194Q105 156 155 150C190 144 226 123 264 163Q305 186 337 225Q382 273 392 328L375 344Q376 381 361 397Q374 406 390 448M266 165C307 214 247 283 233 324Q229 365 232 387M272 245Q304 254 357 297L373 335M258 274Q300 289 354 296Q372 357 359 408M349 225L395 293L442 232M16 533Q28 498 92 516L159 512L188 530Q181 472 212 398L237 371M0 401Q68 338 229 326M0 445Q101 364 228 333M197 578Q215 505 259 454M280 397Q331 349 360 410L300 460M352 577Q372 466 358 406Q409 479 413 571',
  detail:'M6 90L75 186M20 65L94 176M45 57L102 165M78 66L115 160M95 39L145 56L125 15M150 0L158 35M174 0L170 23M130 151Q183 119 245 145M148 57L220 124L177 44L211 106L194 23M0 232L44 236M1 283L31 268M0 324L27 316M41 236L223 321L79 190M121 160L214 302L161 151M187 141Q193 248 231 318L207 140M239 142L231 311L259 156M274 177L236 303M40 247L207 316M29 282L216 321M31 314L169 322M34 343L218 326M7 374L83 349M3 424L181 345M58 403L217 337L124 397M25 532Q106 399 217 345Q89 459 69 507M110 517Q129 428 219 351Q162 423 158 512M186 523Q169 436 213 380M15 574L87 520M169 579L179 528M191 565L245 458M236 580L277 481M276 578L282 514M301 450L355 415L326 433M327 514L363 432L349 558M372 439L410 539M314 482L343 453M385 419L445 393M373 373L432 420M375 350L444 385M371 338L445 351M379 326L442 320M367 301L443 281M355 294Q388 245 415 173M372 270L392 185M398 276L440 222M282 209L335 253M279 223L345 278M267 262L348 292M312 324L354 371L333 321M280 392Q313 345 348 369',
  texture:'M226 311L234 140M220 314L167 148M213 314L127 158M205 315L80 194M193 314L66 214M199 328L33 333M195 330L34 343M212 337Q33 406 13 523M204 345Q86 411 41 532M219 344Q144 419 124 505M214 358Q169 414 166 518M186 476Q192 425 210 397M262 266L345 293M279 237L351 290M398 287L426 170M391 292L442 187M360 306L445 269M394 306L443 284M360 405L384 492M367 426L385 551M340 469L313 483M267 181L238 300M132 68L101 47M104 162L55 61M72 182L3 99M52 202L0 153',
  guides:['M49 220Q166 129 250 155','M206 361Q112 427 82 493','M341 241Q349 271 365 292']
 },
 { // Cocoon — the high collar sits behind an overlapping shoulder.
  caption:'The collar rises behind the shoulder.',
  figure:'M107 147C91 102 113 24 169 -2H280Q312 12 318 40L317 50L326 76L348 98Q353 107 343 112L349 122L350 133Q354 136 348 145Q354 166 345 173L188 199Z',
  face:'M107 146C98 101 109 40 158 5M123 140Q96 85 151 14M119 101Q135 17 176 1M156 105Q149 53 192 -2M171 66L203 -3M201 62Q218 25 215 -1M211 85Q236 39 225 0M251 98Q267 44 240 1M275 101Q272 34 254 0M267 0Q293 30 306 118M283 6L322 116L264 126Q274 160 236 137Q229 130 236 127M292 39Q316 29 319 52M312 69L328 74L320 74M340 99Q333 106 344 113L347 105M342 132L351 133M293 65L319 118M264 126L225 130M232 134L260 144Q262 133 252 134',
  cloth:'M-3 367Q57 302 97 289L96 210L91 166Q90 139 136 137C181 132 203 159 288 164C361 168 394 184 446 230L444 241L388 314Q416 341 445 387V582H-3Z',
  folds:'M-2 475Q17 381 97 289C163 200 295 215 388 314M-1 384L50 315M7 578Q43 518 124 469C195 422 318 407 442 436M125 469C141 368 183 299 178 247M206 578C299 507 387 470 444 492M92 167Q100 124 189 144M297 165Q383 175 439 225',
  detail:'M97 279Q102 222 96 167Q104 131 167 140M99 286Q135 206 160 167M108 279Q139 216 150 199M-1 409Q29 354 81 298M13 444Q59 326 129 261C190 205 314 234 382 317M129 461C179 352 177 320 177 289M132 455Q166 399 175 339M205 437Q242 404 259 294M224 431Q248 400 258 334M239 425Q268 391 276 362M305 418C359 409 419 425 448 444M15 578Q98 475 176 449M43 552Q115 495 170 465M255 542Q333 480 417 484M303 528Q369 493 404 494M313 574Q365 532 448 516',
  texture:'M112 258C135 175 260 247 318 177M137 400Q165 319 168 265M149 378Q175 309 176 271M160 400Q181 344 182 310M190 438C257 401 222 316 298 268M211 422C249 389 239 340 270 304M261 370Q280 299 318 280M98 485Q194 437 215 411M193 457Q267 418 351 425M173 529Q248 455 384 482M99 98Q114 62 149 21M142 138Q158 67 184 7M152 131Q162 67 192 8M179 86Q192 34 210 2M196 122Q203 59 223 4M220 111Q235 66 227 23M259 60Q254 38 243 13M268 108Q276 49 249 3M277 86Q278 28 249 -1M287 100Q281 37 263 5',
  guides:['M105 268L99 170Q99 130 183 151','M111 286C182 202 302 238 378 320','M167 447Q259 410 346 425']
 },
 { // Drift — three overlapping edges of translucent chiffon.
  caption:'Sheer folds cross below the raised arm.',
  figure:'M204 162Q212 155 221 141L234 120Q233 104 244 96Q232 74 240 52Q229 25 261 11Q299 0 306 30L319 51L322 88L316 112L313 152L240 226Z',
  face:'M206 161Q221 145 231 122Q253 90 271 96Q291 99 289 124M242 91C234 58 257 28 278 27Q303 22 319 70L322 83Q320 105 295 118M257 92Q243 86 248 81Q255 76 257 87M256 47Q270 35 279 44M263 53L277 49L271 48M288 39Q298 34 306 39M292 44L306 47M281 50L281 58L291 55M284 67Q292 58 304 64L294 66M281 5C237 12 272 38 232 52S298 79 223 105Q245 106 241 116M232 77C213 40 271 54 242 26Q249 14 252 1M297 20Q326 5 335 4M295 28C329 28 314 76 368 33Q330 76 314 44Q323 92 378 77M309 48Q337 70 365 29M327 84Q319 57 359 79',
  cloth:'M-3 284L23 281Q51 237 85 235Q95 214 126 194C149 165 178 149 205 163L229 184Q258 160 279 143L289 118Q309 129 313 150L338 183L344 203L367 241L364 261L345 294Q354 313 351 325Q373 316 354 356C384 369 397 358 429 410L446 417V582H-3Z',
  folds:'M85 236Q114 227 130 217C187 194 266 259 308 310M199 161Q247 184 277 249L309 301M229 184L263 222M233 181Q290 147 292 124M277 251Q304 206 338 183Q326 215 279 255M288 262C312 243 336 262 343 211L344 201M287 264Q335 277 351 313M-2 344Q63 292 181 310Q230 327 268 310Q308 302 352 325M21 281Q110 266 174 271Q270 278 295 309M117 270Q147 270 154 242Q176 222 189 271M151 216Q185 222 201 273M0 490C74 435 109 405 138 405C196 342 248 323 358 328Q394 340 265 389L259 411M354 356Q385 401 327 463M-2 477C102 399 187 366 304 433Q355 449 393 580M146 580Q201 513 231 457Q304 484 371 578M351 492Q424 424 399 382M400 436Q432 474 445 559',
  detail:'M24 278Q67 225 111 239M90 233L141 194Q179 143 212 175M140 203Q187 184 240 228M156 212Q245 224 292 300M204 164Q228 212 262 227M150 219L127 269M151 237Q181 222 196 272M17 295Q90 258 151 279M-3 365Q42 306 118 313M189 279Q218 281 245 305M203 275Q248 277 267 299M258 211Q266 178 311 151M265 220Q278 176 317 157M274 233Q306 181 325 171M288 227L311 185M288 247Q335 213 341 189M294 256L339 218M341 224L346 257L361 236M302 266Q346 255 348 289M299 281Q327 281 342 305M249 317Q304 296 342 323M146 399Q247 316 331 338M173 382Q234 340 279 340M244 402Q267 366 324 346L290 373M265 413L318 371L296 422L351 358L313 433M363 376L350 427L370 391L381 421M392 384Q425 420 435 437M403 411L446 460M358 511L389 472L401 565M8 536C114 397 293 434 361 534M22 554Q122 487 148 518L113 573M65 570L160 510M191 523L242 489M175 563Q291 535 338 573M64 449Q209 352 318 464',
  guides:['M92 232Q176 151 272 272','M30 322C120 271 239 327 299 310','M128 413Q273 301 347 336']
 },
 { // Veil — soft knit, with an open sleeve passing in front of the torso.
  caption:'The loose cuff crosses the tall shoulder.',
  figure:'M134 213Q114 174 145 91L142 36Q149 4 179 -3H271Q334 43 340 108Q343 137 319 176L294 263L242 210L157 251Z',
  face:'M165 140Q144 113 183 55Q203 14 235 21Q258 17 283 64L303 121L301 144Q275 157 247 149M302 134Q304 178 292 226M283 47Q236 60 219 57M194 70Q200 54 220 63M196 76L214 73M243 59Q258 50 271 59M242 69L265 62L273 65M231 73L224 89L240 86M226 106Q245 96 265 105L245 104L237 109M239 116L254 114M304 106Q320 93 319 118L307 121M146 183Q135 116 178 62Q87 130 106 103Q196 21 155 84T82 100M178 2Q112 33 139 62C117 19 159 33 178 2M156 56C121 93 102 12 66 84M51 96C101 112 144 70 178 41M145 93C102 140 143 188 89 174M124 218C146 172 113 144 161 106M267 4C322 13 254 69 345 106Q306 132 344 160M285 28Q336 60 333 101Q366 139 323 191M289 70Q319 135 346 104M315 130Q343 192 294 235M282 48Q263 70 227 16M136 265L159 267M131 279L154 281M128 292L151 296',
  cloth:'M53 582Q44 532 60 451L87 352Q96 273 132 228L141 189Q150 142 192 138Q234 134 243 202Q246 243 279 266L292 281Q329 192 368 211Q413 228 372 359L376 396Q408 424 400 466L360 469L345 502Q391 500 392 582H53M165 253C140 248 132 248 138 263Q124 265 132 279Q122 280 129 291Q122 302 144 302L153 300Z',
  folds:'M164 252C224 261 278 315 316 382Q345 439 351 502Q321 536 265 487L225 425Q165 410 124 362Q145 319 164 252Z M138 247Q135 196 151 170M188 138Q229 137 244 224Q253 270 276 320M295 350Q311 226 351 209M316 375Q366 395 399 461L365 447L332 438M367 397Q388 400 402 443M134 378Q106 476 123 517L155 580M212 579Q163 547 133 493Q174 542 245 489M202 561Q242 565 289 506M273 580Q373 552 347 508',
  detail:'M167 255Q150 316 129 361M142 209Q169 100 228 161M145 222Q191 149 226 279M152 192Q183 127 241 289M158 174Q219 126 251 300M248 217Q247 272 263 307M288 333L299 273M302 339Q334 189 372 230M311 367Q368 236 351 216M331 378Q383 297 372 222M359 385L378 347M329 391Q377 399 395 449M345 467L384 458M223 423Q292 453 348 501M164 262Q225 276 277 348M151 287Q256 312 319 413M145 315Q247 350 336 470M129 350Q215 401 294 457M100 344Q34 546 97 579M111 355Q49 485 121 580M121 374Q80 521 144 579M154 396Q138 502 180 525M186 411L193 519M214 425L236 492M148 498Q191 515 249 481M161 526Q214 540 251 496M179 544Q226 556 276 502M224 576Q282 551 309 512M319 573Q364 541 348 502',
  texture:'M129 351Q257 382 341 493M136 339Q243 372 322 468M141 330Q240 357 315 448M154 282Q240 306 296 367M157 270Q227 278 266 318M160 266Q213 267 248 301M147 231Q176 188 207 241M140 218Q151 161 214 194M147 193Q185 108 235 239M323 352Q339 260 371 231M318 360Q369 254 369 243M335 378Q386 290 380 231M165 435L177 504M177 415L186 514M212 443L224 495M189 538Q210 547 256 505M232 565Q266 549 291 512',
  guides:['M159 172C201 94 253 235 249 279','M151 306C241 322 307 412 334 469','M150 508Q200 553 260 500']
 },
 { // Crush — the dark glove crosses the forehead and occludes the taffeta.
  caption:'Sharp folds rise past the gloved wrist.',
  figure:'M66 222L135 72L183 29Q262 9 284 125L264 262L74 330Z',
  face:'M184 56Q241 38 272 114M252 43Q284 59 287 122M251 63L277 118M112 209Q121 157 136 136L160 97M178 89Q190 78 212 81L247 102Q228 95 201 96L222 100M197 78Q232 65 243 92M151 107Q163 89 175 85Q182 84 192 110L180 106L168 115M175 97Q182 95 185 107Q179 108 175 97M147 116Q181 114 194 141L163 131L139 139M137 141Q154 147 174 143M121 175Q151 161 202 194M132 178Q155 179 171 187',
  cloth:'M-4 304L16 294Q22 253 26 221L40 188L54 143Q52 114 77 90L130 32L143 12L174 2L176 8L156 26L183 14L225 2Q231 8 218 13L190 21L170 37L204 31L250 30Q255 38 232 40L204 41L182 49Q209 52 235 64Q240 72 227 72L182 68L167 86L153 109L136 136Q119 179 106 191L101 279L112 263L156 242L205 233L215 204L240 160L264 137L303 109L338 110L378 116L430 109L446 112V582H-4Z',
  folds:'M16 294L3 417Q47 451 119 476L106 431L101 386L104 337L96 321L102 296L101 279M22 248Q38 236 93 220L109 188M29 209Q59 166 118 172L111 147M39 186Q81 119 122 140L107 168M52 150Q60 118 123 135Q81 88 53 122M61 106Q113 89 127 120Q136 74 173 56M119 49L156 26M130 34Q166 33 182 68M121 475L151 496L202 460L245 459L273 501L315 582M109 580L151 496M32 580L65 459L98 471L102 550M103 405L138 338L166 323L205 302L226 293Q325 296 383 370L425 424L440 517M106 430L164 372L217 389L327 374L269 344L166 323M165 372L184 414L271 432L207 390M274 432L346 476L390 471L362 426L326 375M166 323L157 288L111 263M206 232L199 304L225 219L283 152L302 110L350 179L305 168L244 244L205 289M270 298L329 267L359 266L403 224L413 144L446 163M349 310L408 289L376 265L341 265M385 370L420 328L444 331',
  detail:'M74 94Q106 61 130 108M84 80Q119 46 147 79M52 186Q75 144 107 148M30 219Q64 185 101 187M24 240L66 225L88 207M13 302L32 285L97 297M11 337Q76 283 101 313M20 398Q66 335 98 341L50 380L106 351L64 402M7 439L38 469L31 559M65 460L80 495L60 579M116 566L170 532L190 539L244 520L200 481L148 506M151 496L202 460L177 489L250 463M112 572L167 548L246 548L282 580M132 473L121 428L182 416L207 432L157 452M105 402L150 362L209 350L175 370M211 388L244 372L291 373M248 426L234 394L268 408L300 437L281 393L337 452L352 487L410 530L440 523L422 438L376 372M361 425L394 441L387 419L413 470L406 510M355 472L383 460L402 492M265 346L231 327L288 332L323 369M324 366L347 379L376 414M105 355L159 301L139 353L112 397M112 263L135 280L189 259L170 298L117 291M202 242L174 286L190 278M213 218L267 166L232 222L206 268M240 160L281 150L304 126L344 164M268 138L298 140L290 119M290 281L325 290L358 276L400 289L374 301M357 266L386 222L390 255L404 272M411 145L405 172L439 164L397 213L439 201M403 347L432 368L441 414',
  guides:['M72 99Q123 103 173 52','M177 316L273 333L362 414L416 515','M212 286L255 214L304 156']
 },
 { // Sweep — distant figure. Open spaces between the floating layers are floor.
  caption:'Tulle sweeps left from the fitted waist.',
  figure:'M239 188L207 179L175 167Q155 165 144 177L155 174L147 183L162 175L174 172L199 183L232 197L243 205L261 207L295 208L285 194L285 175Q298 173 290 164L278 155Q264 144 252 159Q251 164 244 165Q237 172 248 179L255 177Q259 187 267 185L269 192Z M275 460L270 485Q266 495 283 496L280 489L287 458Z',
  face:'M245 175Q241 163 254 167Q257 150 269 151L266 163L274 162Q261 165 270 181L269 185M271 165Q263 162 268 172M277 159L284 161M281 174L289 172M152 181L158 174M205 181L230 188',
  cloth:'M231 186L269 191L299 202L302 209Q309 215 308 230Q306 241 309 248Q336 259 345 277Q361 279 368 286Q372 278 389 285Q402 300 393 313C392 340 378 348 372 373Q367 389 354 395L331 411Q326 430 308 440Q318 454 320 462Q307 469 297 466L284 469Q269 492 257 482Q247 495 230 483Q220 475 212 485Q202 491 179 482L169 463Q154 466 139 457Q95 457 82 424Q68 418 48 421L40 414Q27 414 17 380Q14 346 40 329Q38 296 56 275L98 265Q110 239 135 238Q148 238 176 251Q187 246 205 264Q215 256 231 258Q252 251 274 247Q271 227 258 213L241 208Z',
  folds:'M238 187L244 204L261 213M285 198L303 211M272 248Q294 228 308 245M40 329C94 271 198 297 274 247Q245 326 111 389L47 420C45 384 84 318 140 293M47 420Q111 435 167 383Q218 389 308 440M81 423Q111 421 150 427Q171 433 183 457L178 482M175 482Q201 471 216 397Q210 448 244 488M177 355Q266 386 363 359Q345 299 309 248Q337 283 392 299Q400 320 360 366Q364 374 330 413M56 275L87 285Q114 250 151 261Q179 246 208 266L219 269M20 350L63 328L39 371L49 412M97 265L92 300M228 288L263 260M165 365Q245 346 284 259M309 440Q306 408 341 366',
  detail:'M242 202L264 209L270 224M263 217L295 233L274 241M25 343C24 370 27 367 41 378Q56 348 71 337M44 309Q69 281 91 290M126 242L108 272L164 249L182 256M122 281Q180 291 212 271L236 280M70 390Q136 301 239 303M84 363L135 322L190 317M106 381L203 336L259 286M48 417L99 389L155 381M105 428Q141 456 155 424Q161 411 178 395Q161 400 142 420M155 445Q188 472 212 403Q208 441 192 478M231 480L242 456L262 454L286 415M244 488L270 471L284 431L302 465M202 374L281 378L339 361L283 388M224 365L284 285L273 322L258 342M274 278L290 250L308 240M304 251L288 341L306 316L313 265L327 348M323 266L382 312L352 337M356 378L382 335L365 378L340 391',
  texture:'M41 329Q82 285 116 296Q142 253 201 283M19 370C37 319 72 365 110 323M69 414Q102 388 159 373M84 343Q136 287 203 300M302 246C231 293 272 364 163 375M313 275Q353 373 315 421M288 263Q266 369 196 366M317 281Q332 305 340 358M285 405L259 475M42 413Q18 367 30 342M188 480Q204 478 220 449M154 450Q194 427 203 392',
  guides:['M249 204Q268 212 278 245','M265 268C188 337 96 339 56 409','M314 259Q344 318 355 358L314 435']
 }
]

// Soft engraved detail. A small local contrast pass picks up ridges and
// knit stitches without tracing the studio backdrop. Cache once per portrait.
function relief(img){
 const tile=document.createElement('canvas')
 tile.width=sourceW;tile.height=sourceH
 const g=tile.getContext('2d')
 g.drawImage(img,0,0)
 const data=g.getImageData(0,0,sourceW,sourceH)
 const pixels=data.data,L=new Float32Array(sourceW*sourceH)
 for(let j=0;j<L.length;j++){
  const k=j*4
  L[j]=Math.sqrt((pixels[k]*.33+pixels[k+1]*.55+pixels[k+2]*.12)/255)
 }
 function surround(i,r){
  const y=sourceW*r
  return (L[i-r]+L[i+r]+L[i-y]+L[i+y]+L[i-r-y]+L[i+r-y]+L[i-r+y]+L[i+r+y])/8
 }
 for(let y=0;y<sourceH;y++){
  for(let x=0;x<sourceW;x++){
   const i=y*sourceW+x
   const small=x>1&&x<sourceW-2&&y>1&&y<sourceH-2?surround(i,2):L[i]
   const large=x>6&&x<sourceW-7&&y>6&&y<sourceH-7?surround(i,7):L[i]
   const tone=1-L[i]
   const hatch=((3*x+2*y)%16)<3?1:0
   pixels[i*4+3]=255*clamp(.22*tone+.33*hatch*tone+2.45*Math.max(0,small-L[i])+1.55*Math.max(0,large-small),0,.91)
  }
 }
 g.putImageData(data,0,0)
 return tile
}

function draft(c,i,chalk,tone){
 const s=studies[i],body=new Path2D(s.figure),fabric=new Path2D(s.cloth)
 const paper=chalk?'#344352':'#f8f4e8',ink=chalk?'#fff6e4':'#203650',accent=chalk?'#ffaf75':'#bc4029'
 c.fillStyle=paper
 c.fillRect(0,0,sourceW,sourceH)
 c.lineJoin=c.lineCap='round'
 function pen(path,width,alpha=1,colour=ink,dash=[]){
  c.strokeStyle=colour;c.lineWidth=width;c.globalAlpha=alpha
  c.setLineDash(dash)
  c.stroke(typeof path==='string'?new Path2D(path):path)
 }
 const grid=new Path2D()
 for(let x=21;x<sourceW;x+=25){grid.moveTo(x,0);grid.lineTo(x,sourceH)}
 for(let y=14;y<sourceH;y+=25){grid.moveTo(0,y);grid.lineTo(sourceW,y)}
 pen(grid,.6,.13)
 // Secondary detail is printed through the combined silhouettes only.
 const mask=new Path2D(body)
 mask.addPath(fabric)
 c.save()
 c.clip(mask)
 c.fillStyle=ink;c.globalAlpha=1;c.fillRect(0,0,sourceW,sourceH)
 c.globalCompositeOperation='destination-in'
 c.drawImage(tone,0,0)
 c.globalCompositeOperation='destination-over'
 c.fillStyle=paper;c.fillRect(0,0,sourceW,sourceH)
 c.restore()
 c.save()
 // Clip the figure away where the textile passes in front of it.
 const visible=new Path2D(fabric)
 visible.rect(-5,-5,sourceW+10,sourceH+10)
 c.clip(visible,'evenodd')
 pen(body,1.55,.88)
 pen(s.face,1.25,.83)
 c.restore()
 pen(fabric,2.25)
 pen(s.folds,1.85,.95)
 pen(s.detail,1.05,.78)
 if(s.texture)pen(s.texture,.82,.62)
 // Broken lines and end ticks distinguish red drape notes from dark edges.
 for(const d of s.guides){
  pen(d,1.65,1,accent,[6,4])
  const [x,y,...rest]=d.match(/-?\d+/g).map(Number)
  const u=rest.at(-2),v=rest.at(-1)
  for(const [a,b] of [[x,y],[u,v]]){
   pen('M'+(a-4)+' '+(b+4)+'l8 -8',1.6,1,accent)
  }
 }
 pen('M13 26h19M22.5 16.5v19M410 553h19M419.5 543.5v19',1.1,.84)
 c.globalAlpha=1
}

// Each print is enlarged past native size on a wide stage. Reconstruct once,
// separately from the animation, with a bounded luminance correction. The
// photo and its tracing keep the same edges, aspect ratio and pixel centres.
function photoTexture(img){
 const w=img.naturalWidth,h=img.naturalHeight
 const tile=document.createElement('canvas')
 tile.width=2*w;tile.height=2*h
 const g=tile.getContext('2d')
 g.drawImage(img,0,0)
 const source=g.getImageData(0,0,w,h).data
 const light=new Float32Array(w*h)
 for(let i=0;i<light.length;i++){
  const j=i*4
  light[i]=.299*source[j]+.587*source[j+1]+.114*source[j+2]
 }
 for(let y=1;y<h-1;y++){
  for(let x=1;x<w-1;x++){
   const p=y*w+x
   const axial=light[p-w]+light[p+w]+light[p-1]+light[p+1]
   const corners=light[p-w-1]+light[p-w+1]+light[p+w-1]+light[p+w+1]
   const d=light[p]-(2*axial+corners)/12
   // Suppress noise on flat backgrounds and cap the boost on silhouettes.
   const lift=d*1.18*Math.min(1,Math.abs(d)*.5)/(1+Math.abs(d)/18)
   source[p*4]+=lift;source[p*4+1]+=lift;source[p*4+2]+=lift
  }
 }
 // Separable Catmull–Rom at quarter-pixel offsets. Keep signed
 // intermediate samples and clamp only after the vertical pass.
 const row=new Float32Array(w*h*8)
 const out=g.createImageData(w*2,h*2)
 function double(src,dst,length,stride,lines,srcStep,dstStep){
  for(let l=0;l<lines;l++){
   for(let n=0;n<length;n++){
    const p=l*srcStep+n*stride,q=l*dstStep+2*n*stride
    const prev=n?stride:0,next=n+1<length?stride:0
    const farPrev=n>=2?2*stride:prev,farNext=n+2<length?2*stride:next
    for(let k=0;k<3;k++){
     const a=src[p+k-prev],b=src[p+k],c=src[p+k+next]
     dst[q+k]=(-3*src[p+k-farPrev]+29*a+111*b-9*c)/128
     dst[q+k+stride]=(-9*a+111*b+29*c-3*src[p+k+farNext])/128
    }
    dst[q+3]=dst[q+stride+3]=255
   }
  }
 }
 double(source,row,w,4,h,w*4,w*8)
 double(row,out.data,h,w*8,2*w,4,4)
 g.putImageData(out,0,0)
 tile.dataset.portrait=img.src
 return tile
}


// One cover transform for the photo, the tracing and the picked point.
// Keep manual placement in original image coordinates across different crops.
function crop(w,h){
 const k=Math.max(w/sourceW,h/sourceH)
 return [(w-k*sourceW)/2,(h-k*sourceH)*.08,k*sourceW,k*sourceH]
}
function toPhoto(w,h,x,y){
 const [left,top,dw,dh]=crop(w,h)
 return [(clamp(x)*w-left)/dw,(clamp(y)*h-top)/dh]
}
function onSheet(w,h,point){
 const [left,top,dw,dh]=crop(w,h)
 return [clamp((left+dw*point[0])/w),clamp((top+dh*point[1])/h)]
}
function pattern(c,img,ink,w,h,point,r,reverse){
 const box=crop(w,h)
 const [u,v]=onSheet(w,h,point),x=u*w,y=v*h
 c.drawImage(reverse?ink:img,...box)
 c.beginPath();c.arc(x,y,w*r,0,Math.PI*2)
 c.save();c.clip();c.drawImage(reverse?img:ink,...box);c.restore()
 c.strokeStyle='#171617';c.lineWidth=2.6;c.stroke()
 c.strokeStyle='#faf3df';c.lineWidth=1.25;c.stroke()
 c.save()
 c.translate(x,y)
 c.strokeStyle='#972713'
 for(let i=0;i<4;i++){
  c.beginPath();c.moveTo(0,w*r-7);c.lineTo(0,w*r+7);c.stroke();c.rotate(Math.PI/2)
 }
 c.restore()
}

function pleat(c,img,w,h,[count,depth,arch,drop,gap],focus){
 const n=Math.round(count),run=w/n
 // The flattened fabric is one undistorted photograph. Column ends share
 // vertices, and seams on a continuous sheet overlap by half a display pixel.
 const height=h-Math.abs(drop)-Math.abs(arch)-depth
 const k=Math.max(w/img.width,height/img.height),iw=k*img.width,ih=k*img.height
 const light=c.createLinearGradient(0,0,run,0)
 const strength=clamp(depth/26,0,1)
 light.addColorStop(0,'rgba(16,8,4,'+strength*.55+')')
 light.addColorStop(1,'rgba(20,12,6,'+strength*.04+')')
 const crest=i=>depth*(i%2)*(1-.77*Math.exp(-(((i/n-focus)*6)**2)))+Math.abs(arch)*(arch>0?1-Math.sin(Math.PI*i/n):Math.sin(Math.PI*i/n))
 for(let i=0;i<n;i++){
  const dxFace=Math.abs((i+.5)/n-focus)
  const slope=dxFace<.18?focus:i/(n-1)
  const offset=drop<0?-drop*(1-slope):drop*(i%2)
  const a=crest(i)+offset,b=crest(i+1)+offset
  const cuts=n===5?[0,(focus-.2)*.28,(focus-.2)*.65,focus-.2,focus+.207,1]:null
  const dx=cuts?w*cuts[i]:i*run,cell=cuts?w*cuts[i+1]-dx:run
  const span=cell-gap+(gap<.7?.56:0)
  c.save()
  c.transform(1,(b-a)/cell,0,1,dx,a)
  c.beginPath();c.rect(0,0,span,height);c.clip()
  c.drawImage(img,(w-iw)/2-dx,(height-ih)*.042,iw,ih)
  if(i%2){c.fillStyle=light;c.fillRect(0,0,span,height)}
  else{
   c.fillStyle='rgba(255,243,203,'+strength*.075+')';c.fillRect(0,0,span,height)
  }
  c.restore()
 }
}
export function mount({root,plan,announce}){
 root.classList.add('bias')
 root.innerHTML='<div class="support"></div><div class="typecase"></div><div class="satellites"></div><button class="exhibit"><canvas></canvas></button><div class="margins"></div><div class="note"></div><button class="prompt"></button><nav aria-label="Collection"></nav>'
 const [ground,title,rack,plate,margin,note,hint,nav]=root.children
 const canvas=plate.firstElementChild,c=canvas.getContext('2d')
 const images=sources.map((src,i)=>{
  const im=new Image()
  im.onload=()=>{if(current&&selected===i)paint()}
  im.src=src
  return im
 })
 const offsets=[-1,1,2,-2,3]
 const papers=new Map(),tones=[],textures=[]
 let density=1
 function setScale(k){
  const incoming=clamp(devicePixelRatio*k,1,3)
  if(incoming===density)return
  density=incoming
  if(current&&!frame)paint()
 }
 const proof=(i,chalk)=>{
  const factor=density>2.15?3:2
  const key=i+'-'+chalk+'-'+factor
  if(!papers.has(key)){
   // Bound the number of full-size drawing buffers on high-DPI screens.
   if(papers.size>=3)papers.delete(papers.keys().next().value)
   const p=document.createElement('canvas');p.width=sourceW*factor;p.height=sourceH*factor
   const g=p.getContext('2d');g.scale(factor,factor);draft(g,i,chalk,tones[i]??=relief(images[i]))
   papers.set(key,p)
  }
  return papers.get(key)
 }
 let selected=Number(new URLSearchParams(location.search).get('study'))%6||0,options,step,edition,phone,reduced,patternMode,endpoint
 let current,from,target,since,frame,press,lensPoint,negative=false,pull=0
 let scale=1,wasOpen=false,iris=0,flip=0
 const change=(index)=>{
  selected=(index+6)%6
  window.dispatchEvent(new CustomEvent('study',{detail:selected}))
  pull=0
  if(!reduced)canvas.animate([{opacity:.65,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:240})
  updateInfo()
  move()
  announce([looks[selected][0],looks[selected][1],caption()].join('. '))
 }
 const tabs=looks.map(([name,fabric],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<i>'+num(i)+'</i><span>'+name+'</span><small>'+fabric+'</small><b aria-hidden="true"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 14 14 2M3 2h11v11"/></svg></b>'
  button.style.setProperty('--look','url("'+sources[i]+'")')
  button.setAttribute('aria-label','Select '+name+' · '+fabric)
  button.onclick=()=>change(i)
  nav.append(button);return button
 })
 const sides=offsets.map(offset=>{
  const b=document.createElement('button')
  rack.append(b)
  let origin,suppress=false
  b.onclick=e=>{if(!suppress||!e.detail)change(selected+offset);suppress=false}
  b.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   suppress=false
   if(!patternMode)return
   b.setPointerCapture(e.pointerId)
   origin=[e.clientX,e.clientY,b.offsetLeft,b.offsetTop]
   scale=root.getBoundingClientRect().width/root.offsetWidth
  }
  b.onpointermove=e=>{
   if(!origin||!b.hasPointerCapture(e.pointerId))return
   const x=(e.clientX-origin[0])/scale,y=(e.clientY-origin[1])/scale
   if(Math.hypot(x,y)<5&&!suppress)return
   suppress=true
   b.classList.add('moving')
   b.style.left=px(clamp(origin[2]+x,22,root.offsetWidth-22))
   b.style.top=px(clamp(origin[3]+y,28,root.offsetHeight-28))
  }
  b.onlostpointercapture=()=>{b.classList.remove('moving');origin=null}
  return b
 })
 function caption(){return patternMode?studies[selected].caption:looks[selected][2]}
 function focusPoint(){return lensPoint||options.lens.slice(0,2)}
 function updateInfo(){
  const [name,textile]=looks[selected],seam=caption()
  if(patternMode&&step===7&&phone)margin.firstElementChild.textContent=num(selected)+' / 06'
  root.style.setProperty('--image','url("'+sources[selected]+'")')
  note.innerHTML='<div><i>'+num(selected)+' / 06</i>'+name+'<em>'+textile+'</em></div><span>'+seam+'</span>'
  tabs.forEach((el,i)=>el.ariaPressed=String(selected===i))
  sides.forEach((el,i)=>{
   const k=(selected+offsets[i]+6)%6
   el.style.backgroundImage='url("'+sources[k]+'")'
   el.ariaLabel='Show '+looks[k][0]
  })
  plate.ariaLabel=name+' · '+(patternMode?'Move the lens with arrow keys. Press to reverse the pattern.':'Pull sideways or press to open the folds.')
  hint.textContent=patternMode?'Move lens  ·  Tap to reverse':pull>.5?'↔   Fold back':'↔   Pull to unfold'
  plate.ariaPressed=String(patternMode?options.lens[3]===Number(!negative):pull>.5)
 }
 function paint(){
  const [x,y,w,h,r,...values]=current
  place(plate,x,y,w,h);angle(plate,r)
  const source=images[selected]
  if(!source.naturalWidth)return
  const img=textures[selected]??=photoTexture(source)
  // Match the physical size of the transformed sheet. Keep the same
  // resolution on every frame, including while pulling and moving the lens.
  const W=Math.round(w*density),H=Math.round(h*density)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  c.imageSmoothingQuality='high'
  c.setTransform(W/w,0,0,H/h,0,0)
  c.clearRect(0,0,w,h)
  if(patternMode){
   const point=focusPoint(),radius=options.lens[2],reverse=Boolean(options.lens[3])!==negative
   // Expand the old window over the page before opening its inverse.
   const covered=Math.hypot(w,h)/w+.04
   const opening=iris>.5?lerp(radius,covered,2-iris*2):radius*(1-2*iris)
   pattern(c,img,proof(selected,options.back==='draft'),w,h,point,opening,iris>.5?!reverse:reverse)
  }else pleat(c,img,w,h,values,plan.editions[0].poses[5].params.focus[selected])
 }
 function advance(t){
  const p=clamp((t-since)/motionTime)
  const progress=1-Math.pow(1-p,3)
  current=blend(from,target,progress)
  if(!patternMode&&from[5]!==target[5]){
   const side=p<.35?from:target
   current[5]=side[5]
   const gain=p<.35?1-p/.35:Math.min(1,(p-.35)/.65)
   for(let j=6;j<10;j++)current[j]=side[j]*gain*gain*(3-2*gain)
  }
  frame=p===1?0:requestAnimationFrame(advance)
  paint()
 }
 function move(instant=false){
  let [x,y,w,h,r]=options.box.art
  const [count,...shape]=options.fold||[8,0,0,0,0]
  const f=patternMode?0:pull
  const flatW=Math.min(phone?335:550,Math.max(w*1.14,h*.82,phone?240:350))
  const flatH=Math.min(phone?360:490,flatW*1.31)
  const fitX=clamp(x,flatW/2+8,root.offsetWidth-flatW/2-8)
  const fitY=clamp(y,flatH/2+10,root.offsetHeight-flatH/2-10)
  target=[...blend([x,y,w,h,r],[fitX,fitY,flatW,flatH,0],f),count,...shape.map(n=>n*(1-f))]
  if(endpoint)target=blend(target,[x,y,126,150,0,8,0,0,0,0],.94)
  cancelAnimationFrame(frame);frame=0
  root.classList.toggle('unfolded',f>.3)
  if(!current||reduced||instant){current=target;paint();return}
  from=current.slice()
  // Vary amplitude and offset continuously while keeping column count integral.
  since=performance.now()
  frame=requestAnimationFrame(advance)
 }
 function toggle(){
  if(patternMode){
   cancelAnimationFrame(flip)
   negative=!negative
   updateInfo()
   if(reduced){iris=0;paint();return}
   // The phase of a second tap mirrors the first, even mid-gesture.
   const start=performance.now()-iris*460
   iris=1-iris
   const reveal=t=>{
    iris=1-clamp((t-start)/460)
    if(iris>0)flip=requestAnimationFrame(reveal)
    paint()
   }
   flip=requestAnimationFrame(reveal)
   return
  }
  pull=pull>.5?0:1
  updateInfo();move()
 }
 plate.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  plate.setPointerCapture(e.pointerId)
  scale=root.getBoundingClientRect().width/root.offsetWidth
  press=[e.clientX,e.clientY,0]
  wasOpen=pull>.5
 }
 plate.onpointermove=e=>{
  if(!press||!plate.hasPointerCapture(e.pointerId))return
  const delta=e.clientX-press[0]
  if(!press[2]&&Math.hypot(delta,e.clientY-press[1])<4)return
  press[2]=1
  if(patternMode){
   const bounds=root.getBoundingClientRect()
   const [x,y,w,h,r]=current,theta=-r*Math.PI/180
   const dx=(e.clientX-bounds.left)/scale-x,dy=(e.clientY-bounds.top)/scale-y
   lensPoint=toPhoto(w,h,.5+(dx*Math.cos(theta)-dy*Math.sin(theta))/w,.5+(dy*Math.cos(theta)+dx*Math.sin(theta))/h)
   paint()
  }else{
   const distance=clamp(Math.abs(delta)/scale/(phone?70:135))
   pull=wasOpen?1-distance:distance
   move(true)
  }
 }
 plate.onpointerup=()=>{
  if(!press)return
  if(!press[2])toggle()
  else if(!patternMode){pull=Number(pull>.5);updateInfo();move()}
  press=null
 }
 plate.onlostpointercapture=()=>{if(press){press=null;pull=Number(wasOpen);move()}}
 plate.onclick=e=>{if(!e.detail)toggle()}
 hint.onclick=toggle
 plate.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const dir=['ArrowRight','ArrowDown'].includes(e.key)?1:-1
  if(!patternMode){change(selected+dir);return}
  const [,,w,h]=current,at=onSheet(w,h,focusPoint())
  const i=['ArrowRight','ArrowLeft'].includes(e.key)?0:1
  at[i]+=dir*.075
  lensPoint=toPhoto(w,h,...at);paint()
 }
 function update(state){
  const resize=state.phone!==phone
  const switched=edition!==state.edition
  const changed=step!==state.step||switched
  ;({edition,step,phone,reduced,endpoint}=state)
  const {pose}=state,{params}=pose
  options={...params,box:phone?params.phone:params.wide}
  patternMode=edition.id==='pattern'
  if(changed){pull=0;press=null;cancelAnimationFrame(flip);iris=0}
  if(switched){negative=false;lensPoint=null}
  root.dataset.edition=edition.id
  root.dataset.phone=String(phone)
  root.dataset.step=step
  root.dataset.back=options.back
  if(!reduced&&changed&&!resize)root.animate([{backgroundColor:root.style.backgroundColor},{backgroundColor:pose.colors[0]}],{duration:310,easing:'ease-out'})
  root.style.backgroundColor=pose.colors[0]
  root.style.color=pose.colors[1]
  root.style.setProperty('--accent',pose.colors[2])
  const {art,title:lettering,menu,caption,others,decals,hint:point}=options.box
  const [kind,x,y,size,h]=lettering
  title.className='typecase '+kind
  place(title,x,y,kind==='pixel'?size:null,h)
  title.style.fontSize=px(size)
  title.innerHTML=kind==='pixel'?alphabet:kind==='split'?'<span>Bi</span><span>as</span>':kind==='sans'?'BIAS':'Bias'
  title.setAttribute('aria-label','Bias')
  title.setAttribute('role','img')
  margin.replaceChildren()
  for(let [x,y,text,align] of decals){
   const el=document.createElement('span')
   el.className=align||''
   if(text==='mark')el.innerHTML=mark
   else el.textContent=text
   place(el,x,y);margin.append(el)
  }
  nav.className=menu[0]
  nav.inert=menu[0]==='contacts'
  place(nav,...menu.slice(1))
  place(note,...caption);place(hint,...point)
  for(let i=0;i<sides.length;i++){
   const [a,b,width,rot]=others[i]||[art[0],art[1],90,0]
   const side=sides[i]
   side.inert=!others[i]
   side.style.opacity=Number(!!others[i])
   place(side,a,b,width,width*1.305)
   angle(side,rot)
  }
  updateInfo()
  move(resize)
  if(changed&&!reduced&&!resize&&!endpoint){
   for(const el of [title,margin,nav,note,hint,ground]){
    el.getAnimations().forEach(a=>a.cancel())
    el.animate([{opacity:0,translate:'0 7px'},{opacity:0,offset:.64},{opacity:1,translate:'0 0'}],{duration:485,easing:'ease-out'})
   }
  }
 }
 function describe(){
  const [name,cloth,,color]=looks[selected],seam=caption()
  const geometry=p=>p.art.slice(0,4).join(', ')+' at '+p.art[4]+'°. Selector in '+p.menu[0]+' format at '+p.menu.slice(1).join(', ')+'.'
  return ['Look '+num(selected)+' — '+name+', '+color.toLowerCase()+' '+cloth.toLowerCase()+'. '+seam,
   'Coordinates use the plate centre x/y then width and height in pixels. Selector coordinates use the top left.',
   '1200 × 630 — '+geometry(options.wide),'390 × 680 — '+geometry(options.phone),
   patternMode?'Trace the visible silhouette, overlapping layers and fold directions in the original 442 × 578 portrait. Use heavier contours, a light figure and broken accent strokes for drape. Apply the same cover crop to both layers, centred horizontally and anchored 8% from the top. Place a circular aperture at '+focusPoint().map(x=>Math.round(x*1000)/10+'%').join(', ')+' of the original photograph'+', radius '+Math.round(options.lens[2]*100)+'% of the sheet width. Show the '+(Boolean(options.lens[3])!==negative?'photograph inside the line drawing.':'drawing inside the photograph.'):'Use '+options.fold[0]+' vertical panels. Crease, arch, stagger and gutter in pixels are '+options.fold.slice(1).join(', ')+'. '+(pull>.5?'Currently pulled flat.':'Currently folded.'),
   'Move the selected sheet over '+motionTime+'ms with cubic ease-out. Retarget from its current position on interruption. Keep keyboard and touch equivalents.',
   'Six editorial studies with original synthetic portraits. '+looks.map(([n,f])=>n+' ('+f+')').join(', ')+'.'].join('\n\n')
 }
 return {update,describe,setScale}
}
