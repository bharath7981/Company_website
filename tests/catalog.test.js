import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {change,validate} from "../scripts/catalog.js";
import {enquiryText,minimum,whatsapp} from "../src/enquiry.js";

const published=JSON.parse(fs.readFileSync("src/products.json"));
const data={revision:0,published,drafts:[]};
const product={...published[0],id:"sample-pad",name:"Sample pad"};

test("Seed products have unique paths and local photos",()=>{
  assert.equal(new Set(published.map(p=>p.id)).size,10);
  for(const p of published)for(const v of validate(p).views)assert.ok(fs.existsSync("public"+v.src));
});
test("Draft, publish, edit, discard and delete remain separate",()=>{
  const draft=change(data,{action:"draft",product,revision:0});
  assert.equal(draft.published.length,10);
  assert.equal(draft.drafts.length,1);
  const live=change(draft,{action:"publish",product,revision:1});
  assert.equal(live.published[0],product);
  assert.equal(live.drafts.length,0);
  const update=change(live,{action:"draft",product:{...product,name:"New name"},revision:2});
  assert.equal(update.published[0].name,product.name);
  const result=change(update,{action:"discard",product,revision:3});
  assert.deepEqual(result.published,live.published);
  assert.deepEqual(change(result,{action:"delete",product,revision:4}).published,published);
});
test("Reject stale changes, invalid paths and missing images",()=>{
  assert.throws(()=>change(data,{action:"publish",product,revision:9}));
  assert.throws(()=>validate({...product,id:"../other"}));
  assert.throws(()=>validate({...product,views:[]}));
});
test("Quotes preserve product names, quantities and special characters",()=>{
  assert.equal(minimum(published[1]),2);
  const message=enquiryText({name:"A&B",notes:"4 + 5"},[{product,quantity:7},{product:published[1],quantity:2}]);
  assert.ok(message.includes("Sample pad × 7"));
  assert.ok(message.includes(published[1].name+" × 2"));
  assert.ok(new URL(whatsapp(message)).searchParams.get("text").endsWith(message));
});
