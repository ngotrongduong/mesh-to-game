// Site-relative link that survives a change of `base` (GitHub Pages path now, own domain later).
export const u = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
