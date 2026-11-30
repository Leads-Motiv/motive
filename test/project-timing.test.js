"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {mapSioLead} = require("../api/_lib/sio");
const {normalizeLead} = require("../api/_lib/validate");
const {FIXED_SIO} = require("../api/_lib/config");
const {validLead} = require("./helpers");
const lead = values => normalizeLead(validLead(values), {leadId:"timing-verification",now:new Date("2026-12-01T00:00:00Z"),ip:"203.0.113.9",userAgent:"timing-test"});
for (const [from,to] of Object.entries({"As soon as possible":"Immediate","Within 30 days":"Within 1 Month","1-3 months":"More Than 1 Month","3-6 months":"More Than 1 Month","Researching options":"Timing is Flexible"})) {
 test(`collected project_timing ${from} reaches SIO as ${to}`,()=>{
  const before=mapSioLead(lead({project_timing:""}),FIXED_SIO);
  const after=mapSioLead(lead({project_timing:from}),FIXED_SIO);
  assert.equal(after.data.windows_time_frame,to);
  delete after.data.windows_time_frame;assert.deepEqual(after,before);
 });
}

test("missing or unknown optional timing never invents a default or blocks mapping",()=>{for(const timing of ["","unknown"]){const p=mapSioLead(lead({project_timing:timing}),FIXED_SIO);assert.equal(Object.hasOwn(p.data,"windows_time_frame"),false);}});
