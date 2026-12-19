import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const pages=['index.html','club.html','pratiquer.html','actualites.html','evenements.html','partenaires.html','contact.html'];
let server,browser,base='http://127.0.0.1:4173';

before(async()=>{
  server=spawn('python3',['-m','http.server','4173','--bind','127.0.0.1'],{stdio:'ignore'});
  await new Promise((resolve,reject)=>{
    const start=Date.now();
    const poll=async()=>{
      try{const r=await fetch(base);if(r.ok)return resolve();}catch{}
      if(Date.now()-start>10000)return reject(new Error('Serveur local indisponible'));
      setTimeout(poll,150);
    };poll();
  });
  browser=await chromium.launch({headless:true});
});
after(async()=>{if(browser)await browser.close();if(server)server.kill();});

test('chaque page répond en HTTP 200 et affiche son contenu principal',async()=>{
  const page=await browser.newPage();
  for(const file of pages){
    const response=await page.goto(base+'/'+file,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200,file);
    assert.ok((await page.locator('h1').count())>=1,file+' no h1');
    assert.ok((await page.title()).includes('Saint-Grégoire'),file+' title');
  }
  await page.close();
});

test('menu mobile : ouverture, navigation et fermeture sur chaque page',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  for(const file of pages){
    await page.goto(base+'/'+file,{waitUntil:'domcontentloaded'});
    const button=page.locator('.menu-toggle');
    assert.equal(await button.isVisible(),true,file+' menu button hidden');
    await button.click();
    assert.equal(await button.getAttribute('aria-expanded'),'true',file+' menu did not open');
    assert.equal(await page.locator('#site-menu a').first().isVisible(),true,file+' menu links hidden');
    if(file==='index.html'){
      await page.locator('#site-menu a[href="#pratiques"]').click();
      assert.equal(new URL(page.url()).hash,'#pratiques','index anchor navigation failed');
    }else{
      await page.locator('#site-menu a[href="pratiquer.html"]').click();
      assert.match(page.url(),/pratiquer\.html$/,file+' navigation failed');
    }
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false','menu did not close');
  }
  await context.close();
});

test('aucun débordement horizontal sur mobile, tablette et desktop',async()=>{
  const page=await browser.newPage();
  for(const width of [360,390,768,1024,1440]){
    await page.setViewportSize({width,height:900});
    for(const file of pages){
      await page.goto(base+'/'+file,{waitUntil:'domcontentloaded'});
      const sizes=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
      assert.ok(sizes.scroll<=sizes.client+1,file+' horizontal overflow at '+width+'px: '+JSON.stringify(sizes));
    }
  }
  await page.close();
});

test('pas d’exception JavaScript au chargement et à l’ouverture du menu',async()=>{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const file of pages){
    await page.goto(base+'/'+file,{waitUntil:'domcontentloaded'});
    const button=page.locator('.menu-toggle');
    if(await button.count())await button.click();
  }
  assert.deepEqual(errors,[]);
  await page.close();
});
