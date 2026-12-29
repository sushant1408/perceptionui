/**
 * Runs before first paint. Marks <html> when the address already filters a gallery, so the unfiltered
 * grid the page was built with is never seen on the way to the filtered one.
 */
export const filterScript = `try{var p=new URLSearchParams(location.search);if(p.get("q")||p.get("category"))document.documentElement.dataset.galleryFiltered=""}catch(e){}`;
