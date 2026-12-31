const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();
for(const [n,H,css] of [['feed',1350,'']]){
 const pg=await b.newPage({viewport:{width:1080,height:H}});
 await pg.goto('file://'+path.resolve(__dirname,'arte.html')+'#'+n);
 if(css)await pg.addStyleTag({content:css});
 await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(900);
 await pg.screenshot({path:path.resolve(__dirname,'..',`moda-nostra-fim-de-ano-${n}.png`)});}
await b.close();})();
