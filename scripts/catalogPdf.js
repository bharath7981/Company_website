import {spawn} from "node:child_process";
import {readFile} from "node:fs/promises";
import {catalog} from "./catalog.js";

async function photoBytes(src) {
  if (src.startsWith("/")) return readFile("public"+src);
  if (src.startsWith("data:")) return Buffer.from(src.split(",")[1],"base64");
  const response=await fetch(src);
  if (!response.ok) throw Error("Could not read the published product photo");
  return Buffer.from(await response.arrayBuffer());
}

export async function catalogPdf(products) {
  const pages=[];
  for (const {name,cat,price,unit,minOrder,description,specs,views} of products) {
    const bytes=await photoBytes(views[0].src);
    pages.push({name,cat,price,unit,minOrder,description,specs,image:bytes.toString("base64")});
  }
  return new Promise((resolve,reject)=>{
    const command=process.env.PYTHON || (process.platform==="win32"?"python":"python3");
    const proc=spawn(command,["-X","utf8","scripts/render_catalog.py"],{windowsHide:true});
    const output=[],errors=[];
    let inputError;
    proc.stdout.on("data",chunk=>output.push(chunk));
    proc.stderr.on("data",chunk=>errors.push(chunk));
    proc.on("error",reject);
    // An early Python exit can close stdin before its traceback reaches Node.
    proc.stdin.on("error",error=>{inputError=error});
    proc.on("close",(code,signal)=>{
      if(code!==0) {
        const detail=Buffer.concat(errors).toString().trim() || signal || "exit code "+code;
        reject(Error("Catalog PDF generation failed. "+detail));
      } else if(inputError) reject(inputError);
      else resolve(Buffer.concat(output));
    });
    proc.stdin.end(JSON.stringify(pages));
  });
}

// The development download follows the same published records as the storefront.
export function serveCatalogPdf(server) {
  let snapshot, pdf;
  server.middlewares.use("/catalog.pdf",async (req,res,next)=>{
    if (!["GET","HEAD"].includes(req.method)) return next();
    try {
      const products=await catalog();
      const key=JSON.stringify(products);
      if (key!==snapshot) {
        pdf=catalogPdf(products);
        snapshot=key;
      }
      const bytes=await pdf;
      res.writeHead(200,{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="Lakshmi-PU-Catalog.pdf"',"Cache-Control":"no-cache"});
      res.end(req.method==="HEAD"?undefined:bytes);
    } catch (error) {
      snapshot=undefined;
      next(error);
    }
  });
}
