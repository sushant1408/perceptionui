// No React here: the server layout imports favoritesScript, and the store in ./favorites builds on it.

/** The components a visitor saved, as slugs, kept in this browser only. */
export const FAVORITES_STORAGE_KEY = "favorites";

const SLUG = /^[a-z0-9-]+$/;

/** Valid, unique slugs in stored order. Anything else (bad JSON, other shapes, unsafe strings) is dropped. */
export function parseFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item): item is string => typeof item === "string" && SLUG.test(item)))];
  } catch {
    return [];
  }
}

/**
 * Inlined in <head>. React only knows the favorites once the page's JavaScript runs, so this writes
 * a style before first paint that gives saved hearts --saved:1. After hydration React sets --saved
 * inline, which wins. Parses with the same rules as parseFavorites, so a
 * crafted value can't reach the CSS.
 */
export const favoritesScript = `(function(){try{var v=JSON.parse(localStorage.getItem(${JSON.stringify(
  FAVORITES_STORAGE_KEY,
)})||"[]");if(!Array.isArray(v))return;var s={},c="",n=0;for(var i=0;i<v.length;i++){var x=v[i];if(typeof x==="string"&&/^[a-z0-9-]+$/.test(x)&&!s[x]){s[x]=1;n++;c+='[data-favorite-slug="'+x+'"]{--saved:1}'}}if(!n)return;var e=document.createElement("style");e.id="favorites-prepaint";e.textContent=c;document.head.appendChild(e)}catch(e){}})()`;
