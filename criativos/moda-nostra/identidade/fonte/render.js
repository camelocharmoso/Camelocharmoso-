const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1600,height:1000}});
await pg.goto('file://'+path.resolve(__dirname,'board.html'));await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(900);
await pg.screenshot({path:path.resolve(__dirname,'..','moda-nostra-identidade.png'),fullPage:true});await b.close();})();
