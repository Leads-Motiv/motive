"use strict";
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {normalizeLead} = require('../api/_lib/validate');
const {mapSioLead} = require('../api/_lib/sio');
const {FIXED_SIO} = require('../api/_lib/config');
const {validLead} = require('./helpers');
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const client = new Function('value',html.match(/function getWindowCount\(value\) \{([\s\S]*?)\n      \}/)[1]);
const winter = new Function('f',fs.readFileSync(path.join(__dirname,'../docs/integrations/winter-number-of-windows.js'),'utf8'));
const birdDog = require('./fixtures/birddog-window-count.json');
test('main form presents exactly the three buyer-pricing buckets',()=>{
 const values=[...html.matchAll(/name="window_count" value="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(values,['3-5','6-9','10+']);
});
for(const [choice,n,bucket] of [['3-5',3,'3-5'],['6-9',6,'6+'],['10+',10,'6+']]){
 test(`${choice} survives client, server and both buyer mappings`,()=>{
  assert.equal(client(choice),n);
  const lead=normalizeLead(validLead({window_count:choice,window_count_numeric:999}),{leadId:'bucket-fixture',now:new Date('2026-12-10T00:00:00Z'),ip:'203.0.113.9',userAgent:'fixture'});
  const payload=mapSioLead(lead,FIXED_SIO);
  assert.equal(payload.data.windows_num_windows,n);
  assert.equal(payload.data.windows_count_bucket,choice);
  assert.equal(winter(payload),choice);
  for(const campaign of birdDog){
   const mapping=campaign.mappings.find(m=>m.buyer_field==='taskName');
   assert.equal(new Function('f',mapping.code)(payload),`Window Replacement: ${bucket} Windows`);
  }
 });
}
test('legacy open sessions still deliver their 6+ selection to BirdDog',()=>{
 const lead=normalizeLead(validLead({window_count:'6+'}),{leadId:'legacy',now:new Date(),ip:'203.0.113.9',userAgent:'fixture'});
 const payload=mapSioLead(lead,FIXED_SIO);
 assert.equal(payload.data.windows_num_windows,6);
 assert.equal(payload.data.windows_count_bucket,'6+');
 assert.equal(winter(payload),'');
 for(const campaign of birdDog) assert.equal(new Function('f',campaign.mappings[0].code)(payload),'Window Replacement: 6+ Windows');
});
test('Winter never invents a count for missing or malformed source',()=>{
 for(const bucket of [undefined,null,'','invalid','6+'])assert.equal(winter({data:{windows_count_bucket:bucket,windows_num_windows:6}}),'');
});

test('existing finer Partner answers still map to Winter 10+ and BirdDog 6+',()=>{
 for(const choice of ['10-14','15-19','20+','Whole home']){
  const lead=normalizeLead(validLead({window_count:choice,page_name:'partner'}),{leadId:'partner-fixture',now:new Date(),ip:'203.0.113.9',userAgent:'fixture'});
  const payload=mapSioLead(lead,FIXED_SIO);
  assert.equal(winter(payload),'10+');
  for(const c of birdDog)assert.equal(new Function('f',c.mappings[0].code)(payload),'Window Replacement: 6+ Windows');
 }
});
