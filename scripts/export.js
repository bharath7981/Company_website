import fs from "node:fs";
import {readLocal,validate} from "./catalog.js";

const dir=".local/import";
fs.mkdirSync(dir+"/images",{recursive:true});
const lines=readLocal().published.map(validate).map(({id,views,specs,...fields})=>{
  const photos=views.map(({label,src},i)=>{
    const name=id+"-"+i+"."+(src.startsWith("/")?src.split(".").pop():src.split(";")[0].split("/")[1]);
    const path="images/"+name;
    if(src.startsWith("/"))fs.copyFileSync("public"+src,dir+"/"+path);
    else if(src.startsWith("data:"))fs.writeFileSync(dir+"/"+path,Buffer.from(src.split(",")[1],"base64"));
    else throw Error("Expected a local image");
    return {_type:"image",_key:"img"+i,label,_sanityAsset:"image@file://./"+path};
  });
  return JSON.stringify({...fields,_type:"product",_id:"product-"+id,slug:{_type:"slug",current:id},
    views:photos,specs:specs.map((s,i)=>({...s,_key:"spec"+i,_type:"object"}))});
});
fs.writeFileSync(dir+"/products.ndjson",lines.join("\n")+"\n");
console.log("Local Sanity import prepared:",lines.length,"products. No uploads.");
