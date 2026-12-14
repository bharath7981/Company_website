import fs from "node:fs";
import {build} from "vite";
import {catalog} from "./catalog.js";
import {catalogPdf} from "./catalogPdf.js";
import {productPath} from "../src/paths.js";
import {createHash} from "node:crypto";

const origin = new URL(process.env.SITE_URL || "http://127.0.0.1:4173").origin;
const products=await catalog();
const pdf=await catalogPdf(products);
const images=new Map();
for(const product of products) for(const view of product.views) {
  if(view.src.startsWith("data:")){
    const [type,data]=view.src.split(",");
    const id=createHash("sha256").update(data).digest("hex");
    view.src="/photos/"+id+"."+type.split("/")[1].split(";")[0];
    images.set(view.src,Buffer.from(data,"base64"));
  }
}
await build({configFile:false,plugins:[{
  name:"snapshot",
  resolveId(id){if(id==="virtual:catalog")return "\0"+id},
  load(id){if(id==="\0virtual:catalog")return "export default "+JSON.stringify(products)}
}]});
fs.writeFileSync("dist/catalog.pdf",pdf);
if(images.size)fs.mkdirSync("dist/photos",{recursive:true});
for(const [name,data] of images)fs.writeFileSync("dist"+name,data);

await build({configFile:false,publicDir:false,build:{ssr:"scripts/render.jsx",outDir:".local/renderer",emptyOutDir:false}});
const {render}=await import("../.local/renderer/render.js");
const template=fs.readFileSync("dist/index.html","utf8");
const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const paths=["/","/home/",...products.map(productPath)];
for(const path of [...paths,"/404/"]){
  const product=products.find(p=>productPath(p)===path);
  const title=escape((product?.name || (path==="/"?"Polyurethane products":path==="/home/"?"Industrial PU manufacturer":"Page unavailable"))+" | Lakshmi PU Components, Hyderabad");
  const desc=escape(product?.description.slice(0,160) || (path==="/"?"Browse cast polyurethane parts, screening panels, rollers and buffer pads. Request a quote for delivery from Hyderabad.":"Learn about Lakshmi PU Components in Hyderabad and request a quotation for custom industrial wear parts."));
  const image=new URL(product?.views[0].src || "/hero.jpg",origin).href;
  let meta=path==="/404/"?'<meta name="robots" content="noindex">':'<link rel="canonical" href="'+origin+path+'">';
  if(product){
    const schema={"@context":"https://schema.org","@type":"Product",name:product.name,description:product.description,category:product.cat,
      image:product.views.map(v=>new URL(v.src,origin).href),url:origin+path,
      additionalProperty:product.specs.map(s=>({"@type":"PropertyValue",name:s.label,value:s.value}))};
    meta+='<script type="application/ld+json">'+JSON.stringify(schema).replaceAll("<","\\u003c")+'</script>';
  }
  const html=template.replace(/<title>.*?<\/title>/,()=>"<title>"+title+"</title>"+meta)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(description|title|image)" content=")[^"]*/g,(_,prefix,key)=>prefix+({description:desc,title,image:escape(image)})[key])
    .replace('<div id="root"></div>',()=>'<div id="root">'+render(products,path)+'</div>');
  if(path!=="/404/")fs.mkdirSync("dist"+path,{recursive:true});
  fs.writeFileSync(path==="/404/"?"dist/404.html":"dist"+path+"index.html",html);
}
// Keep existing catalog bookmarks working with the root canonical URL.
fs.mkdirSync("dist/products",{recursive:true});
fs.copyFileSync("dist/index.html","dist/products/index.html");
fs.writeFileSync("dist/sitemap.xml",'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>"<url><loc>"+origin+path+"</loc></url>").join("\n")+"</urlset>");
fs.writeFileSync("dist/robots.txt",process.env.SITE_URL?"User-agent: *\nDisallow: /admin/\nSitemap: "+origin+"/sitemap.xml\n":"User-agent: *\nDisallow: /\n");
console.log("Rendered",paths.length,"pages for",origin);
