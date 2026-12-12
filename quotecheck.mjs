import { chromium } from 'playwright';
const base='http://127.0.0.1:3100';
const email=`q-${Date.now()}@masar.local`;
const b=await chromium.launch();
const res=[];
// real page: ui-design station 1 is unlocked and holds reading lessons
const ctx=await b.newContext({viewport:{width:1280,height:900}});
const p=await ctx.newPage();
await p.goto(base+'/register');
await p.fill('input[name=name]','محمد');await p.fill('input[name=email]',email);await p.fill('input[name=password]','a-long-password-1');
await p.waitForFunction(()=>{const el=document.querySelector('form:has(input[name=email])');return !!el&&Object.keys(el).some(k=>k.startsWith('__reactProps$'))});
await p.click('button.m-btn--primary');await p.waitForURL('**/',{timeout:30000});
await p.goto(base+'/tracks/ui-design/1',{waitUntil:'networkidle'});
const folds=await p.$$('details.m-fold');for(const f of folds)await f.evaluate(e=>{e.open=true});
await p.waitForTimeout(400);
const quotes=await p.$$eval('blockquote.m-quote',els=>els.map(e=>({scroll:e.scrollWidth,client:e.clientWidth,h:Math.round(e.getBoundingClientRect().height),t:e.textContent.slice(0,30)})));
res.push({page:'ui-design/1',quotes:quotes.length,scrolling:quotes.filter(q=>q.scroll>q.client+1).length,sample:quotes.slice(0,2)});
for(const [w,h] of [[1280,900],[390,844]]){
  await p.setViewportSize({width:w,height:h});
  await p.waitForTimeout(300);
  const q2=await p.$$eval('blockquote.m-quote',els=>els.map(e=>({scroll:e.scrollWidth,client:e.clientWidth,h:Math.round(e.getBoundingClientRect().height)})));
  res.push({width:w,quotes:q2.length,scrolling:q2.filter(q=>q.scroll>q.client+1).length,maxH:Math.max(...q2.map(q=>q.h),0)});
  await p.screenshot({path:`/downloads/quote-${w}.png`});
}
await b.close();
console.log(JSON.stringify(res,null,1));
