import { writeFileSync } from "node:fs";
import { placeTranslations } from "../src/data/placeTranslations.js";

function sqlString(value) {
  if (value === null || value === undefined) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlArray(values) {
  if (!Array.isArray(values) || values.length === 0) return "'{}'";
  return `array[${values.map(sqlString).join(", ")}]`;
}

const columns = [
  ["name", "text"],
  ["description", "text"],
  ["attractions", "text[]"],
  ["best_time", "text"],
  ["recommended_duration", "text"],
  ["cuisine", "text"],
  ["tips", "text[]"],
];

let sql = `-- Voya: Russian and Kyrgyz translations for the 24 destinations.\n`;
sql += `-- Generated from src/data/placeTranslations.js. Safe to run more than once.\n\nbegin;\n\n`;

for (const [field, type] of columns) {
  sql += `alter table public.places add column if not exists ${field}_ru ${type};\n`;
  sql += `alter table public.places add column if not exists ${field}_ky ${type};\n`;
}
sql += `\n`;

for (const id of Object.keys(placeTranslations).sort((a, b) => Number(a) - Number(b))) {
  const item = placeTranslations[id];
  const ru = item.ru || {};
  const ky = item.ky || {};

  const assignments = [];
  for (const [field] of columns) {
    const ruValue = field === "attractions" || field === "tips" ? sqlArray(ru[field]) : sqlString(ru[field]);
    const kyValue = field === "attractions" || field === "tips" ? sqlArray(ky[field]) : sqlString(ky[field]);
    assignments.push(`${field}_ru = ${ruValue}`);
    assignments.push(`${field}_ky = ${kyValue}`);
  }

  sql += `update public.places set\n  ${assignments.join(",\n  ")}\nwhere id = ${id};\n\n`;
}

sql += `commit;\n`;

writeFileSync("supabase/translations.sql", sql);
console.log("wrote supabase/translations.sql");