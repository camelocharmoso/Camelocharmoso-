const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
await pg.goto('file://'+path.resolve(__dirname,'editorial-fogos.html'));await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(900);
await pg.screenshot({path:path.resolve(__dirname,'..','moda-nostra-fim-de-ano-fogos.png')});await b.close();})();
