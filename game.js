(()=>{
  const root=document.getElementById('or-v3');if(root.dataset.ready)return;root.dataset.ready='1';
  const $=s=>root.querySelector(s),cv=$('#v3-canvas'),ctx=cv.getContext('2d'),W=900,H=500;
  const departments=[
    {name:'FRUIT & VEG',emoji:'🍎',target:8,world:1900,bg:'#a9dfed',floor:'#66964d',ice:false},
    {name:'THE BAKERY',emoji:'🥖',target:10,world:2050,bg:'#f3d9a8',floor:'#ad7b46',ice:false},
    {name:'DEEP FREEZE',emoji:'❄️',target:12,world:2250,bg:'#b4e3f4',floor:'#80a9bc',ice:true}
  ];
  let lv,score,lives,p,platforms,collectibles,staff,carts,cam,state,keys,frame,inv,exit,boss,bossFlat,particles,notice,noticeTimer,stun,ouch,atDoor;
  const VERSION='0.6';
  let audio=null,musicOn=true,musicTimer=0,note=0;
  const musicNotes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23,261.63,329.63,392,523.25,440,392,329.63,293.66];
  function audioStart(){
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume();
      if(musicOn&&!musicTimer)musicTimer=setInterval(playMusic,280);
    }catch(e){}
  }
  function tone(freq,duration=.12,type='square',volume=.035){
    if(!audio)return;
    const o=audio.createOscillator(),g=audio.createGain();
    o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
    o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);
  }
  function playMusic(){if(!audio||audio.state!=='running'||!musicOn)return;const f=musicNotes[note++%musicNotes.length];tone(f,.2,'square',.012);if(note%4===0)tone(f/2,.22,'triangle',.012);}
  function sound(s){
    if(!audio)return;
    if(s==='collect'){tone(660,.09);setTimeout(()=>tone(880,.12),65);}
    if(s==='jump')tone(290,.1,'square',.025);
    if(s==='hit'){tone(125,.2,'sawtooth',.05);}
    if(s==='wrong'){tone(180,.14,'sawtooth',.05);setTimeout(()=>tone(130,.24,'sawtooth',.05),150);}
    if(s==='stomp'){tone(180,.1,'triangle',.04);}
    if(s==='boss'){tone(100,.3,'sawtooth',.04);}
    if(s==='win'){tone(523,.2);setTimeout(()=>tone(659,.2),130);setTimeout(()=>tone(784,.35),260);}
  }
  // A high, quick "Ouch!" using the browser's built-in speech voice.
  function yell(){
    if(!window.speechSynthesis)return;
    const u=new SpeechSynthesisUtterance('Ouch!');u.lang='en-US';u.pitch=1.9;u.rate=1.3;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }
  function say(s){notice=s;noticeTimer=150;$('#v3-info').textContent=s;}
  function makeLevel(n){
    lv=n;let d=departments[n];p={x:45,y:365,w:29,h:39,vx:0,vy:0,ground:false,face:1};
    platforms=[{x:0,y:450,w:d.world,h:60}];
    // Seeded, varied platform routes with controlled jump distances.
    let seed=9137+n*7919;
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    let px=125,py=350,index=0;
    while(px<d.world-170){
      const width=118+Math.floor(rand()*76),gap=62+Math.floor(rand()*76);
      py=Math.max(265,Math.min(375,py+Math.floor(rand()*121)-60));
      platforms.push({x:px,y:py,w:width,h:16,ice:n===2||n===1&&index%4===2,conveyor:n===1&&index%5===3});
      px+=width+gap;index++;
    }
    for(let i=1;i<platforms.length-1;i++){
      if(rand()<.42){
        const base=platforms[i],side=rand()<.5?-1:1;
        const sx=base.x+(side<0?-105:base.w+42);
        if(sx>30&&sx<d.world-130&&!platforms.some(q=>q!==base&&Math.abs(q.x-sx)<90))
          platforms.push({x:sx,y:Math.max(270,Math.min(385,base.y+(rand()-.5)*95)),w:82+Math.floor(rand()*48),h:14,ice:n===2,conveyor:false,small:true});
      }
    }
    platforms.sort((a,b)=>a.x-b.x);
    let xs=n===0?[100,210,355,480,620,760,890,1030,1170,1320,1450,1610,1760]:
      n===1?[100,230,370,510,660,800,930,1070,1210,1350,1500,1650,1800,1940]:
      [100,220,360,500,640,780,920,1060,1200,1350,1500,1650,1800,1990];
    collectibles=xs.map((x,i)=>({x,y:[405,260,315,390][i%4],got:false,bob:i,kind:n===0?['🍊','🍎','🍌','🍐'][i%4]:n===1?['🥖','🥐','🍞','🥨'][i%4]:['🍊','🧊','🍊'][i%3]}));
    staff=[];
    // Fewer floor enemies; some employees now patrol elevated platforms.
    const enemyCount=3+n;
    for(let i=0;i<enemyCount;i++){
      let x=300+i*(d.world-500)/Math.max(1,enemyCount-1),type=i%3;
      staff.push({x,y:408,baseY:408,w:32,h:42,min:x-75,max:x+85,dir:i%2?1:-1,type,speed:1.25+(i%3)*.3,alive:true,phase:i*2,platform:false});
    }
    const elevated=platforms.filter(q=>q.y<425&&q.w>95);
    elevated.forEach((pl,i)=>{
      if(i%2===0||rand()<.35){
        const x=pl.x+Math.min(pl.w-38,Math.max(8,pl.w*.5-16));
        staff.push({x,y:pl.y-42,baseY:pl.y-42,w:32,h:42,min:pl.x+3,max:pl.x+pl.w-35,dir:i%2?1:-1,type:i%3===0?2:0,speed:.75+rand()*.65,alive:true,phase:i*2.7,platform:true});
      }
    });
    carts=[];
    for(let i=0;i<3+n;i++){
      let x=450+i*450;
      if(x<d.world-100)carts.push({x,y:418,w:54,h:30,min:x-100,max:x+110,dir:i%2?1:-1,speed:1.3+i*.3});
    }
    exit={x:d.world-75};
    boss=n===2?{x:d.world-330,y:368,w:90,h:82,hp:6,max:6,dir:-1,phase:0,hit:0}:null;
    cam=0;inv=0;stun=0;ouch=0;atDoor=false;particles=[];bossFlat=null;frame=0;state='playing';keys={};say(d.name+'! Collect '+d.target+' items to reach the exit.');
    updateHud();draw();
  }
  // Level select is a testing aid. Set to false to remove it from a final version.
  const LEVEL_SELECT=true;
  let startLevel=0;
  function start(n=startLevel){
    startLevel=n;score=0;lives=3;showScreen(null);
    $('#v3-pause').textContent='Ⅱ Pause';makeLevel(n);
  }
  // id of the menu to show on the title screen, or null to hide the title screen.
  function showScreen(id){
    const open=id!==null;
    $('#v3-title').hidden=!open;root.classList.toggle('on-title',open);
    for(const m of root.querySelectorAll('.menu'))m.hidden=m.id!==id;
    if(open){state='title';keys={};$('#'+id+' button').focus({preventScroll:true});}
  }
  function drawPlayer(x,y,face){
      R(x+7,y,17,15,'#edc092');R(x+3,y+15,25,22,'#3079bf');
      R(x+4,y+35,9,6,'#354362');R(x+20,y+35,9,6,'#354362');
      R(x+(face>0?19:8),y+5,4,4,'#222');R(x+7,y-7,18,7,'#e7a323');
  }
  // labels: show the boss name and health bar (used in the game, not on the title screen)
  function drawBoss(b,labels){
      R(b.x+14,b.y+12,62,66,b.hit>0?'#fff':'#303e55');
      R(b.x+22,b.y-8,48,27,'#e7b28b');
      R(b.x+17,b.y-14,58,14,'#242d40');R(b.x+26,b.y-23,42,12,'#d4a12d');
      // angry eyebrows
      R(b.x+27,b.y+1,13,4,'#35231e');R(b.x+52,b.y+1,13,4,'#35231e');
      R(b.x+30,b.y+7,7,7,'#fff');R(b.x+55,b.y+7,7,7,'#fff');
      R(b.x+33,b.y+9,4,4,'#222');R(b.x+57,b.y+9,4,4,'#222');
      R(b.x+39,b.y+19,17,3,'#713c35');
      R(b.x+37,b.y+31,18,23,'#f1f1ec');T('MANAGER',b.x+45,b.y+45,7,'#222');
      R(b.x+2,b.y+31,14,32,'#303e55');R(b.x+74,b.y+31,14,32,'#303e55');
      R(b.x+23,b.y+76,17,7,'#242d40');R(b.x+55,b.y+76,17,7,'#242d40');
      if(!labels)return;
      T('THE BOSS',b.x+45,b.y-30,12,'#a12f2f');
      R(b.x-2,b.y-43,94,8,'#343434');R(b.x-2,b.y-43,94*b.hp/b.max,8,'#ed4141');
      T('BOSS HEALTH',b.x+45,b.y-48,9,'#9d2b2b');
  }
  function drawTitle(){
    // Sky-blue wall, striped awning and shelves full of groceries.
    R(0,0,W,H,'#bfe6ef');
    for(let x=0;x<W;x+=60){R(x,0,30,42,'#e7731d');R(x+30,0,30,42,'#fff4df');}
    for(const side of [20,650]){
      R(side,90,230,330,'#8a5a36');
      ['🍎','🍌','🥖','🧀'].forEach((food,row)=>{
        R(side+8,98+row*80,214,66,'#f2dfbd');
        for(let i=0;i<5;i++)T(food,side+30+i*43,150+row*80,30);
      });
    }
    for(let x=0;x<W;x+=60)for(let y=420;y<H;y+=40)R(x,y,60,40,(x/60+(y-420)/40)%2?'#d9d4c7':'#f1ede2');
    T('ORANGE RUSH',W/2+4,124,58,'#7a3a0a');T('ORANGE RUSH',W/2,120,58,'#f28a13');
    T('A supermarket dash',W/2,155,18,'#283a43');
    // The manager chases the shopper across the shop, over and over.
    const t=performance.now()/1000,x=(t*150)%(W+260)-60,hop=Math.abs(Math.sin(t*9))*7;
    drawPlayer(x,442-hop,1);
    ctx.fillStyle='#f28a13';ctx.beginPath();ctx.arc(x+34,460-hop,10,0,7);ctx.fill();
    drawBoss({x:x-150,y:400-Math.abs(Math.sin(t*7))*5,hit:0},false);
    T('COME BACK!',x-105,364,14,'#a12f2f');
  }
  function updateHud(){
    $('#v3-dept').textContent=departments[lv].emoji+' '+departments[lv].name;
    $('#v3-score').textContent='SCORE '+score;
    $('#v3-life').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);
    $('#v3-count').textContent=(lv===0?'🍊':lv===1?'🥖':'❄️')+' '+collectibles.filter(o=>o.got).length+'/'+departments[lv].target;
  }
  function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  function jump(){if(state==='playing'&&p.ground&&stun===0){p.vy=-12.5;p.ground=false;sound('jump');audioStart();}}
  function burst(x,y,col){for(let i=0;i<9;i++)particles.push({x,y,vx:(Math.random()-.5)*5,vy:(Math.random()-.7)*5,t:25,col});}
  function hurt(source){
    if(inv>0||state!=='playing')return;
    lives--;inv=95;
    // Short hop away from whatever hit us; the player moves there smoothly.
    const away=source&&p.x+p.w/2>source.x+source.w/2?1:-1;
    stun=14;p.vx=away*4.5;p.vy=-6;p.ground=false;sound('hit');yell();ouch=50;updateHud();
    if(lives<=0){state='lost';say('The manager has caught you!');}
    else say('Ouch! Watch out!');
  }
  function update(){
    if(state!=='playing')return;frame++;
    const d=departments[lv],oldY=p.y,dir=stun>0?0:(keys.right?1:0)-(keys.left?1:0);
    const acceleration=d.ice?.22:.75,friction=d.ice?.985:.78,maxSpeed=d.ice?5.8:4.5;
    if(stun>0)stun--;else if(dir)p.vx+=dir*acceleration;else p.vx*=friction;
    p.vx=Math.max(-maxSpeed,Math.min(maxSpeed,p.vx));
    if(Math.abs(p.vx)<.08)p.vx=0;
    if(dir)p.face=dir;
    p.x=Math.max(0,Math.min(d.world-p.w,p.x+p.vx));
    p.vy=Math.min(13,p.vy+.57);p.y+=p.vy;p.ground=false;
    for(const pl of platforms){
      if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&oldY+p.h<=pl.y+3&&p.y+p.h>=pl.y&&p.vy>=0){
        p.y=pl.y-p.h;p.vy=0;p.ground=true;
        if(pl.conveyor)p.x+=2;
      }
    }
    if(p.y>H+30)hurt();
    if(inv>0)inv--;
    if(ouch>0)ouch--;
    for(const o of collectibles)if(!o.got&&Math.abs(p.x+14-o.x)<24&&Math.abs(p.y+19-o.y)<24){
      o.got=true;score+=100;sound('collect');burst(o.x,o.y,'#ffb22e');say('Collected '+o.kind+'! +100');updateHud();
    }
    for(const e of staff)if(e.alive){
      e.phase+=.025;
      if(e.type===0){e.x+=e.dir*e.speed;if(e.x<e.min||e.x>e.max)e.dir*=-1;}
      if(e.type===1&&!e.platform){e.x+=Math.sign(p.x-e.x)*e.speed*.65;if(Math.abs(p.x-e.x)>170)e.x+=e.dir*.5;}
      if(e.type===2){e.x+=e.dir*e.speed*(e.platform?1.35:1.7);if(e.x<e.min||e.x>e.max)e.dir*=-1;}
      e.x=Math.max(e.min,Math.min(e.max,e.x));
      e.y=e.baseY+(e.type===2?Math.sin(e.phase)*3:0);
      if(hit(p,e)){
        if(p.vy>1&&oldY+p.h<e.y+19){e.alive=false;e.flat=100;p.vy=-8;score+=250;sound('stomp');say('Employee defeated! +250');}
        else hurt(e);
      }
    }
    // Defeated employees lie flat for a while, then disappear.
    for(const e of staff)if(!e.alive&&e.flat>0)e.flat--;
    if(bossFlat&&--bossFlat.t<=0)bossFlat=null;
    for(const q of carts){
      q.x+=q.dir*q.speed;
      if(q.x<q.min||q.x>q.max)q.dir*=-1;
      if(hit(p,q))hurt(q);
    }
    if(boss){
      const b=boss;b.phase++;
      b.x+=b.dir*(1.3+Math.sin(b.phase*.03)*.9);
      if(b.x<departments[lv].world-490||b.x>departments[lv].world-130)b.dir*=-1;
      if(b.hit>0)b.hit--;
      if(hit(p,b)){
        if(p.vy>1&&oldY+p.h<b.y+25){
          // Landing on top always bounces; it only damages once the cooldown is over.
          p.y=b.y-p.h;p.vy=-11;
          if(b.hit===0){
            b.hp--;b.hit=55;score+=500;sound('boss');
            if(b.hp<=0){boss=null;bossFlat={x:b.x,y:b.y,t:240};score+=1500;sound('stomp');say('MANAGER DEFEATED! +1500');}
            else{burst(b.x+40,b.y,'#ffcb48');say('MANAGER HIT! '+b.hp+' health remaining!');}
          }
        }else hurt(b);
      }
    }
    let count=collectibles.filter(o=>o.got).length;
    // "At the door" ends only after stepping clearly away, so the buzzer cannot stutter.
    const missing=departments[lv].target-count;
    if(p.x>exit.x-20){
      if(!atDoor&&missing>0)sound('wrong');
      atDoor=true;
    }else if(p.x<exit.x-40)atDoor=false;
    if(p.x>exit.x-20&&count>=departments[lv].target&&!boss){
      if(lv<2){score+=500;lives=3;sound('win');makeLevel(lv+1);say('Department cleared! +500. Health fully restored! On to the next!');}
      else{state='won';score+=2000;sound('win');say('You escaped with the shopping! LEGENDARY!');}
    }
    cam=Math.max(0,Math.min(d.world-W,p.x-W*.36));
    particles=particles.filter(q=>q.t-->0);
    particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.12;});
    updateHud();
  }
  function R(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function T(t,x,y,size=16,col='#283a43'){ctx.fillStyle=col;ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillText(t,x,y);}
  function draw(){
    if(state==='title'){drawTitle();return;}
    const d=departments[lv];ctx.clearRect(0,0,W,H);R(0,0,W,H,d.bg);
    ctx.save();ctx.translate(-Math.floor(cam),0);
    // Department-specific scenery
    for(let x=0;x<d.world;x+=220){
      if(lv===0){
        R(x+5,95,170,92,'#e5e9c6');R(x+10,185,160,8,'#97663d');
        for(let j=0;j<4;j++){R(x+18+j*37,115,26,54,['#e7a12d','#5ba957','#e45f4d','#a9c45a'][j]);}
        T(['APPLES','CITRUS','BANANAS','PEARS'][Math.floor(x/220)%4],x+90,85,11,'#40634a');
      }else if(lv===1){
        R(x+5,100,170,86,'#e7c89b');R(x+12,180,156,9,'#895638');
        T('FRESH BAKED',x+90,132,15,'#75401f');
        for(let j=0;j<3;j++){R(x+23+j*43,150,30,24,'#c68b4c');R(x+26+j*43,146,23,10,'#edc88a');}
      }else{
        R(x+5,92,170,95,'#d4f0f9');R(x+10,185,160,8,'#679bb4');
        for(let j=0;j<3;j++){R(x+20+j*45,110,30,65,'#a4d6eb');R(x+24+j*45,115,22,12,'#effcff');}
        T('FROZEN',x+90,84,12,'#377b9e');
      }
    }
    R(0,450,d.world,60,d.floor);
    for(let x=0;x<d.world;x+=35)R(x,450,17,5,lv===2?'#d7f4ff':'#d7c58b');
    for(const pl of platforms.slice(1)){
      R(pl.x,pl.y,pl.w,pl.h,pl.ice?'#b9edf8':pl.conveyor?'#b2a8a0':'#98633c');
      R(pl.x,pl.y,pl.w,5,pl.ice?'#f0ffff':pl.conveyor?'#e4b46a':'#70a74d');
      if(pl.ice)for(let x=pl.x+15;x<pl.x+pl.w;x+=45)R(x,pl.y+8,18,2,'#fff');
      if(pl.conveyor)for(let x=pl.x+12;x<pl.x+pl.w;x+=30)T('»',x,pl.y+13,11,'#6b5544');
    }
    // Department collectibles
    for(const o of collectibles)if(!o.got){
      let y=o.y+Math.sin(frame*.08+o.bob)*4;
      if(lv===2){R(o.x-11,y-11,23,23,'#dffaff');T('❄',o.x,y+6,18,'#4e9bb8');}
      else{ctx.fillStyle=lv===0?'#f28a13':'#c58a43';ctx.beginPath();ctx.ellipse(o.x,y,12,10,0,0,7);ctx.fill();T(lv===0?'●':o.kind,o.x,y+5,13,'#fff');}
    }
    // Shopping carts with department-specific contents
    for(const q of carts){
      R(q.x,q.y,42,18,'#9babb4');R(q.x+5,q.y+4,32,3,'#e9f1f2');
      ctx.strokeStyle='#465e72';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.x+5,q.y+17);ctx.lineTo(q.x+52,q.y-7);ctx.stroke();
      ctx.fillStyle='#283c4c';ctx.beginPath();ctx.arc(q.x+10,q.y+28,5,0,7);ctx.arc(q.x+42,q.y+28,5,0,7);ctx.fill();
      T(lv===0?'🍎':lv===1?'🥖':'🧊',q.x+21,q.y-3,13);
    }
    // Employees, each with a distinct job
    for(const e of staff)if(e.alive){
      const clothes=lv===0?'#e5a21d':lv===1?'#bd6338':'#3b83ad';
      R(e.x+7,e.y,19,16,'#e6b486');R(e.x+3,e.y+15,26,23,clothes);
      R(e.x+5,e.y+37,9,6,'#354362');R(e.x+19,e.y+37,9,6,'#354362');
      R(e.x+11,e.y+6,3,3,'#242424');R(e.x+20,e.y+6,3,3,'#242424');
      R(e.x+9,e.y+21,15,7,'#fff');T(e.platform?'GUARD':'STAFF',e.x+16,e.y+27,6,'#333');
      if(e.type===1)T('!',e.x+16,e.y-5,14,'#bd3333');
      if(e.type===2)T('★',e.x+16,e.y-5,13,'#fff');
    }
    // Defeated employees: flattened like a pancake, with dizzy stars.
    for(const e of staff)if(!e.alive&&e.flat>0){
      if(e.flat<20&&Math.floor(e.flat/3)%2===0)continue; // blink out at the end
      const clothes=lv===0?'#e5a21d':lv===1?'#bd6338':'#3b83ad',fy=e.y+34,t=frame*.12;
      R(e.x-4,fy+3,40,6,clothes);R(e.x+2,fy-1,28,5,'#e6b486');
      R(e.x-7,fy+5,7,4,'#354362');R(e.x+33,fy+5,7,4,'#354362');
      T('x',e.x+11,fy+3,8,'#242424');T('x',e.x+21,fy+3,8,'#242424');
      for(let k=0;k<3;k++){const a=t+k*2.09;T('★',e.x+16+Math.cos(a)*16,fy-8+Math.sin(a)*4,11,'#ffcb48');}
    }
    if(boss)drawBoss(boss,true);
    // Defeated manager: a giant pancake with big dizzy stars.
    if(bossFlat&&!(bossFlat.t<30&&Math.floor(bossFlat.t/4)%2===0)){
      const b=bossFlat,fy=b.y+66,t=frame*.1;
      R(b.x-25,fy+5,140,12,'#303e55');R(b.x-5,fy-2,100,9,'#e7b28b');
      R(b.x+5,fy-8,80,7,'#242d40');R(b.x+18,fy-13,54,6,'#d4a12d');
      R(b.x-38,fy+9,15,7,'#242d40');R(b.x+113,fy+9,15,7,'#242d40');
      T('x',b.x+30,fy+6,12,'#242424');T('x',b.x+60,fy+6,12,'#242424');
      R(b.x+28,fy+9,34,7,'#f1f1ec');T('MANAGER',b.x+45,fy+15,6,'#222');
      for(let k=0;k<5;k++){const a=t+k*1.257;T('★',b.x+45+Math.cos(a)*48,fy-26+Math.sin(a)*8,18,'#ffcb48');}
    }
    // Exit
    R(exit.x,360,52,90,'#3c7447');R(exit.x+7,370,38,80,'#c9dfbd');T('EXIT',exit.x+26,350,12);
    if(inv===0||Math.floor(frame/5)%2===0)drawPlayer(p.x,p.y,p.face);
    for(const q of particles){R(q.x,q.y,5,5,q.col);}
    const missing=d.target-collectibles.filter(o=>o.got).length;
    if(atDoor&&missing>0){
      R(exit.x-190,300,240,34,'#fff4df');
      T('Missing '+missing+(missing===1?' grocery!':' groceries!'),exit.x-70,322,15,'#a12f2f');
    }
    if(ouch>0){R(p.x-18,p.y-42,66,26,'#fff');R(p.x+11,p.y-16,8,6,'#fff');T('OUCH!',p.x+15,p.y-24,16,'#a12f2f');}
    ctx.restore();
    if(state==='paused'||state==='won'||state==='lost'){
      R(0,0,W,H,'rgba(15,27,42,.78)');
      T(state==='won'?'SUPERMARKET LEGEND!':state==='lost'?'CAUGHT BY THE MANAGER':'PAUSED',W/2,210,32,'#fff');
      T(state==='won'?'ALL DEPARTMENTS CLEARED!':state==='lost'?'Better luck next shopping trip!':'Press P to resume',W/2,250,16,'#ffdf9a');
      T('FINAL SCORE: '+score,W/2,295,20,'#fff');
    }
    if(state==='playing'&&noticeTimer>0){R(230,12,440,30,'rgba(20,35,45,.8)');T(notice,W/2,32,12,'#fff');}
  }
  function togglePause(){if(state==='playing'){state='paused';$('#v3-pause').textContent='▶ Resume';}else if(state==='paused'){state='playing';$('#v3-pause').textContent='Ⅱ Pause';audioStart();}}
  function bind(id,k){const b=$('#'+id);b.addEventListener('pointerdown',e=>{e.preventDefault();audioStart();keys[k]=true;if(k==='jump')jump();});for(const ev of ['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>keys[k]=false);}
  bind('v3-left','left');bind('v3-right','right');bind('v3-jump','jump');
  $('#v3-pause').addEventListener('click',()=>{audioStart();togglePause();});
  $('#v3-reset').addEventListener('click',()=>{audioStart();start();});
  $('#v3-menu').addEventListener('click',()=>{audioStart();showScreen('menu-main');});
  $('#menu-start').addEventListener('click',()=>{audioStart();start(0);});
  for(const b of root.querySelectorAll('[data-open]'))b.addEventListener('click',()=>{audioStart();showScreen(b.dataset.open);});
  for(const b of root.querySelectorAll('[data-level]'))b.addEventListener('click',()=>{audioStart();start(Number(b.dataset.level));});
  $('#menu-levelselect').hidden=!LEVEL_SELECT;
  $('#v3-version').textContent='v'+VERSION;
  $('#v3-music').addEventListener('click',()=>{
    audioStart();musicOn=!musicOn;
    $('#v3-music').textContent='♫ Music: '+(musicOn?'ON':'OFF');
    if(musicOn){if(!musicTimer)musicTimer=setInterval(playMusic,280);}else{clearInterval(musicTimer);musicTimer=0;}
  });
  window.addEventListener('keydown',e=>{
    if(state==='title'){
      audioStart();
      // Up / Down moves between menu buttons; Enter or Space presses one.
      const step=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
      if(step){
        const list=[...root.querySelectorAll('.menu:not([hidden]) button:not([hidden])')];
        e.preventDefault();
        list[(list.indexOf(document.activeElement)+step+list.length)%list.length].focus();
      }
      if(e.key==='Escape')showScreen('menu-main');
      return;
    }
    if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();
    audioStart();
    if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;
    if(e.key==='ArrowRight'||e.key==='d')keys.right=true;
    if(['ArrowUp',' ','w'].includes(e.key)){if(!keys.jump)jump();keys.jump=true;}
    if(e.key.toLowerCase()==='p')togglePause();
    if(e.key==='Enter'&&(state==='won'||state==='lost'))start();
  });
  window.addEventListener('keyup',e=>{
    if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;
    if(e.key==='ArrowRight'||e.key==='d')keys.right=false;
    if(['ArrowUp',' ','w'].includes(e.key))keys.jump=false;
  });
  // The game always advances 60 steps per second, whatever the screen's refresh rate.
  const STEP=1000/60;
  let last=null,pending=0;
  function loop(now){
    if(!root.isConnected){if(musicTimer)clearInterval(musicTimer);return;}
    // Cap long gaps (such as a hidden tab) so the game does not race to catch up.
    pending+=last===null?STEP:Math.min(100,now-last);last=now;
    // The 1 ms margin absorbs small timing wobbles, e.g. on 59.94 Hz screens.
    while(pending>=STEP-1){
      if(state==='playing'){update();if(noticeTimer>0)noticeTimer--;}
      pending-=STEP;
    }
    draw();requestAnimationFrame(loop);
  }
  makeLevel(0);showScreen('menu-main');requestAnimationFrame(loop);
})();
