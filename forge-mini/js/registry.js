// Shared typed command registry. The browser tool, the Node runner and skills
// all register and run commands here, so /help always lists what is loaded.
/**
 * @typedef {'string'|'text'|'int'|'number'|'enum'|'bool'|'pairs'} ArgType
 * @typedef {{name:string,type:ArgType,required?:boolean,values?:string[],help?:string,default?:any}} ArgSpec
 * @typedef {{name:string,summary:string,args?:ArgSpec[],flags?:ArgSpec[],skill?:string,run:(ctx:object,args:object)=>Promise<any>|any}} Command
 */
export function createRegistry() {
  /** @type {Map<string, Command>} */
  const commands = new Map();
  const usage = c => '/' + c.name + (c.args || []).map(a => a.required ? ` <${a.name}>` : ` [${a.name}]`).join('') + (c.flags || []).map(f => ` [--${f.name}${f.type === 'bool' ? '' : ' ' + (f.values ? f.values.join('|') : f.type)}]`).join('');
  function coerce(spec, raw) {
    if (raw === undefined) { if (spec.required) throw new Error(`${spec.name} is needed`); return spec.default; }
    switch (spec.type) {
      case 'int': { const n = Number(raw); if (!Number.isInteger(n)) throw new Error(`${spec.name} must be a whole number`); return n; }
      case 'number': { const n = Number(raw); if (!Number.isFinite(n)) throw new Error(`${spec.name} must be a number`); return n; }
      case 'enum': if (!spec.values.includes(raw)) throw new Error(`${spec.name} must be one of ${spec.values.join(', ')}`); return raw;
      case 'bool': return raw === true || raw === 'true';
      case 'pairs': return Object.fromEntries(String(raw).split(/\s+/).filter(Boolean).map(p => { const i = p.indexOf('='); if (i < 1) throw new Error(`"${p}" should look like slot=item`); return [p.slice(0, i), p.slice(i + 1)]; }));
      default: return String(raw);
    }
  }
  const tokens = s => [...s.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);
  return {
    register(cmd) { if (!/^[a-z]+( [a-z]+)?$/.test(cmd.name)) throw new Error('bad command name ' + cmd.name); commands.set(cmd.name, cmd); return () => commands.delete(cmd.name); },
    list() { return [...commands.values()].sort((a, b) => a.name.localeCompare(b.name)); },
    get: name => commands.get(name),
    usage: name => usage(commands.get(name)),
    // Commands that start with what has been typed, for the suggestion list.
    complete(input) { const s = input.replace(/^\//, '').toLowerCase(); return this.list().filter(c => c.name.startsWith(s) || s.startsWith(c.name + ' ')).map(c => ({ name: c.name, usage: usage(c), summary: c.summary })); },
    parse(input) {
      if(typeof input!=='string'||input.length>4096)throw new Error('Command exceeds text limit');
      const line = input.trim().replace(/^\//, ''), words = line.split(/\s+/);
      const name = commands.has(words.slice(0, 2).join(' ')) ? words.slice(0, 2).join(' ') : words[0];
      const cmd = commands.get(name); if (!cmd) throw new Error(`No /${words[0]} command. Type /help to see them.`);
      const rest = tokens(line.slice(name.length)), pos = [], flag = {};
      for (let i = 0; i < rest.length; i++) {
        const t = rest[i];
        if (t.startsWith('--')) { const f = (cmd.flags || []).find(x => x.name === t.slice(2)); if (!f) throw new Error(`/${name} has no ${t}`); flag[f.name] = f.type === 'bool' ? true : rest[++i]; }
        else pos.push(t);
      }
      const args = {}, specs = cmd.args || [];
      specs.forEach((a, i) => { const last = i === specs.length - 1 && (a.type === 'text' || a.type === 'pairs'); args[a.name] = coerce(a, last ? (pos.slice(i).join(' ') || undefined) : pos[i]); });
      for (const f of cmd.flags || []) args[f.name] = coerce({ ...f, required: false }, flag[f.name]);
      return { cmd, args };
    },
    async run(input, ctx) { const { cmd, args } = this.parse(input); return cmd.run(ctx, args); },
  };
}
