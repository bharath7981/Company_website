import fs from "node:fs";
import { randomUUID } from "node:crypto";

export function validate(p) {
  const filled = value => typeof value === "string" && value.trim();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id) || p.id.length>90 ||
      ![p.name,p.cat,p.categoryGroup,p.description,p.minOrder,p.price,p.unit].every(filled) ||
      !Array.isArray(p.features) || !p.features.every(filled) ||
      !Array.isArray(p.specs) || !p.specs.every(s=>filled(s.label)&&filled(s.value)) ||
      !Array.isArray(p.views) || !p.views.length || !p.views.every(v=>filled(v.label) &&
        (/^\/[\w.-]+\.(jpg|jpeg|webp|png)$/i.test(v.src) ||
         /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(v.src) ||
         /^https:\/\/cdn\.sanity\.io\/images\/[\w./-]+$/.test(v.src)))) {
    throw Error("Check the product fields, image and URL slug.");
  }
  return p;
}

export function readLocal(file=".local/catalog.json") {
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file));
  return {revision:0, published:JSON.parse(fs.readFileSync("src/products.json")), drafts:[]};
}

export function change(data, {action,product,revision}) {
  if (revision !== data.revision) throw Error("Catalog changed. Reload before editing.");
  if (!["draft","publish","delete","discard"].includes(action)) throw Error("Unknown action");
  const other = p => p.id !== product.id;
  const published = data.published.filter(other);
  const drafts = data.drafts.filter(other);
  if (action==="publish" || action==="draft") {
    validate(product);
    const target = action==="publish" ? published : drafts;
    const index = (action==="publish" ? data.published : data.drafts).findIndex(p=>!other(p));
    target.splice(index<0 ? 0 : index,0,product);
  }
  return {revision:revision+1, drafts,
    published:action==="draft" || action==="discard" ? data.published : published};
}

export function ownerApi(server) {
  const key = process.env.LOCAL_OWNER_KEY || randomUUID();
  console.log("Local /admin/ access key (this run only):",key);
  server.middlewares.use("/__owner", async (req,res)=>{
    res.setHeader("Content-Type","application/json");
    res.setHeader("Cache-Control","no-store");
    const reply = (code,data)=>{res.statusCode=code;res.end(JSON.stringify(data))};
    if (!["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress) ||
        !/^127\.0\.0\.1:\d+$/.test(req.headers.host) ||
        req.headers.origin !== "http://" + req.headers.host ||
        req.method !== "POST" || req.headers.authorization !== "Bearer " + key)
      return reply(403,{error:"Use the local server address and the key printed in its terminal."});
    try {
      let body="";
      req.setEncoding("utf8");
      for await(const chunk of req) {
        body+=chunk;
        if(body.length>12000000) return reply(413,{error:"Please use smaller photos."});
      }
      const request=JSON.parse(body);
      const data=readLocal();
      if(request.action==="read") return reply(200,data);
      if(process.env.SANITY_PROJECT_ID) return reply(409,{error:"Use Sanity Studio for the connected catalog."});
      const next=change(data,request);
      fs.mkdirSync(".local",{recursive:true});
      fs.writeFileSync(".local/catalog.tmp",JSON.stringify(next));
      fs.renameSync(".local/catalog.tmp",".local/catalog.json");
      const mod=server.moduleGraph.getModuleById("\0virtual:catalog");
      if(mod) server.moduleGraph.invalidateModule(mod);
      reply(200,next);
    } catch(error) {reply(400,{error:error.message})}
  });
}

export async function catalog() {
  const project=process.env.SANITY_PROJECT_ID;
  if(!project) return readLocal().published.map(validate);
  if(!/^[a-z0-9-]+$/.test(project)) throw Error("Invalid Sanity project");
  const query='*[_type=="product" && !(_id in path("drafts.**"))] | order(name asc) {"id":slug.current,name,cat,categoryGroup,price,unit,minOrder,description,"features":coalesce(features,[]),"specs":coalesce(specs[]{label,value},[]),"views":views[]{label,"src":asset->url}}';
  const response=await fetch("https://"+project+".api.sanity.io/v2025-02-19/data/query/production?perspective=published&query="+encodeURIComponent(query));
  if(!response.ok) throw Error("Catalog download failed");
  const {result}=await response.json();
  if(!result.length || new Set(result.map(p=>p.id)).size!==result.length) throw Error("Empty catalog or duplicate URL");
  return result.map(validate);
}
