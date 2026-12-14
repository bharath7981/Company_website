import {defineConfig,defineType,defineField} from "sanity";
import {structureTool} from "sanity/structure";

const required = rule => rule.required();
const text = (name,title,type="string") => defineField({name,title,type,validation:required});
const product=defineType({
  type:"document",name:"product",title:"Products",
  fields:[
    text("name","Product name"),
    {name:"slug",title:"URL slug",type:"slug",options:{source:"name",maxLength:90},
     description:"Generate once. Keep this stable to preserve published links.",
     validation:rule=>rule.required().custom(s=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s?.current || "") || "Use lowercase words separated by hyphens.")},
    text("categoryGroup","Catalog group"),text("cat","Category"),
    text("price","Display price including ₹"),text("unit","Price unit, e.g. /Piece"),
    text("minOrder","Minimum order, e.g. 2 Pieces"),text("description","Description","text"),
    {name:"views",title:"Photos",type:"array",of:[{type:"image",fields:[text("label","Photo label")],validation:rule=>rule.required().assetRequired()}],validation:rule=>rule.required().min(1)},
    {name:"specs",title:"Specifications",type:"array",of:[{type:"object",fields:[text("label","Property"),text("value","Value")]}]},
    {name:"features",title:"Features",type:"array",of:[{type:"string"}]}
  ],
  preview:{select:{title:"name",subtitle:"categoryGroup",media:"views.0"}}
});
export default defineConfig({
  name:"catalog",title:"Lakshmi PU Components",projectId:process.env.SANITY_STUDIO_PROJECT_ID,
  dataset:"production",basePath:"/admin",plugins:[structureTool()],schema:{types:[product]}
});
