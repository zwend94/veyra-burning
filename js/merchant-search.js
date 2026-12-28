// Merchant search works only on the rows already disclosed by the current
// catalogue, not hidden regional stock or a second price/transaction system.
import {normalizeSearch} from './destination-search.js';
export function matchesMerchant(name,category,query){
  const q=normalizeSearch(query);
  if(!q)return true;
  const fields=[normalizeSearch(name),normalizeSearch(category)];
  return q.split(' ').every(word=>fields.some(text=>text.includes(word)));
}
// A query may hide the current selection but must not silently switch the
// pending transaction to another row. The caller keeps its key and quantity
// until the player explicitly selects a different row or clears search.
export function catalogueSelection(rows,key,selected,query,auto=true){
  const found=rows.find(row=>key(row)===selected);
  return found||(!normalizeSearch(query)&&auto?rows[0]:null)||null;
}
