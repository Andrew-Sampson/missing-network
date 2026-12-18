// The islands share the same pines and characters as the crossing.
module.exports = function networkArt({write, group:g, path:p, E:e, rep, bird, pine, gull}) {
  const navy='#102f49', teal='#008e89', deep='#066a73', coral='#f55740', rust='#ce3c2e',
    gold='#ffba36', honey='#ffdb78', snow='#f1fbfd', ice='#b8e1eb', sky='#dff3f6', white='#fff';
  const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const line=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const star=p(gold,'M0-10Q0 0 8 0Q0 0 0 10Q0 0-8 0Q0 0 0-10');
  const heart=p(coral,'M0 16C-5 10-20 2-17-9Q-13-20 0-11Q12-20 17-9C21 2 6 11 0 16');
  const floe=e(0,8,95,12,'#ddf3f5')+p('#68b4cc','M-92-5L92-6L84 7L51 15L-52 13L-84 7Z')+
    p('#9ed8e6','M-92-5L-37 0L-49 13L-84 7ZM3 2L62-3L51 15L-3 14Z')+
    p(snow,'M-92-5L-57-17L30-20L75-15L92-6L56 3L-26 5L-72 1Z')+
    e(0,-6,65,5,'#d3ebef')+line('M-92 13h23m108 7h26m14-5h12',ice,2.5);
  const island=(name,art)=>write('network-'+name,g(110,127,1,floe+art),'0 0 220 152');
  const roof=(c,d)=>p(c,'M-44-40L-37-62L24-65L45-40Z')+p(d,'M-37-62L-9-62L-27-40H-44Z')+
    p(white,'M-45-41L-38-65L25-68L46-40L26-56L-32-54L-39-41Z');
  const cabin=(wall,c,d)=>rect(-36,-42,72,42,1,wall)+roof(c,d)+rect(-25,-29,14,29,1,deep)+
    rect(4,-30,22,18,1,white)+rect(7,-27,16,12,1,gold)+line('M15-28v15',white,2);

  // The three friends have found each other.
  island('people',e(0,-53,54,54,sky)+g(0,-21,.59,bird(2))+
    g(-45,-7,.54,bird())+g(44,-6,.5,bird(1),-1));

  // A meeting hall with its doors open and a flag above the gable.
  island('organizations',g(-67,-4,.72,pine)+g(67,-6,.47,pine)+
    line('M0-74v-41',navy,3)+p(coral,'M1-115Q12-122 34-113L29-97Q14-105 1-99Z')+
    rect(-53,-52,106,46,1,'#ffe3a4')+rect(-53,-54,106,12,0,'#ffc566')+
    p(deep,'M-62-47V-55L0-89L62-55V-47Z')+p(teal,'M-62-47V-55L0-89V-47Z')+
    p(white,'M-64-55L-61-63L0-96L60-63L65-54L0-87Z')+
    e(0,-65,8,8,white)+e(0,-65,5,5,gold)+
    rect(-14,-40,28,34,1,white)+rect(-11,-37,22,31,1,navy)+
    p(teal,'M-11-37L-3-33V-6H-11ZM11-37L3-33V-6H11Z')+
    rep(2,i=>g(i?33:-33,-18,1,rect(-10,-21,20,21,1,white)+rect(-7,-18,14,15,1,gold)+line('M0-18V-3',white,2)))+
    rect(-20,-8,40,5,1,deep));

  // An outdoor place to meet.
  const bench=line('M-28-2v-40M28-2v-40M-38-15h76',navy,5)+
    rect(-37,-42,74,10,2,coral)+rect(-37,-29,74,9,2,coral)+rect(-41,-17,82,7,2,'#ed8b36');
  island('places',e(7,-72,38,38,'#ffe196')+g(-52,-6,1.05,pine)+g(-74,-5,.54,pine)+
    g(58,-8,1,line('M0 0v-65M-7-56H7M0-85v5',navy,5)+p(navy,'M-11-76L0-84L11-76L7-57H-7Z')+
    p(honey,'M-7-74H7L4-60H-4Z'))+g(6,-5,1,bench));

  // Different tools using the same invitation.
  const screen=rect(-71,-89,108,69,6,navy)+rect(-65,-83,96,57,2,white)+
    rect(-65,-83,96,11,1,teal)+rep(3,i=>e(-58+i*6,-78,1.7,1.7,white))+
    p('#b6e5e6','M-65-26V-35L-43-54L-28-43L-10-59L22-26Z')+
    e(-47,-61,6,6,gold)+p(navy,'M-22-22H-10L-7-11H-25Z')+rect(-37,-13,40,6,3,deep);
  const phone=rect(14,-83,51,80,8,navy)+rect(19,-78,41,69,4,snow)+
    rect(31,-80,17,6,3,navy)+rect(32,-17,15,3,1.5,navy)+
    g(39,-48,.73,heart)+rect(28,-29,23,4,2,teal);
  island('apps',e(0,-56,56,56,sky)+screen+phone+
    p(teal,'M-20-95Q-20-103-12-103H18Q26-103 26-95V-81Q26-73 18-73H2L-9-64V-73H-12Q-20-73-20-81Z')+
    rep(3,i=>e(-7+10*i,-88,2.7,2.7,white)));

  // A lighthouse broadcasts a signal while each island keeps its own records.
  const light = '<defs><linearGradient id="beam"><stop stop-color="#ffdb78" stop-opacity="0"/><stop offset="1" stop-color="#ffcf55" stop-opacity=".77"/></linearGradient></defs>'+
    p('url(#beam)','M-245-210L0-173V-154L-245-104Z')+g(0,0,1,p('url(#beam)','M-245-210L0-173V-154L-245-104Z'),-1)+
    e(16,-88,82,82,'#fff0bc')+e(16,-88,68,68,'#ffdc80')+
    p('#deeff4','M-211-21Q-103-37-30-25T201-20L167-10H-174Z')+
    g(-107,-140,.71,gull)+g(-78,-157,.45,gull)+g(90,-181,.56,gull)+
    e(0,-2,196,14,'#caedef')+g(0,-9,1.63,floe)+
    g(-95,-14,.78,pine)+g(-69,-14,.53,pine)+g(90,-16,.97,pine)+g(122,-14,.55,pine)+
    g(54,-15,.79,cabin('#fff4d5',coral,rust))+
    p('#f8fcf8','M-22-137H22L39-17H-39Z')+p('#badce2','M12-137H22L39-17H17Z')+
    p(coral,'M-23-133H23L27-104H-27ZM-31-76H31L35-48H-35Z')+
    p(rust,'M12-133H23L27-104H14ZM15-76H31L35-48H16Z')+
    rect(-41,-22,82,9,3,navy)+p(navy,'M-10-22V-33A10 10 0 0 1 10-33V-22Z')+
    rect(-5,-98,10,16,5,navy)+rect(-4,-95,5,10,2,honey)+
    line('M0-209v21',navy,4)+e(0,-210,4,4,gold)+p(navy,'M-28-177Q-27-193 0-199Q26-194 28-177Z')+
    rect(-24,-178,48,33,1,navy)+rect(-19,-174,38,28,1,gold)+e(0,-161,10,10,'#fff9ce')+
    rect(-32,-181,64,6,3,navy)+line('M-37-143v-10h74v10M-28-153v11M28-153v11',navy,3)+
    rect(-39,-145,78,9,3,navy)+g(-64,-111,.8,star)+g(58,-131,1,star)+
    line('M-189 8h34m-16 9h41m219 4h20m14-7h37m7-7h32',ice,3);
  write('network-light',g(250,222,1,light),'0 0 500 250');
};
