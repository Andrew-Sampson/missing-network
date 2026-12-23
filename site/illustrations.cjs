const fs=require('fs'), write=(n,body,v)=>fs.writeFileSync('assets/'+n+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+v+'">'+body+'</svg>\n')
const path=(f,d)=>'<path fill="'+f+'" d="'+d+'"/>', group=(x,y,s,g,flip=1)=>'<g transform="translate('+x+' '+y+') scale('+s*flip+' '+s+')">'+g+'</g>', E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>', rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
let seed=34562;const rnd=()=>((seed=seed*16807%2147483647)/2147483647),R=(n)=>Math.floor(n*rnd())
const navy='#102f49',a='#ffac31',white='#fffef9',teal='#008e89',red='#f55740'
function bird(style=0){
const c=[red,teal,'#ffb726'][style],d=['#cf382a','#006b71','#ec8d1b'][style]
return E(19,-4,20,6,'#eb881c')+E(-10,-4,21,7,a)+
path(navy,'M-39-90C-38-146 41-143 42-94C42-69 62-26 32-10C12 1-25 0-39-16C-55-32-40-64-39-90Z')+
path(white,'M-21-46C-17-58-5-69-5-85C-5-110 37-113 41-86C44-62 58-27 29-14C-1-2-34-18-21-46Z')+
path('#d5edf0','M-21-46Q-18-55-8-68Q-26-18 15-11Q-36-8-21-46')+
E(22,-89,5.3,6.3,navy)+E(23.5,-91,1.7,1.9,white)+E(12,-77,7.5,4.2,'#ffb699')+
path('#ee8125','M39-89Q54-87 64-80Q50-74 39-75Z')+path(a,'M39-89Q54-87 64-80L39-81Z')+
path('#0a243c','M-27-66Q-59-58-57-26Q-56-17-46-23Q-30-30-19-58Z')+
path('#173b58','M-28-66Q-51-61-56-28Q-44-28-20-61Z')+
(style===3?
E(-6,-141,17,14,'#8fa6b8')+path('#8fa6b8','M-38-104Q-37-141-2-141Q28-140 39-111Q18-128-4-126Q-26-122-38-104Z')+
'<g fill="none" stroke="'+a+'" stroke-width="3.4"><circle cx="22" cy="-89" r="11"/><path d="M11-91L-27-99M33-91L41-93"/></g>':style===0?
path(d,'M-37-67Q-46-59-80-49L-72-34Q-56-42-33-55Z')+
path(c,'M-36-64C-60-94-73-62-98-76L-94-55C-72-45-60-75-39-50Z')+
path('#ff9a6a','M-88-71L-83-53L-79-54L-84-71Z')+
path(d,'M-40-66Q-4-50 44-66L44-56Q4-41-43-56Z')+
path(c,'M-42-75Q-6-62 42-73Q47-74 46-59Q3-46-43-60Q-47-70-42-75') :
'<g transform="rotate(6 0 -112)">'+E(-8,-153,12,12,c)+path(c,'M-44-110Q-35-148-2-147Q29-147 41-111Z')+
path(d,'M-44-110Q-35-148-2-147Q-21-139-23-111Z')+
'<rect x="-48" y="-119" width="93" height="19" rx="8" fill="'+c+'"/>'+rep(11,i=>'<rect x="'+(-40+7.6*i)+'" y="-115" width="3" height="10" rx="1.5" fill="'+white+'" opacity=".55"/>')+'</g>')}
for(let i=0;i<3;i++)write(['poppy','pip','kit'][i],bird(i),i?'-61 -168 128 174':'-102 -135 170 142')
write('joan',bird(3),'-61 -168 128 174')
const chick=paint=>E(8,-3,10,4,a)+E(-9,-3,10,4,a)+path('#8ea5b6','M-24-30Q-38-22-33-8Q-27-7-20-16ZM22-32Q37-26 35-11Q28-9 20-18Z')+E(0,-25,25,24,'#a9bdcb')+E(4,-21,17,18,'#e4edf2')+
E(1,-55,19,17,navy)+E(7,-54,13,12,white)+E(8,-56,3.3,3.9,navy)+E(9,-57.3,1.1,1.2,white)+E(3,-48,4.4,2.6,'#ffc9b1')+path(a,'M17-56Q25-54 29-50Q23-46 17-49Z')+paint
write('chick',chick(''),'-40 -76 80 80')
write('chick-blue',chick(E(9,-22,6,4,'#2f9fd0')+E(-1,-13,4,3,'#2f9fd0')+E(-17,-34,5,4,'#2f9fd0')+E(12,-64,5,3,'#2f9fd0')),'-40 -76 80 80')
write('chick-red',chick(E(2,-25,5,4,red)+E(13,-15,5,3,red)+E(-15,-22,4,5,a)+E(-6,-66,6,3,red)),'-40 -76 80 80')
write('mark',bird(),'-94 -142 166 151')
let pine=path('#276577','M-3 0V-35H3V0Z')+path('#17797d','M0-90L-17-53L-10-55L-24-29L-16-31L-31-7H30L16-32L24-29L10-55L17-53Z')+path('#0b5368','M0-90V-7H30L16-32L24-29L10-55L17-53Z')+path(white,'M0-90L-14-60L-4-65L4-61L7-67L13-61ZM-10-55L-22-33L-11-38L-6-36L1-44L9-40L13-44L21-35L10-55L0-51Z')
let lib=path('#fffbec','M-73-76H73V0H-73Z')+path('#bdd9d7','M-73-76H73V-60H-73Z')+path('#1a5570','M-86-70V-79L0-126L86-79V-70ZM-80-5H80V2H-80Z')+path(white,'M-94-75L-90-84L0-134L90-84L94-75L0-125ZM-11-100Q-5-101 0-97Q4-101 11-100V-87Q6-88 0-85Q-5-88-11-87Z')+path('#24788e','M-17-53H17V-5H-17Z')+path('#ffd16e','M-13-49H-2V-17H-13ZM2-49H13V-17H2Z')+rep(2,i=>group(i?47:-47,-15,1,path('#ffcb68','M-14-37H14V0H-14Z')+'<path d="M0-37V0M-14-18H14" stroke="white" stroke-width="3"/>'))
write('library',lib,'-96 -136 192 141')
const cloud=path('#ffffff','M0 0Q-7-15 14-16C13-40 43-51 55-26Q78-33 83-14Q104-15 105 0Z')
const gull='<path d="M0 0Q11-2 18 6Q23-5 36-7" stroke="#326079" stroke-width="3.3" fill="none" stroke-linecap="round"/>'
const defs='<defs><linearGradient id="sky" x2=".9" y2=".25"><stop stop-color="#effafa"/><stop offset="1" stop-color="#caecf6"/></linearGradient><linearGradient id="water" x2=".05" y2="1"><stop stop-color="#8ddadd"/><stop offset="1" stop-color="#318fb6"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffbd4e"/><stop offset="1" stop-color="#ffdf84"/></linearGradient></defs>'
const peaks=(x,y,s)=>group(x,y,s,path('#b2dce8','M-242 246L-124 96L-102 105L0 0L94 112L114 102L230 246Z')+path('#8dc5d9','M0 0L-34 94L-13 92L-50 226L134 220L47 111L90 122Z')+path('#f7fdfc','M-80 82L0 0L85 102L34 72L32 87L0 55L-21 82L-36 66Z'))
let sea=defs+path('url(#sky)','M0 0H1440V780H0Z')+E(1088,279,109,109,'url(#sun)')+'<g opacity=".8">'+group(744,246,.95,cloud)+group(1150,199,1.4,cloud)+group(1265,199,.69,cloud)+group(953,298,.65,cloud)+group(145,602,.75,cloud)+'</g>'+group(913,185,1,gull)+group(961,156,.7,gull)+group(945,213,.57,gull)+
peaks(998,309,.69)+peaks(796,264,.96)+peaks(1394,215,1.19)+peaks(1286,280,.83)+
path('#84c0cf','M580 508Q720 381 809 395T978 410Q1110 346 1190 378T1440 302V535Z')+
path('#599eae','M680 480Q800 402 948 438Q1030 411 1097 417L1240 373L1440 371V510Z')+
path('#f6fcff','M481 547Q703 467 834 480L1206 455L1440 440V600H514Z')+
path('url(#water)','M480 578Q610 484 915 485L1052 464H1440V780H0Z')+
path('#4094a1','M990 467Q1223 424 1440 453V498Z')+
rep(13,i=>group(1015+i*35,459-R(12),.27+rnd()*.42,pine))+
group(1298,337,.85,lib)+group(1220,358,.69,pine)+group(1395,351,.95,pine)+
path('#f4fcff','M1080 454Q1179 341 1294 335T1440 362V488Z')+
rep(75,i=>{let y=484+R(285),x=670+R(770);return E(x,y,4+R(44),.6+rnd()*1.9,['#b6eeec','#ebffff','#5fbaca','#6ccdd4'][R(4)])})+
path('#519cb8','M1054 531L1116 508L1440 491V612L1200 592L1074 566Z')+
path('#9bd6e8','M1054 531L1189 553L1142 579L1074 566ZM1190 553L1288 565L1256 597L1172 586ZM1288 565L1440 560V614L1400 605Z')+
path(white,'M1054 531L1116 492L1282 473L1440 459V558L1290 568L1190 559Z')+
E(1155,519,67,10,'#cee8ec')+E(1313,531,71,12,'#c0dee8')+group(1153,518,.88,bird(2),-1)+group(1310,532,1.11,bird(1),-1)+
path('#5baac6','M0 594L757 562L1014 611L978 682L790 741L506 680H0Z')+
path('#a3dbe9','M1014 611L978 682L915 702L934 652ZM934 652L790 741L724 725L719 665ZM719 665L550 711L480 632Z')+
path('#ecf8fa','M0 545Q342 526 595 540L708 580H0Z')+path(white,'M0 548Q285 552 692 539L884 551L1014 611L927 653L717 691L530 649L0 712Z')+
E(853,581,110,18,'#bedde6')+
rep(8,i=>group(532+i*31,615+Math.round(16*Math.sin(i*.48))-i*5+(i%2?9:-6),1,'<ellipse rx="10" ry="5" fill="#94c3d4" transform="rotate('+(i%2?-14:6)+')"/>'))+
group(855,581,1.73,bird())+
path('#c5e4ef','M0 623Q230 601 410 675T817 725Q973 699 1046 741L1440 718V780H0Z')+
path('#e4f5fa','M0 646Q246 612 387 695Q565 788 953 725Q1240 655 1440 691V780H0Z')+
path('#ffffff','M0 652C328 624 446 784 806 745S1190 652 1440 677V780H0Z')
write('the-crossing',sea,'0 0 1440 780')
let table=path('#e49b49','M-130 0H130V15H-130ZM-115 15V91H-102V15ZM115 15V91H102V15Z')+path('#ffcd78','M-130 0L-94-49H94L130 0Z')+path('white','M-71-10L-44-38H36L70-10Z')+E(-15,-24,8,6,a)+path(teal,'M-33-14L2-30L31-14Z')+path(red,'M65-17L61-44H88L84-17Z')+'<path stroke="'+navy+'" d="M70-44L63-72M79-44L87-73" stroke-width="4"/>'+E(63,-71,4,8,teal)+E(87,-76,4,7,red)
write('table',table,'-134 -86 268 180')
write('art-morning',E(280,140,117,117,'#ffcf66')+group(34,111,.83,cloud)+group(402,96,1,cloud)+group(276,197,1.09,lib)+group(166,188,.89,pine)+group(400,194,1.1,pine)+E(280,248,256,67,'#fff')+E(280,275,205,28,'#b8dfe7')+group(242,219,.91,bird(2))+group(275,236,.92,table)+group(125,270,.92,bird())+group(421,274,.84,bird(1),-1),'0 0 550 330')
const night={wall:'#46548e',side:'#3a4780',roof:'#7c3c62',snow:'#d5e2f8',ice:'#9fb8e2',edge:'#6583c1',deep:'#304f94'}
const iceberg=path(night.deep,'M-184-6L188-8 172 24 118 46-46 52-146 36Z')+path(night.edge,'M-184-6L-146 36-46 52-38 32ZM60 34L186-8 172 24 118 46Z')+path(night.ice,'M-184-6-118-48 38-58 150-42 188-8 112 24-40 33-142 18Z')
const cottage=inside=>path(night.wall,'M-82-122H86V-8H-82Z')+path(night.side,'M58-122H86V-8H58Z')+path(night.roof,'M44-206H66V-150H44ZM-106-110-70-184H74L110-110Z')+path(night.snow,'M40-212H70V-200H40ZM-73-190H77L92-159Q80-146 66-155T36-152 6-146-26-155-54-147-88-158ZM-112-118Q-108-124-100-121H104Q114-123 117-116V-107H-112Z')+path('#2a3568','M40-78H74V-8H40Z')+path('#c4d2ee','M-66-98H22V-28H-66Z')+path('#ffcf6b','M-60-92H16V-34H-60Z')+inside+path('#c4d2ee','M-72-32H28V-25H-72Z')
const glow=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#lamp)"/>'
const reader='<g clip-path="url(#pane)">'+path('#f3b04b','M-60-40H16V-34H-60Z')+path('#fff4d5','M-54-86H-36V-70H-54Z')+path('#8ddadd','M-52-84H-38V-72H-52Z')+group(-11.2,-27.4,.494,bird())+'<rect x="4" y="-51" width="10" height="17" rx="2" fill="#effcff" stroke="#102f49" stroke-width="1.4" transform="rotate(12 9 -43)"/></g>'
const afar=(x,y,s)=>group(x,y,s,glow(-22,-62,170)+iceberg+cottage(''))
write('tonight','<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0b1437"/><stop offset="1" stop-color="#33458f"/></linearGradient><linearGradient id="deep" x2="0" y2="1"><stop stop-color="#34569f"/><stop offset=".75" stop-color="#0a1540"/></linearGradient><radialGradient id="lamp"><stop stop-color="#ffcf66" stop-opacity=".62"/><stop offset=".45" stop-color="#ffc257" stop-opacity=".2"/><stop offset="1" stop-color="#ffc257" stop-opacity="0"/></radialGradient><clipPath id="pane"><path d="M-60-92H16V-34H-60Z"/></clipPath></defs>'+
path('url(#dusk)','M0 0H1100V150H0Z')+E(930,58,30,30,'#fff3c4')+path('#1d2c66','M0 150V122L120 92 230 126 370 86 520 128 690 96 850 124 980 90 1100 118V150Z')+path('url(#deep)','M0 148H1100V560H0Z')+
rep(46,i=>'<path d="M'+R(1080)+' '+(166+R(380))+'h'+(8+R(44))+'" stroke="#6f93d8" stroke-width="2" stroke-linecap="round" opacity=".5"/>')+
afar(505,212,.24)+afar(1010,226,.27)+group(770,206,.5,glow(0,-50,120)+group(0,8,1,'<g transform="scale(.62 .5)">'+iceberg+'</g>')+lib)+
group(255,470,1.62,glow(-22,-62,170)+iceberg+path('#ffd986" opacity=".55','M-58-8H14L58 22-86 24Z')+cottage(reader)),'0 0 1100 560')
require('./network-art.cjs')({write,group,path,E,rep,bird,pine,gull})
