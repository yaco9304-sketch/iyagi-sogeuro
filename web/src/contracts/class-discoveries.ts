import { array, numeric, object, text } from './common.ts';

export function parseDiscoveries(value:unknown) {
  if (value == null) return null;
  const map = object(value);
  return {kind:map.kind === 'route' ? 'route' : 'ending', total:numeric(map.total), roles:array(map.roles,text), endings:array(map.endings,v => {
    const e = object(v);
    return {id:text(e.id), title:text(e.title)};
  })};
}
