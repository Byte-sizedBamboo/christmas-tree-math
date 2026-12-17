/* Deck the Halls (traditional Welsh melody), with a cheerful 156 BPM locally synthesized arrangement.
   No third-party recording or modern arrangement is used. */
(()=>{
let ctx,master,timer,on=false,index=0,nextTime=0,beat=0,rhythmTime=0,rhythmStep=0,noise,request=0;
// Opening follows the requested solfege: 5 4 3 2 1 2 3 1 2 3 4 2 3 2 1 7 1 (G major).
const phrase=[[86,1.5],[84,.5],[83,1],[81,1],[79,1],[81,1],[83,1],[79,1],[81,.5],[83,.5],[84,.5],[81,.5],[83,1.5],[81,.5],[79,1],[78,1],[79,2]];
const bridge=[[81,1.5],[83,.5],[84,1],[81,1],[83,1.5],[84,.5],[86,1],[81,1],[83,.5],[84,.5],[86,1],[88,.5],[90,.5],[91,1],[90,1],[88,1],[86,2]];
const ending=[[86,1.5],[84,.5],[83,1],[81,1],[79,1],[81,1],[83,1],[79,1],[88,.5],[88,.5],[88,.5],[88,.5],[86,1.5],[84,.5],[83,1],[81,1],[79,2]];
const melody=[...phrase,...phrase,...bridge,...ending];
const secondsPerBeat=60/156;
function tone(n,t,d,v){[1,2,3].forEach((r,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((n-69)/12)*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(1+i*5),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03);o.onended=()=>{o.disconnect();g.disconnect();};});}
// Warm, short plucks and an upbeat bass / offbeat chord pattern.
const chords=[[55,59,62],[55,59,62],[60,64,67],[62,66,69],[55,59,62],[55,59,62],[60,64,67],[55,59,62],[62,66,69],[55,59,62],[62,66,69],[62,66,69],[55,59,62],[60,64,67],[62,66,69],[55,59,62]];
function pluck(n,t,d,v){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);o.onended=()=>{o.disconnect();g.disconnect();};}
function shaker(t,strong){if(!noise){noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.09),ctx.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;filter.type='highpass';filter.frequency.value=6500;g.gain.setValueAtTime(strong?.035:.018,t);g.gain.exponentialRampToValueAtTime(.0001,t+.075);src.connect(filter);filter.connect(g);g.connect(master);src.start(t);src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect();};}
function schedule(){if(!on||document.hidden||ctx.state!=='running')return;if(nextTime<ctx.currentTime){const shift=ctx.currentTime+.04-nextTime;nextTime+=shift;rhythmTime+=shift;}while(nextTime<ctx.currentTime+.2){const [note,duration]=melody[index];tone(note,nextTime,Math.min(.55,duration*secondsPerBeat*.85),.085);pluck(note-12,nextTime,Math.min(.3,duration*secondsPerBeat*.7),.035);nextTime+=duration*secondsPerBeat;beat+=duration;index=(index+1)%melody.length;if(index===0)beat=0;}while(rhythmTime<ctx.currentTime+.2){const chord=chords[Math.floor(rhythmStep/8)%16],part=rhythmStep%8;shaker(rhythmTime,part%2===0);if(part===0||part===4)pluck(chord[part===0?0:2]-12,rhythmTime,.22,.12);if(part===2||part===6)chord.forEach(n=>pluck(n+12,rhythmTime,.14,.045));rhythmTime+=secondsPerBeat/2;rhythmStep=(rhythmStep+1)%128;}}
async function set(value){const current=++request;on=value;clearInterval(timer);if(!on){if(ctx)await ctx.suspend();return;}try{ctx||=new(window.AudioContext||window.webkitAudioContext)();if(!master){master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination);}await ctx.resume();if(!on||current!==request)return;schedule();timer=setInterval(schedule,75);}catch{if(current===request)on=false;}}
function celebrate(reward=false){if(!on||!ctx)return;[76,79,83,...(reward?[88]:[])].forEach((n,i)=>tone(n,ctx.currentTime+i*.09,.9,.15));}
document.addEventListener('visibilitychange',()=>{if(ctx&&on){if(document.hidden)ctx.suspend();else ctx.resume().then(schedule);}});
window.WinterAudio={set,celebrate,trackName:'Deck the Halls',get enabled(){return on;},get state(){return ctx?.state||'uninitialized';}};
})();
