/* MRI atlas for the shoulder: schematic, MRI-style slices with tappable landmarks (Learn + Quiz). */
(function(){
const P=d=>({t:'path',a:'d="'+d+'"'}),C=(x,y,r)=>({t:'circle',a:'cx="'+x+'" cy="'+y+'" r="'+r+'"'}),E=(x,y,rx,ry)=>({t:'ellipse',a:'cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'});
const tag=(s,extra)=>'<'+s.t+' '+s.a+' '+(extra||'')+'/>';

/* ---------- slice data ---------- */
const SLICES={
axial:{plane:'axial',label:'Axial',title:'Axial – mid-glenohumeral level',
 note:'Slices run from top to bottom through the shoulder, viewed from the feet. This is a right shoulder: anterior at the top, lateral on the left. Best for the labrum, the biceps groove, the subscapularis and the glenoid.',
 orient:{t:'Anterior',b:'Posterior',l:'Lateral',r:'Medial'},
 S:{env:P('M60 130 C90 60 200 40 300 50 C420 55 520 90 560 150 L560 440 L150 440 C80 410 20 330 20 240 C20 190 35 160 60 130 Z'),
  delt:P('M120 105 C60 120 28 180 28 240 C28 305 62 350 120 372 L150 345 C100 330 74 290 74 240 C74 190 100 160 152 150 Z'),
  pec:P('M160 112 C250 62 360 66 470 120 L470 160 C380 118 270 112 200 150 Z'),
  sub:P('M170 186 C205 172 245 176 270 190 L440 292 L416 346 L262 248 L240 214 Z'),
  subT:P('M172 187 C200 176 236 178 266 192 L262 205 C236 192 205 192 180 203 Z'),
  inf:P('M238 300 L404 384 L440 440 L150 440 C150 380 190 330 238 300 Z'),
  infT:P('M112 286 C130 308 190 306 232 292 L238 312 C190 330 130 326 100 300 Z'),
  scap:P('M218 208 C226 226 226 254 218 272 L238 282 L400 372 L412 350 L262 248 L240 214 Z'),
  glen:P('M218 208 C226 226 226 254 218 272 L238 282 L258 252 L240 214 Z'),
  head:C(146,240,58),headc:C(146,240,61),joint:E(212,240,14,36),
  al:P('M221 198 L221 217 L203 211 Z'),pl:P('M221 262 L221 281 L203 275 Z'),lhb:E(128,180,10,8),
  a1:C(322,172,9),v1:C(344,178,11),n1:C(332,156,5),nvh:E(332,170,32,24)},
 art:[['env','fat'],['delt','mus'],['pec','mus'],['sub','mus'],['inf','mus'],['joint','fluid'],['scap','bo'],['head','bo'],['scap','bm'],['head','bm'],['headc','cart'],['subT','tend'],['infT','tend'],['al','tend'],['pl','tend'],['lhb','tend'],['a1','vess'],['v1','vess'],['n1','nerve']],
 lm:[
 {id:'head',name:'Humeral head',sh:['head'],mk:[146,240],what:'The ball of the glenohumeral joint.',look:'Round, with a thin dark cortex around bright fatty marrow on T1. A thin layer of cartilage covers it.',why:'Hill-Sachs lesion (impaction on the back of the head after an anterior dislocation), bone bruise, osteonecrosis.'},
 {id:'glen',name:'Glenoid',sh:['glen'],mk:[232,244],z:1,what:'The shallow socket on the scapula. The labrum deepens it.',look:'Dark cortex with brighter marrow, and a thin intermediate-signal cartilage layer on its face.',why:'Bony Bankart fragment or glenoid bone loss in instability, glenoid version, cartilage wear in osteoarthritis.'},
 {id:'al',name:'Anterior labrum',sh:['al'],mk:[212,207],z:2,big:1,what:'Triangular fibrocartilage rim at the front of the glenoid. The inferior glenohumeral ligament attaches to its lower part.',look:'A small dark (low-signal) triangle with a crisp tip.',why:'Bankart tear after an anterior dislocation, the classic lesion in contact and throwing athletes.'},
 {id:'pl',name:'Posterior labrum',sh:['pl'],mk:[212,271],z:2,big:1,what:'The same rim at the back of the glenoid.',look:'A small dark triangle, usually a little smaller than the front one.',why:'Posterior labral tears (reverse Bankart, Kim lesion) with posterior instability and repeated posterior loading, for example in weightlifters and contact athletes.'},
 {id:'lhb',name:'Long head of biceps tendon (in its groove)',sh:['lhb'],mk:[128,180],z:2,big:1,what:'Tendon running in the bicipital groove between the lesser and greater tuberosities.',look:'A small round or oval dark dot. Normally only a trace of fluid around it.',why:'Tendinosis, tenosynovitis (fluid around the tendon), subluxation or dislocation out of the groove, usually together with a subscapularis tear.'},
 {id:'sub',name:'Subscapularis',sh:['sub','subT'],mk:[330,244],what:'Largest rotator cuff muscle and an internal rotator. Its tendon crosses the front of the head to the lesser tuberosity.',look:'Intermediate-signal muscle belly, dark tendon at the front of the head.',why:'Tears usually start in the upper tendon and are linked to biceps instability. The axial plane shows them best.'},
 {id:'inf',name:'Infraspinatus',sh:['inf','infT'],mk:[300,380],what:'An external rotator. Its tendon passes behind the head to the greater tuberosity.',look:'Intermediate-signal muscle behind the scapula, dark tendon near the insertion.',why:'Tears and atrophy. Isolated infraspinatus atrophy suggests suprascapular nerve compression at the spinoglenoid notch (for example a cyst). Atrophy of supraspinatus and infraspinatus together points to the suprascapular notch.'},
 {id:'delt',name:'Deltoid',sh:['delt'],mk:[48,240],what:'The large cap muscle of the shoulder.',look:'Intermediate-signal muscle with thin fat lines between the bundles.',why:'Atrophy of the deltoid and teres minor suggests axillary nerve injury (for example quadrilateral space syndrome).'},
 {id:'scap',name:'Scapular body',sh:['scap'],mk:[330,330],what:'The thin bony blade that separates the subscapularis (in front) from the infraspinatus (behind).',look:'Thin dark cortex with bright marrow.',why:'Reference for judging muscle bulk, and for scapular fractures.'},
 {id:'pec',name:'Pectoralis major',sh:['pec'],mk:[300,92],what:'Superficial chest muscle in front of the shoulder. It inserts on the humerus.',look:'Intermediate-signal muscle just under the skin and fat.',why:'Ruptures at the humeral insertion are classically linked to bench pressing and other weightlifting.'},
 {id:'nvb',name:'Axillary neurovascular bundle (approximate position)',sh:['nvh'],mk:[332,170],z:1,what:'Axillary artery and vein with the cords of the brachial plexus, in the axillary fat in front of the subscapularis.',look:'Round dark flow-void dots (artery and vein) with intermediate-signal nerve bundles in bright fat.',why:'Compression site in pectoralis minor and thoracic outlet syndrome, and the target of MR neurography. Schematic position only.'},
 {id:'joint',name:'Glenohumeral joint space',sh:['joint'],mk:[212,240],z:3,what:'The space between the humeral head and the glenoid: two cartilage layers and a little synovial fluid.',look:'A thin line. Fluid is bright on fluid-sensitive sequences (T2 / PD fat-sat).',why:'Effusion, synovitis, loose bodies. MR arthrography injects contrast here to show labral and cuff tears.'}]},

coronal:{plane:'coronal',label:'Coronal oblique',title:'Oblique coronal – through the supraspinatus',
 note:'Slices are angled parallel to the supraspinatus tendon (the scapular plane) and viewed from the front. Right shoulder: lateral on the left, superior at the top. Best for the supraspinatus, acromion, AC joint, the superior and inferior labrum, and the axillary recess.',
 orient:{t:'Superior',b:'Inferior',l:'Lateral',r:'Medial'},
 S:{env:P('M20 90 C60 40 200 30 330 36 C450 40 560 60 580 100 L580 440 L20 440 Z'),
  trap:P('M420 112 C480 104 540 108 580 120 L580 176 C520 174 470 176 420 184 Z'),
  supm:P('M300 168 C380 160 480 170 580 190 L580 262 C480 258 380 250 296 224 Z'),
  supT:P('M296 200 C255 206 215 210 190 214 C160 216 135 226 118 250 L138 264 C150 246 168 238 190 236 C222 234 258 232 296 226 Z'),
  acr:P('M105 172 C140 150 220 140 300 142 L300 166 C230 168 160 172 125 192 Z'),
  clav:P('M318 124 C350 116 390 114 420 118 L420 146 C390 144 350 148 318 156 Z'),
  acj:E(309,150,10,22),
  b1:P('M125 194 C165 176 235 170 296 168 L296 178 C240 180 170 186 132 204 Z'),b2:P('M104 214 C100 230 96 250 96 270 L108 270 C108 252 112 234 120 218 Z'),
  delt:P('M56 120 C36 180 30 280 44 400 L100 400 C96 350 90 300 94 262 C96 236 108 214 128 196 L110 172 C90 150 72 130 56 120 Z'),
  head:C(190,290,70),headc:C(190,290,73),
  shaft:P('M128 330 C132 380 130 420 130 450 L192 450 C196 420 204 380 252 332 Z'),
  gt:E(140,252,24,32),
  neck:P('M286 246 C296 268 296 310 286 332 L330 372 L352 350 L330 240 Z'),glen:P('M286 246 C296 268 296 310 286 332 L322 336 L322 250 Z'),
  joint:E(268,290,14,50),sl:P('M288 236 L288 256 L270 248 Z'),il:P('M288 322 L288 342 L270 334 Z'),
  cap:P('M246 336 C258 372 296 378 330 362'),axh:E(282,356,38,22)},
 art:[['env','fat'],['trap','mus'],['supm','mus'],['delt','mus'],['b1','fluid'],['b2','fluid'],['joint','fluid'],['acr','bo'],['clav','bo'],['head','bo'],['shaft','bo'],['neck','bo'],['acr','bm'],['clav','bm'],['head','bm'],['shaft','bm'],['neck','bm'],['acj','fluid'],['headc','cart'],['cap','capsule'],['supT','tend'],['sl','tend'],['il','tend']],
 lm:[
 {id:'acr',name:'Acromion',sh:['acr'],mk:[200,156],what:'The bony roof of the shoulder. With the coracoacromial ligament it forms the subacromial arch.',look:'Dark cortex with bright marrow. Its underside is the roof over the supraspinatus tendon.',why:'Shape (flat, curved or hooked), lateral downsloping, os acromiale and spurs narrow the subacromial space and are linked to impingement.'},
 {id:'acj',name:'Acromioclavicular (AC) joint',sh:['acj'],mk:[309,150],z:2,big:1,what:'The joint between the acromion and the end of the clavicle.',look:'A narrow joint with a small disc. Thin bright fluid when it is irritated.',why:'Osteoarthritis with inferior osteophytes that press on the supraspinatus (a cause of impingement). AC separation after falls and contact sports.'},
 {id:'clav',name:'Distal clavicle',sh:['clav'],mk:[385,132],what:'The outer end of the collarbone.',look:'Dark cortex with bright marrow.',why:'Distal clavicle osteolysis (classically in weightlifters) shows as bone-marrow oedema and bony change here.'},
 {id:'trap',name:'Trapezius',sh:['trap'],mk:[500,146],what:'Superficial muscle above the supraspinatus, running from the neck to the scapular spine.',look:'Intermediate-signal muscle just under the skin.',why:'Reference layer. Atrophy suggests spinal accessory nerve injury.'},
 {id:'supm',name:'Supraspinatus muscle',sh:['supm'],mk:[430,214],what:'Muscle belly in the supraspinous fossa. It initiates abduction and centres the head in the glenoid.',look:'Intermediate-signal muscle. Fat streaks mean fatty infiltration.',why:'Atrophy and fatty infiltration after a chronic tear (best judged on the sagittal Y-view). Atrophy with infraspinatus suggests suprascapular nerve compression at the suprascapular notch.'},
 {id:'supT',name:'Supraspinatus tendon',sh:['supT'],mk:[200,224],z:1,what:'The tendon that runs from the muscle under the acromion to the greater tuberosity.',look:'A low-signal band. Tendinosis looks intermediate; a tear is a fluid-bright gap on fat-saturated T2 / PD images.',why:'The most common rotator cuff tear site, typically near its insertion on the greater tuberosity.'},
 {id:'bursa',name:'Subacromial–subdeltoid bursa',sh:['b1','b2'],mk:[215,182],z:2,big:1,what:'The thin sac between the rotator cuff and the acromion and deltoid.',look:'A thin fat stripe or a fine fluid line. Bright when inflamed. A little fluid can be normal.',why:'Bursitis and subacromial impingement. Loss of the fat plane around it is an indirect sign of inflammation.'},
 {id:'delt',name:'Deltoid',sh:['delt'],mk:[62,300],what:'The main abductor. It lies outside the bursa.',look:'Intermediate-signal muscle with fat lines.',why:'Atrophy with axillary nerve injury. Used as the outer boundary when judging the subdeltoid bursa.'},
 {id:'head',name:'Humeral head',sh:['head'],mk:[200,310],what:'The ball of the glenohumeral joint.',look:'Round, with a dark cortex and bright fatty marrow.',why:'Bone bruise, Hill-Sachs lesion, osteonecrosis, cysts.'},
 {id:'gt',name:'Greater tuberosity',sh:['gt'],mk:[140,252],z:1,what:'The bony bump on the upper-outer humerus where supraspinatus, infraspinatus and teres minor attach.',look:'Bright marrow under dark cortex. The cuff tendon is attached to its top.',why:'Occult fractures and bone bruises. Cysts and sclerosis at the footprint reflect chronic cuff disease.'},
 {id:'glen',name:'Glenoid',sh:['glen'],mk:[308,290],z:1,what:'The socket on the scapula that receives the humeral head.',look:'Dark cortex and bright marrow, with a thin cartilage layer.',why:'Cartilage wear, bone loss and cysts.'},
 {id:'sl',name:'Superior labrum',sh:['sl'],mk:[281,246],z:3,big:1,what:'The top of the labrum, where the long head of biceps anchors.',look:'A small dark triangle at the top of the glenoid.',why:'SLAP tears in throwers and overhead athletes. Tell it apart from a normal sublabral recess.'},
 {id:'il',name:'Inferior labrum',sh:['il'],mk:[281,332],z:3,big:1,what:'The lower part of the labrum, with the inferior glenohumeral ligament complex.',look:'A small dark triangle at the bottom of the glenoid.',why:'Bankart lesions after an anteroinferior dislocation. A HAGL lesion is the same ligament torn from the humeral side.'},
 {id:'axr',name:'Axillary recess (inferior capsule)',sh:['axh'],mk:[282,356],z:2,what:'The fold of the joint capsule below the humeral head.',look:'A thin low-signal capsule with a small fluid-filled pouch. Thicker in frozen shoulder.',why:'Adhesive capsulitis (frozen shoulder): thickening of the capsule and ligaments in the axillary recess and a smaller joint volume.'}]},

sagL:{plane:'sagittal',label:'Sagittal oblique',slice:'Lateral (cuff view)',title:'Oblique sagittal – through the humeral head',
 note:'Slices run perpendicular to the scapular plane and are viewed from the side. Right shoulder: anterior on the left, superior at the top. This slice shows how the rotator cuff wraps around the head. Best for the cuff tendons, the biceps in the rotator interval and the subacromial arch.',
 orient:{t:'Superior',b:'Inferior',l:'Anterior',r:'Posterior'},
 S:{env:P('M40 60 C150 24 450 24 560 60 L570 440 L30 440 Z'),
  delt:P('M140 310 C112 200 140 96 300 88 C460 96 488 200 460 310 L412 310 C420 230 404 160 300 146 C196 160 180 230 188 310 Z'),
  acr:P('M300 152 C340 142 404 148 436 170 L424 192 C396 176 350 172 308 182 Z'),
  cor:P('M188 172 C198 150 236 146 264 158 L260 186 C240 178 216 180 202 196 Z'),
  cal:P('M258 158 C276 150 290 148 304 152 L306 166 C290 164 276 166 262 174 Z'),
  bur:P('M264 186 C300 176 360 172 424 192 L422 200 C360 182 300 188 266 198 Z'),
  supT:P('M258 214 C270 192 296 184 332 190 L346 210 C312 202 280 206 262 232 Z'),
  infT:P('M336 190 C372 192 396 216 400 250 L380 254 C374 228 360 214 348 210 Z'),
  tmin:P('M378 254 L402 254 C414 296 402 340 380 352 L360 340 C376 316 378 290 378 254 Z'),
  subT:P('M224 218 C212 244 214 292 232 332 L252 324 C240 292 238 252 248 230 Z'),
  subM:P('M232 332 C242 374 262 396 292 400 L304 352 L252 324 Z'),
  lhb:E(238,204,9,10),head:C(300,270,78),headc:C(300,270,81)},
 art:[['env','fat'],['delt','mus'],['subM','mus'],['bur','fluid'],['acr','bo'],['cor','bo'],['head','bo'],['acr','bm'],['cor','bm'],['head','bm'],['headc','cart'],['cal','tend'],['supT','tend'],['infT','tend'],['tmin','tend'],['subT','tend'],['lhb','tend']],
 lm:[
 {id:'acr',name:'Acromion',sh:['acr'],mk:[390,168],what:'The back part of the bony arch above the humeral head.',look:'Dark cortex with bright marrow.',why:'The roof of the subacromial space. Spurs and a hooked shape are linked to impingement.'},
 {id:'cor',name:'Coracoid process',sh:['cor'],mk:[222,170],what:'The beak-like process at the front of the scapula. The pectoralis minor, short head of biceps and coracobrachialis attach to it, and so does the coracoacromial ligament.',look:'Dark cortex with bright marrow, in front of and above the head.',why:'Subcoracoid narrowing in subscapularis problems. Pectoralis minor tightness here is linked to the pectoralis minor form of neurogenic thoracic outlet syndrome.'},
 {id:'cal',name:'Coracoacromial ligament',sh:['cal'],mk:[282,158],z:2,big:1,what:'The ligament joining the coracoid to the acromion. It completes the arch over the cuff.',look:'A thin low-signal band bridging the two bones.',why:'Thickening and spurs in subacromial impingement. It is released or resected in some acromioplasty operations.'},
 {id:'bur',name:'Subacromial bursa',sh:['bur'],mk:[345,186],z:2,big:1,what:'The thin sac between the arch above and the cuff below.',look:'A thin fat stripe or fine fluid line. Bright when inflamed.',why:'Bursitis and impingement. A small amount of fluid can be normal.'},
 {id:'supT',name:'Supraspinatus tendon',sh:['supT'],mk:[300,200],z:1,what:'The top of the cuff, passing over the head to the greater tuberosity.',look:'A low-signal arc over the top of the head. Tears are fluid-bright gaps.',why:'Tendinosis and tears. This plane shows how far a tear extends from front to back.'},
 {id:'infT',name:'Infraspinatus tendon',sh:['infT'],mk:[380,226],z:1,what:'The back-top of the cuff, an external rotator.',look:'A low-signal arc behind the supraspinatus, sometimes merging with it.',why:'Posterior cuff tears, common with large supraspinatus tears.'},
 {id:'tmin',name:'Teres minor',sh:['tmin'],mk:[392,300],what:'A small external rotator below the infraspinatus. The axillary nerve supplies it.',look:'Intermediate-signal muscle and tendon at the back and lower part of the head.',why:'Atrophy in quadrilateral space syndrome (axillary nerve) and in external-rotation weakness.'},
 {id:'subT',name:'Subscapularis tendon',sh:['subT','subM'],mk:[228,282],what:'The front of the cuff. It covers the front of the head down to the lesser tuberosity.',look:'A low-signal arc at the front, with muscle fibres lower down.',why:'Subscapularis tears, which often come with biceps instability.'},
 {id:'lhb',name:'Long head of biceps tendon (rotator interval)',sh:['lhb'],mk:[238,204],z:2,big:1,what:'The tendon runs through the rotator interval, the gap between the supraspinatus and the subscapularis.',look:'A small dark oval at the front-top of the head.',why:'Biceps pulley and interval lesions. In frozen shoulder, the fat under the coracoid in the coracohumeral region is often lost.'},
 {id:'head',name:'Humeral head',sh:['head'],mk:[300,290],what:'The ball of the joint, surrounded by the cuff.',look:'Round, with a dark cortex and bright marrow.',why:'Bone bruise, cysts and osteonecrosis.'},
 {id:'delt',name:'Deltoid',sh:['delt'],mk:[160,200],what:'The cap muscle: anterior, middle and posterior fibres.',look:'Intermediate-signal muscle enclosing the cuff and arch.',why:'Atrophy with axillary nerve injury. Its thickness is used to judge the subdeltoid space.'}]},

sagM:{plane:'sagittal',label:'Sagittal oblique',slice:'Medial (scapular Y)',title:'Oblique sagittal – scapular Y view',
 note:'A slice medial to the joint where the scapula forms a Y: the spine and acromion behind, the coracoid in front and the body below. The cuff muscles fill the fossae around it. Right shoulder: anterior on the left. Used to judge muscle atrophy and fatty infiltration.',
 orient:{t:'Superior',b:'Inferior',l:'Anterior',r:'Posterior'},
 S:{env:P('M60 40 L540 40 L560 440 L40 440 Z'),
  trap:P('M190 60 C270 30 390 36 450 96 L398 124 C350 100 290 100 246 112 Z'),
  sup:P('M246 112 C290 100 350 104 394 126 L318 262 L302 262 Z'),
  sub:P('M186 168 C230 148 272 188 290 262 L288 440 L196 440 C168 380 158 260 186 168 Z'),
  inf:P('M322 288 L424 146 C474 190 474 330 444 440 L318 440 Z'),
  body:P('M292 256 L316 256 L318 440 L290 440 Z'),spine:P('M300 268 L398 118 L424 134 L318 290 Z'),cor:P('M298 266 L214 112 L240 98 L318 270 Z')},
 over:{label:'Tangent line',svg:'<path d="M222 102 L408 124" fill="none" stroke="#ffb703" stroke-width="3" stroke-dasharray="8 6"/><text x="418" y="130" fill="#ffb703" font-size="14" font-weight="700">tangent</text>'},
 art:[['env','fat'],['trap','mus'],['sup','mus'],['sub','mus'],['inf','mus'],['body','bo'],['spine','bo'],['cor','bo'],['body','bm'],['spine','bm'],['cor','bm']],
 lm:[
 {id:'sup',name:'Supraspinatus muscle',sh:['sup'],mk:[318,170],what:'The muscle belly that fills the V between the spine and the coracoid, in the supraspinous fossa.',look:'Intermediate signal. It should bulge up to or above the tangent line drawn between the top of the coracoid and the top of the scapular spine.',why:'Atrophy (muscle below the tangent line) and fatty infiltration (Goutallier grades 0–4) after chronic tears or suprascapular nerve compression. This helps decide if a tear can still be repaired.'},
 {id:'inf',name:'Infraspinatus muscle',sh:['inf'],mk:[400,300],what:'The muscle belly behind the scapular body, below the spine.',look:'Intermediate signal, normally larger than the supraspinatus.',why:'Atrophy and fatty change with chronic cuff tears, and isolated atrophy with suprascapular nerve compression at the spinoglenoid notch.'},
 {id:'sub',name:'Subscapularis muscle',sh:['sub'],mk:[228,300],what:'The large muscle in front of the scapular body.',look:'Intermediate signal with internal tendon bands, so it looks feathery.',why:'Atrophy and fatty infiltration with chronic subscapularis tears.'},
 {id:'trap',name:'Trapezius',sh:['trap'],mk:[320,70],what:'The superficial muscle capping the supraspinatus.',look:'Intermediate-signal muscle just above the supraspinatus.',why:'Reference layer. Atrophy suggests spinal accessory nerve injury.'},
 {id:'spine',name:'Scapular spine (to the acromion)',sh:['spine'],mk:[370,168],z:1,what:'The bony ridge forming the back arm of the Y. It continues to the acromion.',look:'Dark cortex and bright marrow. Its top is one end of the tangent line.',why:'Reference for the tangent sign and for the position of the supraspinatus fossa.'},
 {id:'cor',name:'Coracoid process',sh:['cor'],mk:[254,150],z:1,what:'The bony beak forming the front arm of the Y.',look:'Dark cortex and bright marrow. Its top is the other end of the tangent line.',why:'Reference for the tangent sign. The pectoralis minor attaches here.'},
 {id:'body',name:'Scapular body',sh:['body'],mk:[304,360],z:1,what:'The stem of the Y: the thin bony blade of the scapula.',look:'Thin dark cortex with bright marrow.',why:'It separates the subscapularis (front) from the infraspinatus (back).'}]}
};
const ORDER=[['axial','Axial'],['coronal','Coronal oblique'],['sag','Sagittal oblique']];
const NOTE_TXT='Schematic, MRI-style drawings made for learning. They are not real patient scans and not for diagnosis. Check each structure against a radiology atlas.';

/* ---------- styles ---------- */
const css=document.createElement('style');
css.textContent='.mri .seg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.mri svg{width:100%;height:auto;max-height:70vh;background:#0b0d10;border-radius:16px;display:block;touch-action:manipulation}'+
'.mri .fat{fill:#8d939a}.mri .mus{fill:#5b6168;stroke:#2c3036;stroke-width:1.5}.mri .bo{fill:#000;stroke:#000;stroke-width:8;stroke-linejoin:round}.mri .bm{fill:#c4c8cd}.mri .tend{fill:#111316;stroke:#7d858d;stroke-width:1.2}.mri .fluid{fill:#d7e3ec}.mri .cart{fill:none;stroke:#aab7c2;stroke-width:3}.mri .vess{fill:#050607;stroke:#6b737b;stroke-width:1.5}.mri .nerve{fill:#7b828a;stroke:#2c3036}.mri .capsule{fill:none;stroke:#2b2f34;stroke-width:5;stroke-linecap:round}'+
'.mri .dec{pointer-events:none}.mri .hit{fill:transparent;stroke:transparent;stroke-width:12;pointer-events:all;cursor:pointer}.mri .lm:hover .hit{fill:rgba(255,255,255,.16)}.mri .lm.sel .hit{fill:rgba(255,183,3,.62);stroke:#fff;stroke-width:2.5}.mri .lm.bad .hit{fill:rgba(255,80,80,.55);stroke:#fff;stroke-width:2.5}.mri .lm.ok .hit{fill:rgba(47,158,68,.7);stroke:#fff;stroke-width:2.5}'+
'.mri .mk circle{fill:#ffb703;stroke:#0b0d10;stroke-width:2}.mri .mk text{font:700 13px system-ui,sans-serif;fill:#0b0d10;text-anchor:middle;dominant-baseline:central;pointer-events:none}.mri .mk{cursor:pointer}'+
'.mri .ori{font:600 13px system-ui,sans-serif;fill:#e8edf2;opacity:.85}.mri ol{padding:0;margin:8px 0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.mri ol button{width:100%;text-align:left;white-space:normal}'+
'.mri ol button span{display:inline-block;min-width:22px;height:22px;line-height:22px;text-align:center;border-radius:99px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff;font-size:.75rem;font-weight:700;margin-right:6px}'+
'.mri .info h3{margin:0 0 6px;font-size:1.05rem}.mri .info b{color:var(--ac)}.mri .info p{margin:6px 0}.mri .q{font-weight:700;font-size:1.05rem}';
document.head.appendChild(css);

/* ---------- component ---------- */
function mount(root){
  if(root.dataset.ready)return;root.dataset.ready='1';
  const st={plane:'axial',sag:'sagL',nums:true,over:false,mode:'learn',sel:null,score:0,asked:0,target:null,tried:false,last:null};
  const cur=()=>SLICES[st.plane==='sagittal'?st.sag:st.plane];
  root.innerHTML='<div class="mri"><div class="panel"><div class="seg" id="mPlanes"></div><div class="seg" id="mSlices"></div>'+
   '<div class="seg"><button id="mLearn">Learn</button><button id="mQuiz">Quiz</button><label class="chk" id="mNumL"><input type="checkbox" id="mNum" checked> Numbers</label><label class="chk" id="mOvL"><input type="checkbox" id="mOv"> <span id="mOvT"></span></label></div>'+
   '<p class="mut" id="mNote"></p></div><div id="mFig"></div><div class="panel info" id="mInfo"></div><ol id="mList"></ol>'+
   '<p class="mut">'+NOTE_TXT+' More real examples: <a href="https://radiopaedia.org/search?q=shoulder+mri+anatomy" target="_blank" rel="noopener">Radiopaedia</a> · <a href="https://commons.wikimedia.org/w/index.php?search=shoulder+MRI" target="_blank" rel="noopener">Wikimedia Commons</a>. Check each image’s licence before reusing it.</p></div>';
  const $=id=>root.querySelector('#'+id);
  function figure(){
    const s=cur(),o=s.orient;
    let h='<svg viewBox="0 0 600 460" role="img" aria-label="'+s.title+'"><rect width="600" height="460" fill="#0b0d10" class="dec"/><g class="dec">';
    s.art.forEach(a=>{h+=tag(s.S[a[0]],'class="'+a[1]+'"')});
    h+='</g>';
    if(st.over&&s.over)h+='<g class="dec">'+s.over.svg+'</g>';
    h+='<g>';
    s.lm.slice().sort((a,b)=>(a.z||0)-(b.z||0)).forEach(l=>{h+='<g class="lm" data-id="'+l.id+'">'+l.sh.map(k=>tag(s.S[k],'class="hit"')).join('')+'</g>'});
    h+='</g>';
    if(st.mode==='learn'&&st.nums)s.lm.forEach((l,i)=>{h+='<g class="mk" data-id="'+l.id+'"><circle cx="'+l.mk[0]+'" cy="'+l.mk[1]+'" r="11"/><text x="'+l.mk[0]+'" y="'+l.mk[1]+'">'+(i+1)+'</text></g>'});
    h+='<g class="dec"><text class="ori" x="300" y="22" text-anchor="middle">'+o.t+'</text><text class="ori" x="300" y="452" text-anchor="middle">'+o.b+'</text><text class="ori" x="10" y="232" text-anchor="start">'+o.l+'</text><text class="ori" x="590" y="232" text-anchor="end">'+o.r+'</text></g></svg>';
    $('mFig').innerHTML=h;
    const svg=$('mFig').querySelector('svg');
    svg.onclick=e=>{const g=e.target.closest('[data-id]');if(g)pick(g.dataset.id)};
    paint();
  }
  function paint(extra){
    root.querySelectorAll('.lm').forEach(g=>{g.classList.toggle('sel',g.dataset.id===st.sel&&!extra);});
    if(extra)root.querySelectorAll('.lm').forEach(g=>{g.classList.remove('sel','ok','bad');if(extra[g.dataset.id])g.classList.add(extra[g.dataset.id])});
  }
  function info(){
    const s=cur(),l=s.lm.find(x=>x.id===st.sel);
    if(st.mode==='quiz'){
      $('mInfo').innerHTML='<div class="q">'+(st.target?'Tap: '+st.target.name:'')+'</div><p class="mut">Score: '+st.score+' / '+st.asked+' answered correctly on the first try</p><div class="seg"><button id="mShow">Show me</button><button id="mSkip">Skip</button></div><p id="mFb" class="mut"></p>';
      $('mShow').onclick=()=>{st.tried=true;paint({[st.target.id]:'sel'});$('mFb').textContent='That is the '+st.target.name+'. '+st.target.what};
      $('mSkip').onclick=()=>{ask(true)};
      return;
    }
    $('mInfo').innerHTML=l?'<h3>'+(s.lm.indexOf(l)+1)+'. '+l.name+'</h3><p><b>What it is:</b> '+l.what+'</p><p><b>On MRI:</b> '+l.look+'</p><p><b>Why it matters:</b> '+l.why+'</p>':'<p class="mut">Tap a structure on the image or pick one from the list below.</p>';
  }
  function list(){
    const s=cur();
    $('mList').innerHTML=st.mode==='learn'?s.lm.map((l,i)=>'<li><button data-id="'+l.id+'" aria-pressed="'+(l.id===st.sel)+'"><span>'+(i+1)+'</span>'+l.name+'</button></li>').join(''):'';
    $('mList').querySelectorAll('button').forEach(b=>b.onclick=()=>pick(b.dataset.id));
  }
  function ask(skip){
    const s=cur();let pool=s.lm.filter(l=>!st.last||l.id!==st.last.id);
    st.target=pool[Math.floor(Math.random()*pool.length)];st.last=st.target;st.tried=!!skip;if(!skip)st.asked+=0;
    st.sel=null;paint();info();
  }
  let asking=false;
  function pick(id){
    const s=cur();
    if(st.mode==='quiz'){
      if(!st.target||asking)return;
      if(id===st.target.id){
        if(!st.tried){st.score++}
        st.asked+=st.tried?(st.asked>=0&&st._cnt?0:0):0;
        asking=true;paint({[id]:'ok'});
        const first=!st.tried;st.asked++;
        $('mFb')&&($('mFb').textContent=(first?'Correct! ':'Found it. ')+st.target.name);
        $('mInfo').querySelector('.mut').textContent='Score: '+st.score+' / '+st.asked+' answered correctly on the first try';
        setTimeout(()=>{asking=false;ask()},900);
      }else{
        st.tried=true;const wrong=s.lm.find(x=>x.id===id);
        paint({[id]:'bad'});$('mFb').textContent='That is the '+(wrong?wrong.name:'something else')+'. Try again.';
      }
      return;
    }
    st.sel=id;paint();info();list();
  }
  function ui(){
    $('mPlanes').innerHTML=ORDER.map(p=>'<button data-p="'+(p[0]==='sag'?'sagittal':p[0])+'" aria-pressed="'+((p[0]==='sag'?'sagittal':p[0])===st.plane)+'">'+p[1]+'</button>').join('');
    $('mPlanes').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.plane=b.dataset.p;st.sel=null;st.target=null;render()});
    $('mSlices').innerHTML=st.plane==='sagittal'?[['sagL','Lateral (cuff view)'],['sagM','Medial (scapular Y)']].map(x=>'<button data-s="'+x[0]+'" aria-pressed="'+(x[0]===st.sag)+'">'+x[1]+'</button>').join(''):'';
    $('mSlices').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.sag=b.dataset.s;st.sel=null;st.target=null;render()});
    $('mLearn').setAttribute('aria-pressed',st.mode==='learn');$('mQuiz').setAttribute('aria-pressed',st.mode==='quiz');
    $('mNumL').style.display=st.mode==='learn'?'':'none';
    const s=cur();$('mOvL').style.display=s.over?'':'none';$('mOvT').textContent=s.over?'Show '+s.over.label.toLowerCase():'';
    $('mNote').textContent=s.title+'. '+s.note;
  }
  function render(){ui();figure();if(st.mode==='quiz'&&!st.target)ask();else info();list()}
  $('mLearn').onclick=()=>{st.mode='learn';st.target=null;render()};
  $('mQuiz').onclick=()=>{st.mode='quiz';st.sel=null;st.score=0;st.asked=0;st.last=null;st.target=null;render()};
  $('mNum').onchange=e=>{st.nums=e.target.checked;figure()};
  $('mOv').onchange=e=>{st.over=e.target.checked;figure()};
  render();
}
window.KWMRI={mount:mount};
})();
