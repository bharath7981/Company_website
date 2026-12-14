// Local catalog previews keep the original photo available in the detail gallery.
const previews=import.meta.glob("./previews/*.webp",{eager:true,query:"?url",import:"default"});

export function previewPhoto(src) {
  if (!src.startsWith("/")) return src;
  const filename=src.split("/").at(-1).replace(/\.[^.]+$/,".webp");
  return previews["./previews/"+filename] || src;
}
