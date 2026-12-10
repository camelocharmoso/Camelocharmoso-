// Gera as capas dos destaques, os 3 posts fixados, a foto de perfil e as prévias.
// Uso: node render.js   (de dentro de criativos/matuto-do-queijo/fonte)
const {chromium}=require('playwright');const path=require('path');
const F=__dirname, R=path.join(F,'..');
(async()=>{
  const b=await chromium.launch();
  // 1) destaques
  let p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+F+'/destaques.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
  const ids=await p.$$eval('.capa',cs=>cs.map(c=>c.id));
  for(const id of ids){await p.locator('[id="'+id+'"]').screenshot({path:`${R}/destaques/${id}.png`});}
  await p.$$eval('img[data-capa]',(imgs,R)=>imgs.forEach(i=>i.src='file://'+R+'/destaques/'+i.dataset.capa+'.png'),R);
  await p.waitForTimeout(800);
  await p.locator('#previa').screenshot({path:`${R}/destaques/00-previa-no-perfil.png`});
  await p.close();
  // 2) fixados: um panorama cortado em 3 posts 1080x1440
  p=await b.newPage({viewport:{width:3240,height:1440}});
  await p.goto('file://'+F+'/fixados.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  for(let i=0;i<3;i++){await p.screenshot({path:`${R}/fixados/fixado-${i+1}.png`,clip:{x:i*1080,y:0,width:1080,height:1440}});}
  await p.screenshot({path:`${R}/fixados/panorama-completo.jpg`,type:'jpeg',quality:86});
  await p.close();
  // prévia da grade do perfil (3 colunas, 3:4, com o alfinete de fixado)
  p=await b.newPage({viewport:{width:1080,height:1500}});
  await p.goto('file://'+F+'/avatar.html');
  const pin='<svg width="30" height="30" viewBox="0 0 24 24"><path fill="#fff" d="M16 3l5 5-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z"/></svg>';
  await p.setContent(`<body style="margin:0;background:#fff;font-family:sans-serif"><div style="padding:40px 0 30px;text-align:center;font:600 30px sans-serif;color:#111">Grade do perfil · 3 posts fixados</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px">${[1,2,3].map(i=>`<div style="position:relative"><img src="file://${R}/fixados/fixado-${i}.png" style="display:block;width:100%"><span style="position:absolute;top:12px;right:12px">${pin}</span></div>`).join('')}</div><div style="padding:26px 30px;font:400 26px/1.4 sans-serif;color:#555">Fixe primeiro o post 3, depois o 2 e por último o 1: o último fixado aparece primeiro.</div></body>`);
  await p.waitForTimeout(800);
  await p.screenshot({path:`${R}/fixados/00-previa-na-grade.png`,fullPage:true});
  await p.close();
  // 3) avatar
  p=await b.newPage({viewport:{width:1080,height:1080}});
  await p.goto('file://'+F+'/avatar.html');await p.waitForTimeout(600);
  await p.locator('#avatar').screenshot({path:`${R}/avatar/foto-de-perfil.png`});
  await p.setContent(`<body style="margin:0;background:#fff;display:flex;gap:60px;align-items:center;justify-content:center;height:100vh"><img src="file://${R}/avatar/foto-de-perfil.png" style="width:420px;height:420px;border-radius:50%"><img src="file://${R}/avatar/foto-de-perfil.png" style="width:160px;height:160px;border-radius:50%"><img src="file://${R}/avatar/foto-de-perfil.png" style="width:64px;height:64px;border-radius:50%"></body>`);
  await p.setViewportSize({width:1080,height:560});await p.waitForTimeout(500);
  await p.screenshot({path:`${R}/avatar/previa-circulo.png`});
  await b.close();
})();
