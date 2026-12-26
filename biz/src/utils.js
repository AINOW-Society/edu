(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/utils'] = AINOW['src/utils'] || {};
const { useState, useEffect } = React;

const BUSINESS_WORK_KEYS = Object.freeze(['favPrompts','favAgents','favPlaybooks','ainow_builder_state','ainow_scratchpad','ainow_recent_items']);
const BUSINESS_VIEW_KEYS = ['viewMode','agentViewMode','situationViewMode'];
const BUSINESS_DATA_KEYS = Object.freeze([...BUSINESS_WORK_KEYS,...BUSINESS_VIEW_KEYS]);
const BUSINESS_PREFERENCE_KEYS = Object.freeze(['language','ainow_lang','ainow-lang','theme','ainow-theme']);
const BUILDER_FIELDS = ['framework','name','role','domain','expertise','focus','tone','methodology','capabilities','context','input_format','examples','task','output_format'];
const isBusinessValue = (key, value) => {
  if (typeof value !== 'string') return false;
  if (['language','ainow_lang','ainow-lang'].includes(key)) return ['en','mk','sq'].includes(value);
  if (['theme','ainow-theme'].includes(key)) return ['light','dark'].includes(value);
  if (BUSINESS_VIEW_KEYS.includes(key)) return ['grid','compact','table'].includes(value);
  if (key === 'ainow_scratchpad') return true;
  try {
    const data = JSON.parse(value);
    if (key === 'ainow_builder_state') return !!data && typeof data === 'object' && !Array.isArray(data)
      && BUILDER_FIELDS.every(field => !Object.hasOwn(data,field) || typeof data[field] === 'string')
      && (!Object.hasOwn(data,'constraints') || Array.isArray(data.constraints) && data.constraints.every(item => typeof item === 'string'));
    if (!Array.isArray(data)) return false;
    if (key === 'ainow_recent_items') return data.every(item => item && typeof item === 'object' && !Array.isArray(item) && ['string','number'].includes(typeof item.id) && ['title','type','url'].every(field => typeof item[field] === 'string'));
    return data.every(item => typeof item === 'string' || typeof item === 'number' && Number.isFinite(item));
  } catch (_) { return false; }
};
const parseBusinessBackup = raw => {
  if (typeof raw !== 'string' || raw.length > 2 * 1024 * 1024) throw new Error('Invalid backup');
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid backup');
  const result = Object.create(null);
  for (const key of [...BUSINESS_DATA_KEYS, ...BUSINESS_PREFERENCE_KEYS]) if (Object.hasOwn(data,key) && isBusinessValue(key,data[key])) result[key] = data[key];
  if (!Object.keys(result).length) throw new Error('Not a Business backup');
  return result;
};

const promptKey = prompt => 'prompt:' + encodeURIComponent(String(prompt.category || '')) + ':' + encodeURIComponent(String(prompt.id));
const promptHref = prompt => '#/prompt/' + encodeURIComponent(String(prompt.category || '')) + '/' + encodeURIComponent(String(prompt.id));
const isPromptFavorite = (prompt, saved) => saved.has(promptKey(prompt)) || saved.has(prompt.id) || saved.has(String(prompt.id));
const togglePromptFavorite = (saved, prompt) => {
  const keys = new Set([promptKey(prompt), prompt.id, String(prompt.id)]);
  return saved.some(key => keys.has(key)) ? saved.filter(key => !keys.has(key)) : [...saved, promptKey(prompt)];
};
const findPromptForHash = (prompts, hash) => {
  if (!hash.startsWith('#/prompt/')) return null;
  try {
    const parts = hash.slice('#/prompt/'.length).split('/').map(decodeURIComponent);
    if (parts.length === 1) return prompts.find(prompt => String(prompt.id) === parts[0]) || null;
    if (parts.length === 2) return prompts.find(prompt => String(prompt.category || '') === parts[0] && String(prompt.id) === parts[1]) || null;
  } catch (_) {}
  return null;
};

const restoreBusinessBackup = (storage, data) => {
  const changes={...data},language=changes.ainow_lang||changes['ainow-lang']||changes.language,theme=changes['ainow-theme']||changes.theme;
  if(language!==undefined)for(const key of ['language','ainow_lang','ainow-lang'])changes[key]=language;
  if(theme!==undefined)for(const key of ['theme','ainow-theme'])changes[key]=theme;
  const size = value => value === null ? 0 : value.length;
  const shrinkingFirst = entries => entries.map(([key,value]) => [key,value,size(value) - size(storage.getItem(key))]).sort((a,b) => a[2] - b[2]);
  const previous = Object.keys(changes).map(key => [key, storage.getItem(key)]);
  try { for (const [key,value] of shrinkingFirst(Object.entries(changes))) storage.setItem(key,value); }
  catch (error) {
    for (const [key,value] of shrinkingFirst(previous)) { try { value === null ? storage.removeItem(key) : storage.setItem(key,value); } catch (_) {} }
    throw error;
  }
};

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const copyTextToClipboard = value => AINOWUi.copyText(value);

  __exports.useDebounce = useDebounce;
  __exports.copyTextToClipboard = copyTextToClipboard;
  __exports.promptKey = promptKey;
  __exports.promptHref = promptHref;
  __exports.isPromptFavorite = isPromptFavorite;
  __exports.togglePromptFavorite = togglePromptFavorite;
  __exports.findPromptForHash = findPromptForHash;
  __exports.BUSINESS_WORK_KEYS = BUSINESS_WORK_KEYS;
  __exports.BUSINESS_DATA_KEYS = BUSINESS_DATA_KEYS;
  __exports.BUSINESS_PREFERENCE_KEYS = BUSINESS_PREFERENCE_KEYS;
  __exports.isBusinessValue = isBusinessValue;
  __exports.parseBusinessBackup = parseBusinessBackup;
  __exports.restoreBusinessBackup = restoreBusinessBackup;
})();
