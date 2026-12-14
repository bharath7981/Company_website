import { defineConfig } from "vite";
import { catalog,ownerApi } from "./scripts/catalog.js";
import {serveCatalogPdf} from "./scripts/catalogPdf.js";
export default defineConfig({
  server:{host:"127.0.0.1",fs:{deny:[".env",".env.*","*.{crt,pem}","**/.git/**","**/.local/**"]},watch:{ignored:["**/.local/**"]}},
  plugins:[{
    name:"public-catalog",
    configureServer(server) { ownerApi(server); serveCatalogPdf(server); },
    resolveId(id){if(id==="virtual:catalog") return "\0"+id},
    async load(id){
      if(id==="\0virtual:catalog") return "export default "+JSON.stringify(await catalog());
    }
  }]
});
