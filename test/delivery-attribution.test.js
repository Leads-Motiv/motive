"use strict";
const test=require("node:test");const assert=require("node:assert/strict");
const {buildDeliveryRecord}=require("../api/_lib/lead-delivery");
const env={SI_CAPTURE_VENDOR_CAMPAIGN_ID:"1004408",SI_CAPTURE_CAMPAIGN_UUID:"ef78523f-853b-43aa-b4d8-06bbbf00b630",SI_CAPTURE_PARTNER_VENDOR_CAMPAIGN_ID:"1004409",SI_CAPTURE_PARTNER_CAMPAIGN_UUID:"2c19b5bb-a478-44be-88ac-32ca3b895156"};
for(const [page,id] of [["index",1004408],["partner",1004409]])test(`capture ${page} has vendor context without inventing buyer revenue`,()=>{
 const row=buildDeliveryRecord({lead:{lead_id:"test-id",email:"test@example.com",phone_primary:"4045550142"},sourceTag:"tracking-tag",sio:{page,credential_source:page==="index"?"SI_API_KEY":"SI_PARTNER_API_KEY",price:15,confirmation_id:"test"},env});
 assert.equal(row.sio_vendor_campaign_id,id);assert.equal(row.source_tag,"tracking-tag");assert.equal(row.vendor_response_price,15);assert.equal(row.buyer_revenue,null);assert.equal(row.vendor_cost,null);assert.equal(Object.hasOwn(row,"sale_price"),false);assert.equal(Object.hasOwn(row,"buyer_name"),false);assert.equal(row.attribution_evidence.buyer_attribution,"unavailable_in_sio_response");
});
test("missing capture configuration remains unknown instead of guessed",()=>{const row=buildDeliveryRecord({lead:{},sourceTag:"Motiv",sio:{page:"index",price:0},env:{}});assert.equal(row.sio_vendor_campaign_id,null);assert.equal(row.campaign_id,null);assert.equal(row.vendor_response_price,0);assert.equal(row.buyer_revenue,null);});
