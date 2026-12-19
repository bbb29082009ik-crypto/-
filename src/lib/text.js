import { createElement } from "react";

export function emphasis(text) {
  if (!text) return null;
  const parts = String(text).split("*");
  return parts.map((part, index) =>
    index % 2 === 1 ? createElement("span", { key: index }, part) : part
  );
}