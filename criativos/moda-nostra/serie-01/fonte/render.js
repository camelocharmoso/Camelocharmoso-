const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();
for(const p of ['p1','p2','p3']){
 const pg=await b.newPage({viewport:{width:1080,height:1350}});
 await pg.goto('file://'+path.resolve(__dirname,'serie.html')+'#'+p);
 await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(900);
 await pg.screenshot({path:path.resolve(__dirname,'..',`moda-nostra-${p}.png`)});}
await b.close();})();
