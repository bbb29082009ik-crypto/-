import { readFile, writeFile, mkdir } from "node:fs/promises";
import { metadata, origin } from "../src/lib/metadata.js";
import countries from "../src/data/countries.json" with { type: "json" };
import guides from "../src/data/guides.json" with { type: "json" };

const template = await readFile("dist/index.html", "utf8");
const pages = new Map(["/", "/destinations", "/countries", "/budget", "/map", "/about"].map(path => [path, ""]));
for (const guide of guides) pages.set("/places/" + guide.id, guide.name);
for (const country of countries) pages.set("/countries/" + country.code, country.name.en);
const escape = value => value.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
for (const folder of ["places", "countries"]) await mkdir("dist/" + folder, {recursive:true});
for (const [path,name] of pages) {
  const {title, description, canonical} = metadata(path,"en",name);
  const head = [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(description)+'">',
    '<meta name="robots" content="index,follow">',
    '<link rel="canonical" href="'+canonical+'">',
  ].join("\n    ");
  const file = path === "/" ? "/index" : path;
  await writeFile("dist"+file+".html",template.replace("<title>Voya</title>",()=>head));
}
const urls = [...pages.keys()].map(path=>'<url><loc>'+origin+path+'</loc></url>');
await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join("\n")+'\n</urlset>');
await writeFile("dist/robots.txt","User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n");

// Personal pages have no public canonical URL, even before React starts.
for (const [slug, title] of [["planner", "Trip planner"], ["favorites", "Saved trips and favorites"], ["privacy", "Privacy"], ["terms", "Terms of use"], ["404", "Page not found"]]) {
  const head = '<title>' + title + ' · Voya</title>\n    <meta name="robots" content="noindex">';
  await writeFile("dist/" + slug + ".html", template.replace("<title>Voya</title>", head));
}
