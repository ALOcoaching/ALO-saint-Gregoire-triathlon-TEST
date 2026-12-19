import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const pages=['index.html','club.html','pratiquer.html','actualites.html','evenements.html','partenaires.html','contact.html'];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('les 7 pages existent et déclarent le français, un viewport, un titre et un H1',()=>{
  for(const file of pages){
    const html=read(file);
    assert.match(html,/<html[^>]+lang=["']fr["']/i,file+' lang');
    assert.match(html,/<meta[^>]+name=["']viewport["']/i,file+' viewport');
    assert.match(html,/<title>[^<]+<\/title>/i,file+' title');
    assert.match(html,/<h1\b[^>]*>\s*\S/i,file+' h1');
  }
});

test('les identifiants HTML sont uniques et les ancres internes existent',()=>{
  for(const file of pages){
    const html=read(file);
    const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,file+' duplicate ids');
    for(const [,target] of html.matchAll(/href=["']#([^"' ]+)["']/g)){
      assert.ok(ids.includes(target),file+' missing anchor #'+target);
    }
  }
});

test('tous les liens et ressources locales pointent vers des fichiers existants',()=>{
  const known=new Set([...pages,'preview.html','assets/style.css','assets/menu.js','_headers']);
  for(const file of [...pages,'preview.html']){
    const html=read(file);
    for(const [,raw] of html.matchAll(/(?:href|src)=["']([^"'#]+)["']/g)){
      if(/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
      const clean=decodeURIComponent(raw.split('?')[0]);
      const target=path.normalize(path.join(path.dirname(file),clean));
      assert.ok(known.has(target)||fs.existsSync(path.join(root,target)),file+' broken local resource: '+raw);
    }
  }
});

test('les images ont un texte alternatif et les liens externes nouvel onglet sont protégés',()=>{
  for(const file of pages){
    const html=read(file);
    for(const [,tag] of html.matchAll(/<img\b[^>]*>/gi)){
      assert.match(tag, /\balt=["'][^"']*["']/i,file+' image without alt');
    }
    for(const [,tag] of html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)){
      assert.match(tag,/rel=["'][^"']*noopener[^"']*["']/i,file+' unsafe target blank');
    }
  }
});

test('les pages secondaires chargent le vrai menu mobile et ses styles',()=>{
  const css=read('assets/style.css');
  assert.match(css,/\.links\.is-open\s*\{/);
  assert.match(css,/@media\s*\(max-width:\s*760px\)/);
  for(const file of pages.slice(1)){
    const html=read(file);
    assert.match(html,/<button[^>]+class=["']menu-toggle["']/i,file+' menu button');
    assert.match(html,/<div[^>]+class=["']links["'][^>]+id=["']site-menu["']/i,file+' menu target');
    assert.match(html,/<script[^>]+src=["']assets\/menu\.js["']/i,file+' menu script');
  }
});

test('index et preview sont synchronisés',()=>{
  assert.equal(read('index.html'),read('preview.html'));
});
