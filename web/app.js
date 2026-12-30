const panel=document.querySelector('section'), art=document.querySelector('#art');
function draw(color='#f9a44e',bg='#f5c6ab',variant=0){
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 560" role="img" aria-label="A cat at a sunny window">
<rect width="540" height="560" fill="${bg}"/><path fill="#fff0c9" d="M50 460V246a220 220 0 0 1 440 0v214"/>
<circle cx="358" cy="155" r="75" fill="#ff8252"/><path fill="#87aa91" d="M50 308Q102 220 215 306T490 252V480H50"/>
<path stroke="${bg}" stroke-width="14" d="M270 20v400M50 217h440"/>
<path fill="#295144" d="M0 467Q2 360 87 314Q87 411 15 472Q78 391 132 415L98 486H0M540 488V285Q478 333 512 423Q480 350 432 355L463 485"/>
<rect y="453" width="540" height="107" fill="#d65b3d"/>
<ellipse cx="294" cy="490" rx="213" ry="34" fill="#9e4033"/>
<g stroke="#252e29" stroke-width="6" stroke-linejoin="round" fill="${color}">
<path d="M336 456Q479 495 470 381C466 331 523 332 518 397Q508 522 341 494Z"/>
<path d="M132 468Q132 345 258 335Q408 313 421 470Q410 499 149 487Z"/>
<path d="M121 251L119 126L202 184Q253 170 300 185L384 119L382 256C433 418 81 425 121 251Z"/>
<path fill="#f48879" stroke="none" d="M138 214l-4-58 46 40M324 198l43-47-3 66"/>
<path fill="#fff4da" stroke="none" d="M187 338Q181 303 240 288L253 251L268 288Q330 292 319 342Q248 399 187 338"/>
${variant%2?'<path fill="#413935" stroke="none" d="M131 249Q140 179 235 186Q221 303 131 249"/>':'<path stroke="#573622" stroke-width="11" d="M223 187l5 21m23-24v30m26-26-5 20"/>'}
<g fill="#202d26"><ellipse cx="184" cy="265" rx="13" ry="19"/><ellipse cx="320" cy="265" rx="13" ry="19"/><path d="M241 302h23l-12 10Z"/></g>
<g stroke-width="4" fill="none" stroke-linecap="round"><path d="M252 310q-12 22-27 9m27-9q12 22 27 9M163 311l-78-11m78 26-72 12m250-28 73-15m-73 29 72 8"/></g>
<path fill="#fff4da" d="M150 489q0-69 74-43q27 14 17 43ZM269 489q-6-67 68-44q24 10 20 44Z"/></g>
<path fill="#fff" d="M101 47q3 39 32 42-30 5-32 39-6-35-34-39 31-5 34-42M441 219q3 26 23 28-21 3-23 27-4-23-23-27 20-4 23-28"/>
</svg>`}
function show(k,h,p,actions,extra=''){
panel.innerHTML='<small>'+k+'</small><h1>'+h+'</h1><p>'+p+'</p>'+extra;
actions.forEach(([label,fn,cls])=>{let b=document.createElement('button');b.className=cls||'';b.innerHTML=label+'<span>→</span>';b.onclick=fn;panel.append(b)})
}
function start(){art.innerHTML=draw();show('SIMULATION • NO MONEY MOVES','If I were<br>your cat…','Would I be your alarm clock or your snooze button? Tell me about your day. A sponsor could put RM1 toward rescue care when we play together.',[['Meet my match',()=>quiz(0),'primary']])}
start()
const questions=[
['What time do we get up?','After a long snooze','With the alarm','Before sunrise'],
['How do we unwind?','A quiet book','A stroll around the block','A game of chase'],
['Where can I sit?','My own cosy corner','Beside you','Right on your lap'],
['Who comes over?','Just us','A friend or two','The whole crew']];
const bios={
Mango:['#f9a44e','#f5c6ab','I wake the house by batting a sock down the hall. Then I steal the warmest lap.'],
Pip:['#c19b81','#aecfbd','I race bottle caps across the floor. When friends arrive, I watch from my shelf.'],
Bean:['#c4b7b0','#d0c4ed','I sleep through two alarms and keep a bookmark warm beside you.'],
Miso:['#f7e6c3','#a9ced9','I like sunrise, a quiet shelf and a good view of the breakfast crowd.'],
Fig:['#b99bcb','#f4c987','I sleep late. When your friends drop by, I try every lap in the room.'],
Kaya:['#e7aa75','#bed89e','I save a seat for you on the sofa. Two of us make a perfect party.']};
let answers=[],cat,choice,token,busy=false,receipt='';
function match(x){return Object.keys(model.cats).sort((a,b)=>cost(x,a)-cost(x,b))[0]}
function cost(x,n){return model.cats[n].reduce((s,v,i)=>s+Math.abs(x[i]-v)*model.w[i],0)}
function quiz(i){
 if(!i){answers=[];receipt=''}
 let [q,...options]=questions[i];
 show('YOUR DAY   /   0'+(i+1)+' OF 04',q,'Pick the closest fit.',[options[0],['A little after the alarm','A slow wander','Close, but no touching','Occasional visitors'][i],options[1],['Around sunrise','A brisk walk','Leaning against you','Several friends'][i],options[2]].map((v,j)=>[v,()=>{answers[i]=j/2;if(i<3)quiz(i+1);else result()}]),'<progress max=4 value="'+(i+1)+'"></progress>');
 back(i?()=>quiz(i-1):start)
}
function back(fn,label='← Back'){let b=document.createElement('button');b.id='back';b.textContent=label;b.onclick=fn;panel.append(b)}
async function api(route,data){
 const r=await fetch('/'+route,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 if(!r.ok)throw Error();return r.json()
}
function result(){
 cat=match(answers);let [c,b,bio]=bios[cat];art.innerHTML=draw(c,b,Object.keys(bios).indexOf(cat));
 let clues=questions.map((q,i)=>q[model.cats[cat][i]+1]).join(' · ');
 show('YOUR STORY MATCH','I’m '+cat+'.',bio,[['Play a scene with me',async e=>{
 let btn=e.currentTarget;btn.disabled=true;try{let d=await api('begin',{answers});if(d.error){btn.disabled=false;btn.textContent=d.error;return}token=d.token;scene()}catch{btn.disabled=false;btn.textContent='Connection lost · Try again'}
 },'primary'],['Preview my story card',saveCard]],'<details><summary>Why we matched</summary><p>My routine — '+clues+'.</p>A model trained on fictional preferences compares six routines. Play and closeness carry the most weight. This is a story suggestion, never an adoption assessment.</details>');
 back(()=>quiz(0),'↺ Try a different day')
}
function scene(){boxArt(-1);
 show('THROUGH MY EYES  /  '+cat.toUpperCase(),'A box! For me?','I peek over the flap. You’re holding a blanket and a paper ball. What happens next?',[['Make a blanket fort',()=>ending(0)],['Roll the ball past me',()=>ending(1)]])
}
function ending(i){
 choice=i;boxArt(i);show('ONE SMALL MOMENT',i?'Pounce!':'Room for two.',i?'I miss the ball, slide into the box and pretend that was the plan.':'I knead the blanket, turn three times and leave one corner for your hand.',
 [['Unlock RM1 · simulation',claim,'primary'],['Preview my story card',saveCard]],'<div>A fictional sponsor covers RM1 per eligible visit. One per browser per UTC day, up to RM500 per month. You pay nothing.</div><p role=status></p>');
 back(scene,'← Change my choice')
}
async function claim(e){
 if(busy||pool.disabled)return;busy=true;let b=e.currentTarget;b.disabled=true;
 try{let d=await api('claim',{token,choice});
 if(d.error){panel.querySelector('[role=status]').textContent=d.error; if(d.restart)back(result,'Restart scene');return}
 receipt=d.message;fund(d,true)
 }catch{let s=panel.querySelector('[role=status]');if(s)s.textContent='Connection lost. Check the fund before retrying.'}
 finally{busy=false;b.disabled=false}
}
function fund(d,done=false){
 let n=d.total;show('COMMUNITY FUND  /  '+d.month,done?receipt:'RM'+n+' of RM500',done?'Community total · RM'+n+' of RM500 this month.':'A fictional sponsor backs a shared shelter fund. No real pledges or transfers.',
 [['Preview my story card',saveCard],['Meet another cat',start]].slice(done?0:1),
 '<progress max=500 value="'+n+'"></progress>'+['Food · 60%','Vet care · 30%','Rescue travel · 10%'].map((k,i)=>'<p class=row>'+k+'<b>RM'+(n*[.6,.3,.1][i]).toFixed(2)+'</b></p>').join('')+'<details><summary>How would funds arrive?</summary>After duplicate review, the sponsor would pay a verified shelter directly each month. The shelter would publish a receipt and category totals. All figures here are simulations.</details>');
 if(!done)back(restore)
}
const pool=document.querySelector('#pool');let restore=()=>{};
pool.onclick=async()=>{if(busy)return;pool.disabled=true;try{let d=await api('fund');let old=[...panel.childNodes];restore=()=>{panel.replaceChildren(...old);pool.disabled=false};fund(d);panel.querySelector('button').onclick=()=>{pool.disabled=false;start()}}catch{pool.disabled=false;pool.textContent='Fund offline · Retry'}}
function saveCard(){
 let name=cat,im=new Image(),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;let ctx=canvas.getContext('2d');
 im.onload=()=>{ctx.fillStyle='#faf6eb';ctx.fillRect(0,0,1080,1350);ctx.drawImage(im,100,80,880,913);ctx.fillStyle='#203e33';ctx.textAlign='center';ctx.font='88px Georgia';ctx.fillText('I met '+name+'.',540,1110);ctx.font='38px sans-serif';ctx.fillText('If I Were Your Cat  /  Who would you meet?',540,1200);ctx.font='25px sans-serif';ctx.fillText('FICTIONAL RESCUE STORY   •   SPONSORSHIP DEMO',540,1280);let a=document.createElement('a');a.download=name+'-story.png';a.href=canvas.toDataURL();a.textContent='Download PNG ↓';let img=document.createElement('img');img.src=a.href;img.alt=name+' story card';openPanel(img,a)};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art.innerHTML)
}
function boxArt(mode){
 const [c,b]=bios[cat];
 const obj=mode===0?'<path d="M96 416Q95 376 172 396T292 391T433 409L420 481H110Z" fill="#b4c6aa"/><path d="M143 408l-13 64m51-67-11 70m213-73-9 74" stroke="#fff4da" stroke-width="8"/>':mode===1?'<path d="M354 392q36-48 82-36m-55 48q38-30 64-24" stroke="#fff" stroke-width="5" fill="none"/><circle cx="459" cy="426" r="40" fill="#f8f4e5"/><path d="M432 418l32-10-6 30 22 6" fill="none" stroke="#b59b79" stroke-width="6"/>':'';
 art.innerHTML=draw(c,b,Object.keys(bios).indexOf(cat)).replace('</svg>',`<g stroke="#392f26" stroke-width="5" stroke-linejoin="round"><path fill="#c48345" d="M79 366H447L431 530H104Z"/><path fill="#f1bd75" d="M79 366H447L500 421H35Z"/><path fill="#ffdeb0" d="M225 422h63v107h-63z" stroke="none"/>${obj}</g></svg>`)
}
const popup=document.createElement('dialog');document.body.append(popup)
function openPanel(...children){
 let close=document.createElement('button');close.textContent='Close ×';close.onclick=()=>popup.close();popup.replaceChildren(...children,close);popup.showModal()
}
const evidence=document.createElement('button');evidence.textContent='Model & costs';document.querySelector('header').insertBefore(evidence,pool)
evidence.onclick=()=>{
 let info=document.createElement('div')
 info.innerHTML=`<small>FROZEN MODEL • SYNTHETIC ONLY</small><h2>Which story comes first?</h2>
 Four learned weights compare six cats. We tested 544 new routines × 40 draws each, separate from all 81 original routines.
 <table><tr><th>Top choice</th><th>Model</th><th>Equal</th><th>Play ×2</th></tr>
 <tr><td>Original priorities</td><td>57.88%</td><td>49.46%</td><td>54.75%</td></tr>
 <tr><td>Guests & mornings</td><td>33.97%</td><td>48.25%</td><td>42.82%</td></tr></table>
 Original gain over equal weights +8.41 points (paired 95% interval +7.00 to +9.76). Changing priorities can reverse the result. No real conversion data.
 <h2>1,000 visitors per month</h2>
 45% finish × 90% accepted × RM1 = RM405 modeled. Allow RM25 for hosting, RM0 for inference and RM40 for review. RM340 remains in modeled value. No contracted sponsor.`
 openPanel(info)
}
