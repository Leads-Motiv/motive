'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const path=require('node:path');const {loadZipAllowlist,normalizeLead,validateLead}=require('../api/_lib/validate');const {validLead}=require('./helpers');
const zips=loadZipAllowlist(path.join(__dirname,'../data/champion_zip_coverage_normalized.csv'));
test('January Champion Windows coverage has 9226 distinct five-digit ZIPs',()=>{assert.equal(zips.size,9226);assert([...zips].every(z=>/^\d{5}$/.test(z)));});
for(const zip of['43007','43040','43360'])test('new ZIP '+zip+' passes server coverage',()=>{const raw=validLead();raw.postal_code=zip;const lead=normalizeLead(raw,{leadId:'11111111-1111-4111-8111-111111111111',now:new Date(),ip:'203.0.113.1',userAgent:'fixture'});assert.doesNotThrow(()=>validateLead(lead,zips));});
for(const zip of['31328','40806','42728'])test('removed ZIP '+zip+' fails server coverage',()=>{const raw=validLead();raw.postal_code=zip;const lead=normalizeLead(raw,{leadId:'11111111-1111-4111-8111-111111111111',now:new Date(),ip:'203.0.113.1',userAgent:'fixture'});assert.throws(()=>validateLead(lead,zips),e=>e.code==='zip_not_eligible');});
