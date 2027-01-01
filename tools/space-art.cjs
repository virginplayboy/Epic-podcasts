// Offline renderer. Run with Node and cwebp on PATH. Coordinates in a 1600x900 frame.
const {execFileSync}=require('node:child_process')
const width=3840,height=2160
function hash(x,y){
  let h=Math.imul(x,374761393)+Math.imul(y,668265263)
  h=Math.imul(h^(h>>>13),1274126177)
  return ((h^(h>>>16))>>>0)/4294967296-.5
}
const smooth=t=>t*t*(3-2*t)
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b)
  return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1))
}
function terrain(x,y){
  let f=0,a=1
  for(let i=0;i<7;i++){
    f+=a*noise(x,y)
    a*=.63
    ;[x,y]=[1.8*x-.94*y,.94*x+1.8*y]
  }
  return f
}
const clamp=t=>Math.max(0,Math.min(1,t))
const hull=[[-32,-3],[-36,-9],[-28,-9],[-23,-7],[-30,-19],[-22,-18],[-6,-7],[11,-6],[18,-4],[39,0],[15,4],[-7,6],[-25,17],[-30,16],[-24,6],[-33,7]]
function inside(x,y){
  let hit=false
  for(let i=0,j=hull.length-1;i<hull.length;j=i++){
    const [a,b]=hull[i],[c,d]=hull[j]
    if((b>y)!=(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit
  }
  return hit
}
function orbit(x,y,light){
  const u=.805*(x-864)-.593*(y-445),v=.593*(x-864)+.805*(y-445)
  const d=v+3-u*u/7200
  if(Math.abs(u)<41&&Math.abs(v)<20&&inside(u,v))return [3,4,8]
  const haze=Math.exp(-Math.abs(d)/(light?35:26))
  const surface=d>0?Math.exp(-d/(light?190:111)):0
  const cloud=d>1&&d<430?terrain(u/100,d/14+noise(u/80,d/50))*(light?.25:.8):0
  const rim=Math.exp(-Math.abs(d)/(light?3:16))
  const sun=.75+.25*Math.cos(u/650)
  const blue=surface*(1+cloud)*sun
  const t=-u-30
  let flame=0
  if(t>0&&t<860){
    const z=Math.abs(v+1)-2-t*.032
    const rough=terrain(t/24,z/5)*t/(light?210:72)
    flame=(Math.exp(-Math.abs(z+rough)/(1+t*.008))*2.65+.24*Math.exp(-Math.abs(z)/13))*smooth(clamp(1-t/(light?780:900)))
  }
  return [12*blue+65*haze+164*rim+350*flame,35*blue+104*haze+128*rim+202*flame,62*blue+148*haze+87*rim+144*flame]
}
for(const light of [false,true]){
  const buf=Buffer.alloc(width*height*3)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const rgb=orbit(i/2.4,j/2.4,light)
    for(let c=0;c<3;c++)buf[(j*width+i)*3+c]=Math.min(255,Math.round(rgb[c]+hash(i,j)))
  }
  const input=Buffer.concat([Buffer.from('P6\n3840 2160\n255\n'),buf])
  for(const w of [960,1920,3840])execFileSync('cwebp',['-quiet','-q','94','-resize',String(w),'0','-o','assets/orbit'+(light?'-light':'')+'-'+w+'.webp','--','-'],{input})
}

// Light EPIC horizon. Signed distances for the lettering and the planet rim.
function rect(x,y,w,h,r=4){
  const dx=Math.abs(x)-w+r,dy=Math.abs(y)-h+r
  return Math.min(0,Math.max(dx,dy))+Math.hypot(Math.max(dx,0),Math.max(dy,0))-r
}
function logo(x,y){
  const a=Math.min(rect(x-546,y-462,22,59),rect(x-583,y-418,59,15),rect(x-579,y-462,55,12),rect(x-583,y-507,59,13))
  const px=Math.max(0,x-775)
  const p=Math.min(rect(x-718,y-478,22,75),Math.max(Math.abs(Math.hypot(px,y-451)-33)-16,708-x))
  const i=Math.min(rect(x-906,y-475,23,72),Math.hypot(x-906,y-353)-31)
  const c=Math.abs(Math.hypot(Math.min(x-1052,0)*1.24,y-475)-56)-17
  return Math.min(a,p,i,Math.max(c,x-1092))
}
const stars=[[126,222],[395,293],[1180,164],[1450,270],[685,119],[231,368]]
const planet=Buffer.alloc(width*height*3)
for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i/2.4,y=j/2.4,d=1210-Math.hypot(x-800,y-1710)
  let rgb
  if(d<0){
    const a=clamp(y/620),b=clamp(Math.abs(x-800)/850)
    rgb=[244-22*a-7*b,231-81*a-13*b,252-11*a]
    for(const [sx,sy] of stars){
      const intensity=clamp(1-(Math.sqrt(Math.abs(x-sx))+Math.sqrt(Math.abs(y-sy)))/2)
      rgb[0]-=20*intensity
      rgb[1]-=40*intensity
    }
    if(y>310&&x>480&&x<1120){
      const l=logo(x,y),glow=Math.exp(-Math.abs(l)/5)
      const mix=clamp(.5-l*2)
      rgb=rgb.map((v,k)=>v*(1-mix)+[22,3,48][k]*mix+glow*[121,54,156][k])
    }
  }else{
    const z=Math.sqrt(d*110)
    const n=terrain(x/68,z/17)
    const relief=terrain(x/24+n,z/6+n)
    const lit=clamp(.83+n*.68+relief*.52)
    const sun=lit*Math.exp(-d/60)
    rgb=[6+182*sun,2+106*sun,21+218*sun]
  }
  const bloom=Math.exp(-Math.abs(d)/17),edge=Math.exp(-Math.abs(d)/2.6)
  for(let k=0;k<3;k++)planet[(j*width+i)*3+k]=Math.min(255,Math.round(rgb[k]+[98,65,128][k]*bloom+185*edge+hash(i,j)))
}
const input=Buffer.concat([Buffer.from('P6\n3840 2160\n255\n'),planet])
for(const w of [960,1920,3840])execFileSync('cwebp',['-quiet','-q','94','-resize',String(w),'0','-o','assets/rising-light-'+w+'.webp','--','-'],{input})
