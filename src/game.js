export const W=640,H=640,ROAD_L=160,ROAD_R=480,LANES=[200,280,360,440],PLAYER_Y=510;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-4&&Math.abs(a.y-b.y)<(a.h+b.h)/2-5;
export function createGame(){
  return {x:360,y:PLAYER_Y,w:34,h:64,speed:68,score:0,distance:0,sector:1,elapsed:0,spawn:.3,traffic:[],offset:0,mode:'ready',notice:'',noticeTime:0,passes:0,near:0,crash:null,heading:0,steerVelocity:0,braking:false,crashAge:0,damage:0,hits:0,spin:0,spinDuration:0,spinDirection:1,spinAngle:0,impact:0,impactSide:1,skids:[]};
}
export function startGame(){return {...createGame(),mode:'running'};}
export function spawnTraffic(g,random=Math.random){
  const entering=g.traffic.filter(c=>c.y<145);
  if(entering.length>=3)return;
  const lanes=LANES.filter(x=>!entering.some(c=>Math.abs((c.baseX??c.x)-x)<40||Math.abs((c.laneTo??c.x)-x)<40));
  if(!lanes.length)return;
  const x=lanes[Math.floor(random()*lanes.length)],roll=random(),kind=roll<.12?'truck':roll<.20?'bus':roll<.32?'pickup':roll<.45?'wagon':roll<.58?'coupe':roll<.68?'van':'car';
  const dims={car:[33,63],truck:[43,114],bus:[43,100],pickup:[37,75],wagon:[35,70],coupe:[32,58],van:[38,78]}[kind];
  const color=['#d4e0d8','#a64740','#7299ab','#cfad66','#687878','#9587a4'][Math.floor(random()*6)],speed=34+random()*33;
  g.traffic.push({x,y:-95,w:dims[0],h:dims[1],kind,color,speed,passed:false,baseX:x,phase:random()*Math.PI*2,heading:0,swerve:0,laneTo:x,laneChanged:false,clearance:Infinity,contacted:false});
}
function moveTraffic(g,c,dt,random){
  const oldX=c.x;
  if(c.baseX!=null){
    // Small, readable wandering removes the permanent gaps between lanes.
    // Later sectors allow at most one visible lane change at a time.
    if(g.sector>=2&&!c.laneChanged&&c.y>105&&c.y<285&&c.laneTo===c.baseX&&c.kind!=='truck'&&c.kind!=='bus'&&!g.traffic.some(v=>v!==c&&v.swerve>0)&&random()<dt*.30){
      const options=LANES.filter(x=>Math.abs(x-c.baseX)===80&&!g.traffic.some(v=>v!==c&&Math.abs(v.y-c.y)<180&&(Math.abs(v.x-x)<55||Math.abs((v.laneTo??v.x)-x)<55)));
      if(options.length){c.laneTo=options[Math.floor(random()*options.length)];c.swerve=.001;c.laneChanged=true;}
    }
    let center=c.baseX;
    if(c.swerve>0){
      c.swerve=Math.min(1,c.swerve+dt/1.25);
      const t=c.swerve*c.swerve*(3-2*c.swerve);
      center=c.baseX+(c.laneTo-c.baseX)*t;
      if(c.swerve>=1){c.baseX=c.laneTo;c.swerve=0;}
    }
    const drift=13+Math.min(5,(g.sector-1)*1.2);
    c.x=center+Math.sin(g.elapsed*.85+c.phase)*drift;
    c.heading=clamp(-(c.x-oldX)/Math.max(dt,.001)/240,-.22,.22);
  }
  c.y+=(g.speed*2.1+c.speed*1.7)*dt;
}
function hit(g,c){
  c.contacted=true;c.passed=true;g.hits++;
  const relative=g.speed+c.speed;
  const side=c.x===g.x?(g.steerVelocity<0?1:-1):Math.sign(g.x-c.x);
  const sideGap=Math.abs(g.x-c.x)/((g.w+c.w)/2);
  const amount=Math.round(clamp((10+relative*.24)*(1-.45*clamp(sideGap,0,1)),12,65));
  g.damage=clamp(g.damage+amount,0,100);
  g.impact=.32;g.impactSide=side;
  g.speed=Math.max(18,g.speed*(1-amount/110));
  g.steerVelocity=side*60;
  if(g.damage>=100){
    g.mode='crashed';g.crash={x:g.x,y:g.y};g.notice='OUT OF ACTION';g.noticeTime=2;return;
  }
  if(amount>=35||g.damage>=68){
    g.spinDuration=.72+g.damage*.008;g.spin=g.spinDuration;g.spinDirection=side;g.spinAngle=0;
    g.notice='SPINOUT!';g.noticeTime=1.5;
  }else{g.notice='BUMP! −'+amount+' CONDITION';g.noticeTime=1.1;}
}
export function step(g,input,dt,random=Math.random){
  if(g.mode!=='running')return;
  dt=clamp(dt,0,.05);if(!dt)return;
  g.elapsed+=dt;g.impact=Math.max(0,g.impact-dt);
  const steering=clamp(input.steer||0,-1,1),spinning=g.spin>0;
  const ceiling=132-g.damage*.23;
  const accel=input.brake?-95:input.gas?42:(68-g.speed)*.55;
  g.speed=clamp(g.speed+(spinning?-38+(input.brake?-20:0):accel)*dt,18,ceiling);
  const desired=spinning?g.spinDirection*85:input.target!=null?clamp((input.target-g.x)*8,-230,230):steering*(135+g.speed*.95);
  g.steerVelocity+=(desired-g.steerVelocity)*(1-Math.exp(-dt*(spinning?4:12)));
  const oldX=g.x;
  g.x=clamp(g.x+g.steerVelocity*dt,ROAD_L+g.w/2+2,ROAD_R-g.w/2-2);
  if(g.x===oldX&&desired!==0)g.steerVelocity=0;
  g.heading+=(clamp((g.x-oldX)/dt/650,-.34,.34)-g.heading)*(1-Math.exp(-dt*10));
  if(spinning){
    g.spin=Math.max(0,g.spin-dt);const progress=1-g.spin/g.spinDuration;
    g.spinAngle=g.spinDirection*Math.PI*2*progress;
    if(g.spin===0){g.spinAngle=0;g.steerVelocity*=.25;}
  }
  g.braking=!!input.brake;g.distance+=g.speed*dt/3600;g.score+=g.speed*dt*.52;
  g.sector=1+Math.floor(g.elapsed/18);
  const scroll=(g.speed*2.1+45)*dt;g.offset=(g.offset+scroll)%4096;
  for(const mark of g.skids){mark.y+=scroll;mark.life-=dt;}
  g.skids=g.skids.filter(mark=>mark.life>0&&mark.y<H+20);
  if((spinning||(g.braking&&g.speed>65&&Math.abs(g.heading)>.1))&&(!g.skids.length||g.elapsed-g.skids.at(-1).time>.045)){
    g.skids.push({x:g.x,y:g.y+19,angle:g.heading+g.spinAngle,life:.95,time:g.elapsed});
  }
  g.spawn-=dt;
  if(g.spawn<=0){spawnTraffic(g,random);g.spawn=Math.max(.40,1.05-g.sector*.075)*(.8+random()*.5);}
  g.noticeTime-=dt;if(g.noticeTime<=0)g.notice='';
  for(const c of g.traffic){
    const previousY=c.y;
    moveTraffic(g,c,dt,random);
    const halfH=(g.h+c.h)/2;
    const gap=Math.abs(c.x-g.x)-(c.w+g.w)/2;
    if(!c.passed&&previousY<=g.y+halfH+3&&c.y>=g.y-halfH-3)c.clearance=Math.min(c.clearance??Infinity,gap);
    if(!c.contacted&&overlap(g,c)){hit(g,c);if(g.mode==='crashed')return;}
    if(!c.passed&&c.y>g.y+halfH){
      c.passed=true;g.passes++;
      const clearance=c.clearance??Infinity;
      if(clearance>=-4&&clearance<25){
        g.score+=150;g.near++;g.notice='CLOSE CALL +150';g.noticeTime=1.3;
      }
    }
  }
  g.traffic=g.traffic.filter(c=>c.y<H+130);
}
