// No React here: the server layout imports the script, and the store in ./sidebar-slim builds on it.

export const SIDEBAR_STORAGE_KEY = "docs-sidebar";

/** Inlined in <head>, so a sidebar closed on an earlier visit is closed from the first paint instead of folding away in front of the reader. */
export const sidebarScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(SIDEBAR_STORAGE_KEY)})==="slim")document.documentElement.dataset.docsSidebar="slim"}catch(e){}})()`;
