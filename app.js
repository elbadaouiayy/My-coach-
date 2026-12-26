const $=id=>document.getElementById(id);let state;try{state=JSON.parse(localStorage.getItem('myCoachData'))||{meals:[],weight:61,checks:[]}}catch{state={meals:[],weight:61,checks:[]}}const save=()=>localStorage.setItem('myCoachData',JSON.stringify(state));function totals(){return state.meals.reduce((a,m)=>({cal:a.cal+m.cal,protein:a.protein+m.protein}),{cal:0,protein:0})}function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function render(){let t=totals();$('calTotal').textContent=t.cal+' / 2900';$('proteinTotal').textContent=t.protein+' / 120 g';$('calBar').style.width=Math.min(100,t.cal/2900*100)+'%';$('proteinBar').style.width=Math.min(100,t.protein/120*100)+'%';$('weightNow').textContent=Number(state.weight).toFixed(1);$('goalBar').style.width=Math.max(0,Math.min(100,(state.weight-61)/9*100))+'%';$('remaining').textContent=Math.max(0,70-state.weight).toFixed(1)+' kg to go';$('mealList').innerHTML=state.meals.length?state.meals.map((m,i)=>'<p><span>'+esc(m.name)+'<br><small>'+m.protein+' g protein</small></span><b>'+m.cal+' kcal <button data-remove="'+i+'">×</button></b></p>').join(''):'No meals logged yet.';document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.meals.splice(Number(b.dataset.remove),1);save();render()})}$('addFood').onclick=()=>{let name=$('quickName').value.trim(),cal=Number($('quickCal').value),protein=Number($('quickProtein').value);if(!name||!Number.isFinite(cal)||cal<0||!Number.isFinite(protein)||protein<0)return alert('Enter food name, calories and protein.');state.meals.push({name,cal,protein});save();$('quickName').value=$('quickCal').value=$('quickProtein').value='';render()};$('saveWeight').onclick=()=>{let v=Number($('weightInput').value);if(v<30||v>300||!Number.isFinite(v))return alert('Enter a valid weight.');state.weight=v;save();render()};document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.tab').forEach(x=>x.classList.add('hidden'));$(b.dataset.tab).classList.remove('hidden')});const plans=[['Upper Push','Chest, shoulders, triceps','Bench press · Incline dumbbell press · Shoulder press · Triceps pushdown'],['Lower Body','Quads, hamstrings, glutes','Squat · Romanian deadlift · Leg press · Calf raises'],['Upper Pull','Back, biceps','Lat pulldown · Seated row · Face pulls · Biceps curls'],['Lower + Core','Legs and core','Leg curl · Split squat · Plank · Cable crunch']];$('workouts').innerHTML=plans.map((p,i)=>'<label class="check"><input type="checkbox" '+(state.checks.includes(i)?'checked':'')+' data-work="'+i+'"><span><b>Day '+(i+1)+': '+p[0]+'</b><small>'+p[1]+'</small><small>'+p[2]+'</small></span></label>').join('');document.querySelectorAll('[data-work]').forEach(c=>c.onchange=()=>{let i=Number(c.dataset.work);state.checks=c.checked?[...new Set([...state.checks,i])]:state.checks.filter(x=>x!==i);save()});const supp=[['Whey Protein','Use as needed to meet daily protein target.'],['Serious Mass','Count calories and check the exact serving size.'],['Creatine','Count creatine from all products before adding a separate dose.'],['Omega 3','Take with food according to the label.'],['Pre-Workout','175 mg caffeine per serving according to your label; avoid late use.']];$('suppList').innerHTML=supp.map(s=>'<label class="check"><input type="checkbox"><span><b>'+s[0]+'</b><small>'+s[1]+'</small></span></label>').join('');render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
/* AI Coach additions. The private endpoint is intentionally unset until a secure backend is deployed. */
const PRIVATE_AI_ENDPOINT = "";
function dailyWorkout(){
 const d=new Date().getDay();
 const days=[
  ["Lower + Core",["Squat — 3×6–10","Romanian deadlift — 3×8–10","Leg press — 3×10–12","Plank — 3×30–45 sec"]],
  ["Upper Push",["Bench press — 3×6–10","Incline dumbbell press — 3×8–12","Shoulder press — 3×8–10","Triceps pushdown — 3×10–15"]],
  ["Lower Body",["Squat — 3×6–10","Leg press — 3×10–12","Leg curl — 3×10–15","Calf raise — 3×12–15"]],
  ["Upper Pull",["Lat pulldown — 3×8–12","Seated cable row — 3×8–12","One-arm dumbbell row — 3×10","Biceps curl — 3×10–12"]],
  ["Rest / Recovery",["Easy walk","Mobility","Eat enough and sleep well"]],
  ["Upper Push",["Bench press — 3×6–10","Incline press — 3×8–12","Lateral raise — 3×12–15","Triceps extension — 3×10–15"]],
  ["Upper Pull",["Lat pulldown — 3×8–12","Cable row — 3×8–12","Face pull — 2×15","Hammer curl — 3×10–12"]]
 ];
 return days[d];
}
function refreshCoach(){
 const p=dailyWorkout(),t=totals();
 const node=$('coachTip');
 if(node)node.innerHTML='<b>'+p[0]+'</b><br>'+p[1].join('<br>')+'<br><br>Food logged: '+t.cal+' kcal and '+t.protein+' g protein. Daily targets: 2,900 kcal and 120 g protein. Adjust training for recovery; do not train through pain.';
}
$('getCoach')?.addEventListener('click',refreshCoach);
$('analyzePhoto')?.addEventListener('click',async()=>{
 const file=$('mealPhoto').files[0],out=$('photoResult');
 if(!file){out.textContent='Please choose a food photo.';return;}
 if(!PRIVATE_AI_ENDPOINT){out.textContent='AI photo analysis is not connected yet. Your photo has not been uploaded. A private backend and server-side API key are required.';return;}
 out.textContent='Analyzing photo…';
 try{
  const form=new FormData();form.append('image',file);form.append('notes',$('mealNotes').value);
  const response=await fetch(PRIVATE_AI_ENDPOINT+'/analyze-meal',{method:'POST',body:form});
  if(!response.ok)throw new Error('Service error '+response.status);
  const data=await response.json();
  out.textContent=data.summary+' — '+data.calories+' kcal, '+data.protein_g+' g protein. Estimate only; confirm portion sizes.';
  if(confirm('Add this estimate to today’s food log?')){
   state.meals.push({name:data.name||'Photo meal',cal:Number(data.calories)||0,protein:Number(data.protein_g)||0});save();render();
  }
 }catch(error){out.textContent='Analysis failed: '+error.message;}
});
$('enableNotifications')?.addEventListener('click',async()=>{
 const out=$('notifyStatus');
 if(!('Notification'in window)){out.textContent='Notifications are not supported here.';return;}
 const permission=await Notification.requestPermission();
 out.textContent=permission==='granted'?'Permission granted. Reminder alerts can run while the app remains open. Background push still needs server setup.':'Notification permission was not granted.';
 if(permission==='granted'&&!window.mcReminderLoop){
  const fired={};
  window.mcReminderLoop=setInterval(()=>{
   const now=new Date(),hh=String(now.getHours()).padStart(2,'0'),mm=String(now.getMinutes()).padStart(2,'0');
   const key=now.toDateString()+hh+mm;
   const items={'09:00':['Meal reminder','Have breakfast and log your meal.'],'12:30':['Meal reminder','Time for lunch.'],'17:00':['Workout reminder','Check today’s training plan.'],'20:00':['Supplements and water','Review your supplement log and hydration.']};
   if(items[hh+':'+mm]&&!fired[key]){new Notification(items[hh+':'+mm][0],{body:items[hh+':'+mm][1]});fired[key]=true;}
  },30000);
 }
});
const p=dailyWorkout();
$('workouts')?.insertAdjacentHTML('afterbegin','<div class="panel"><h3>Suggested today: '+p[0]+'</h3>'+p[1].map(x=>'<p>'+x+'</p>').join('')+'</div>');
refreshCoach();
