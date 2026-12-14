import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {familyOf, filterProducts, materialOf, applicationOf} from "../src/catalogTools.js";
import {enquiryText, minimum, whatsapp, whatsappDraft} from "../src/enquiry.js";

const products = JSON.parse(fs.readFileSync("src/products.json", "utf8"));

test("Cards and applications use the catalog's actual specification labels", () => {
  assert.ok(products.every(p=>materialOf(p) && applicationOf(p)));
  assert.equal(materialOf(products.find(p=>p.id==="pu-coated-rollers")), "Thermoset Cast Polyurethane Elastomer");
  assert.equal(materialOf({specs:[]}),undefined);
});

test("Quote minimums support the quantity formats accepted by the editor", () => {
  assert.equal(minimum({minOrder:"Minimum 10 pieces"}),10);
  assert.equal(minimum({minOrder:"1,000 pieces"}),1000);
  assert.equal(minimum(null),1);
});

test("Search matches multiple terms across names and specifications", () => {
  const result = filterProducts(products, {query:"  Roller   Thermoset "});
  assert.deepEqual(result.map(p=>p.id), ["pu-coated-rollers"]);
  assert.deepEqual(filterProducts(products, {query:"unlisted product 9876"}), []);
});

test("Product filters and existing industry links both work", () => {
  assert.equal(filterProducts(products,{family:"Screens"}).length,3);
  assert.equal(filterProducts(products,{family:"Screens",query:"roller"}).length,0);
  assert.equal(filterProducts(products,{activeCategory:"Rock Breaker Parts"}).length,2);
  assert.equal(familyOf({id:"new",cat:"New parts"}), "New parts");
});

test("Rupee prices sort numerically and leave the original order unchanged", () => {
  const original = products.map(p=>p.id);
  const input = [...products, {...products[0], price:"On request"}];
  assert.equal(filterProducts(input,{sort:"low"})[0].price,"₹ 500");
  assert.equal(filterProducts(input,{sort:"high"})[0].price,"₹ 18,500");
  assert.equal(filterProducts(input,{sort:"high"}).at(-1).price,"On request");
  assert.deepEqual(products.map(p=>p.id),original);
});

test("Quote and review drafts use the business number with distinct messages", () => {
  const product=products.find(p=>p.id==="screen-panels");
  const quote = enquiryText({name:"Sample"},[{product,quantity:minimum(product)}]);
  const url = new URL(whatsapp(quote));
  assert.equal(url.pathname, "/916301773432");
  assert.ok(url.searchParams.get("text").includes(product.name+" × 5"));
  assert.equal(new URL(whatsappDraft("My review")).searchParams.get("text"),"My review");
});
