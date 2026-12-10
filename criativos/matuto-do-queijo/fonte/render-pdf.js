// Gera o PDF do diagnóstico a partir de analise.html.
// Uso: node render-pdf.js   (de dentro de criativos/matuto-do-queijo/fonte; rode antes python3 prep-pdf.py)
const {chromium}=require('playwright');const path=require('path');
const F=__dirname, SAIDA=path.join(F,'..','Matuto-do-Queijo-Diagnostico-e-Rebrand.pdf');
(async()=>{
  const b=await chromium.launch();
  // cena da capa: a mesma dos posts fixados, sem os textos
  const c=await b.newPage({viewport:{width:3240,height:1440},deviceScaleFactor:0.8});
  await c.goto('file://'+F+'/fixados.html');await c.addStyleTag({content:'.logo,.t1,.lista,.t3,.horas,.zap{display:none!important}'});
  await c.waitForTimeout(1500);await c.screenshot({path:F+'/img/pdf/capa-cena.jpg',type:'jpeg',quality:84,clip:{x:620,y:0,width:2000,height:1440}});await c.close();
  const p=await b.newPage({viewport:{width:794,height:1123}});
  await p.goto('file://'+F+'/analise.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  await p.pdf({path:SAIDA,width:'210mm',height:'297mm',printBackground:true,preferCSSPageSize:true});
  await b.close();console.log('PDF:',SAIDA);
})();
