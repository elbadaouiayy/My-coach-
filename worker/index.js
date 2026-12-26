export default {
 async fetch(request, env) {
  const origin = "https://elbadaouiayy.github.io";
  const headers = {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
  if(request.method==="OPTIONS") return new Response(null,{headers});
  const url=new URL(request.url);
  if(url.pathname!=="/analyze-meal"||request.method!=="POST") return new Response("Not found",{status:404});
  if(request.headers.get("Origin")!==origin) return new Response("Forbidden",{status:403,headers});
  if(!env.OPENAI_API_KEY) return Response.json({error:"AI service not configured"},{status:503,headers});
  const form=await request.formData();
  const file=form.get("image");
  const notes=String(form.get("notes")||"").slice(0,1000);
  if(!file||typeof file.arrayBuffer!=="function") return Response.json({error:"Image required"},{status:400,headers});
  if(file.size>5*1024*1024) return Response.json({error:"Image must be 5 MB or smaller"},{status:413,headers});
  const bytes=new Uint8Array(await file.arrayBuffer());
  let binary=""; for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  const image="data:"+(file.type||"image/jpeg")+";base64,"+btoa(binary);
  const prompt="Estimate this meal from the photo. User notes: "+notes+". Return JSON only with name, summary, calories, protein_g, carbs_g, fat_g, uncertainty. Estimate cautiously, state uncertainty, do not claim exact weights. If portion size is unclear, give a range in uncertainty and a conservative midpoint estimate.";
  const upstream=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-5.4-mini",input:[{role:"user",content:[{type:"input_text",text:prompt},{type:"input_image",image_url:image,detail:"low"}]}],max_output_tokens:300})});
  const data=await upstream.json();
  if(!upstream.ok) return Response.json({error:"AI provider error"},{status:502,headers});
  const output=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
  try { const parsed=JSON.parse(output); return Response.json(parsed,{headers}); }
  catch { return Response.json({error:"Could not parse analysis"},{status:502,headers}); }
 }
};
