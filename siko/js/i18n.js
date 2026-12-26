let index = (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 0 : 1;
export const setLanguage = (language) => { index = language === 'en' ? 1 : 0; document.documentElement.lang = index ? 'en' : 'tr'; };
export const language = () => index ? 'en' : 'tr';
/** T('Merhaba', 'Hello') or T(['Merhaba', 'Hello']). */
export const T = (tr, en) => Array.isArray(tr) ? tr[index] : index ? en : tr;
