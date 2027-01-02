import { indexManifests, isGalacticId, isRecord, validateDependencies, withinEra } from './galactic-expansions.js';

export const GALACTIC_STATE_KEY = 'galacticContinuity';
export const GALACTIC_STATE_VERSION = 1;
const canon = new Set(['established', 'disputed', 'provisional', 'possible']);
const relationships = new Set(['parent', 'family', 'mentor', 'apprentice', 'personal', 'rival']);
const scalar = value => typeof value === 'boolean' || Number.isSafeInteger(value) ||
  (typeof value === 'string' && value.length <= 160);
const variables = value => isRecord(value) && Object.entries(value).every(([key, val]) => isGalacticId(key) && scalar(val));
const accessible = (pack, registry) => pack == null || registry.accessible(pack);
const activeAt = (c, year) => c && withinEra(c.birth, c.death ?? Number.MAX_SAFE_INTEGER, year);
const uniqueIds = values => Array.isArray(values) && values.every(isGalacticId) && new Set(values).size === values.length;

export function createNarrativeRegistry({ eras, history = [], characters, campaigns }, expansions, geography) {
  const dates = indexManifests(eras, 'era');
  const people = indexManifests(characters, 'character');
  const stories = indexManifests(campaigns, 'campaign');
  const events = indexManifests(history, 'historical event');
  const graphs = new Map();

  for (const era of dates.values()) {
    if (!Number.isSafeInteger(era.end) || !withinEra(era.start, era.end, era.start) || !canon.has(era.canon)) {
      throw new Error(`Invalid era: ${era.id}`);
    }
  }
  for (const event of events.values()) {
    const era = dates.get(event.era);
    if (!era || !withinEra(era.start, era.end, event.year) || !canon.has(event.canon) ||
        (event.pack != null && !expansions.registered(event.pack))) throw new Error(`Invalid historical event: ${event.id}`);
  }
  for (const person of people.values()) {
    const { id, pack, birth, death, beliefs, availability, ties, memberships, succession } = person;
    if ((expansions.owner('character', id) !== (pack ?? undefined)) ||
        !Number.isSafeInteger(birth) || (death != null && (!Number.isSafeInteger(death) || death < birth)) ||
        !uniqueIds(beliefs) || !Array.isArray(ties) || !Array.isArray(memberships) || !Array.isArray(succession) ||
        !uniqueIds(availability) || availability.some(id => !expansions.registered(id))) {
      throw new Error(`Invalid character manifest: ${id}`);
    }
    for (const tie of ties) {
      if (!isRecord(tie) || tie.to === id || !relationships.has(tie.kind) ||
          !activeAt(person, tie.year) || !activeAt(people.get(tie.to), tie.year) ||
          (tie.kind === 'parent' && people.get(tie.to).birth >= person.birth)) {
        throw new Error(`Invalid character relationship: ${id}`);
      }
    }
    for (const membership of memberships) {
      if (!isRecord(membership) || !isGalacticId(membership.institution) || !isGalacticId(membership.role) ||
          !activeAt(person, membership.start) || (membership.end != null &&
          (!activeAt(person, membership.end) || membership.end < membership.start))) {
        throw new Error(`Invalid institutional membership: ${id}`);
      }
    }
    for (const record of succession) {
      if (!isRecord(record) || record.to === id || !isGalacticId(record.role) ||
          !activeAt(person, record.year) || !activeAt(people.get(record.to), record.year)) {
        throw new Error(`Invalid character succession: ${id}`);
      }
    }
  }

  for (const story of stories.values()) {
    const { id, pack, start, end, cast, defaults, requires, imports, regions, replay } = story;
    const era = dates.get(story.era);
    const owner = expansions.registered(pack);
    if (!era || !withinEra(era.start, era.end, start) || !withinEra(start, era.end, end) ||
        expansions.owner('campaign', id) !== (pack ?? undefined) ||
        (pack != null && (!owner || owner.chronology.era !== story.era ||
          !withinEra(owner.chronology.start, owner.chronology.end, start) || end > owner.chronology.end)) ||
        !uniqueIds(cast) || !uniqueIds(regions) || !uniqueIds(requires) || !variables(defaults) ||
        !Array.isArray(imports) || !['never', 'review'].includes(replay) || !Array.isArray(story.nodes)) {
      throw new Error(`Invalid campaign manifest: ${id}`);
    }
    // All campaign regions are mandatory for getStory. Validate their actual
    // authoring ancestry even while disabled, so a missing or optional-only
    // dependency cannot silently hide an independently released campaign.
    const allowedRegionPacks = new Set(pack == null ? [] : [pack]);
    const pendingRegionPacks = [...(owner?.required ?? [])];
    while (pendingRegionPacks.length) {
      const dependency = pendingRegionPacks.pop().id;
      if (allowedRegionPacks.has(dependency)) continue;
      allowedRegionPacks.add(dependency);
      pendingRegionPacks.push(...expansions.registered(dependency).required);
    }
    for (const region of regions) {
      const regionPacks = geography.registeredRegionPacks(region);
      if (regionPacks === undefined) throw new Error(`Unknown campaign region: ${id} / ${region}`);
      const missing = regionPacks.find(dependency => !allowedRegionPacks.has(dependency));
      if (missing) throw new Error(`Campaign region requires pack ${missing}: ${id} / ${region}`);
    }
    for (const character of cast.map(id => people.get(id))) {
      if (!activeAt(character, start) || !activeAt(character, end) ||
          (character.availability.length && !character.availability.includes(pack)) ||
          (character.pack != null && character.pack !== pack && !owner?.required.some(dep => dep.id === character.pack))) {
        throw new Error(`Character unavailable in ${id}: ${character?.id}`);
      }
    }
    for (const dep of requires) {
      const source = stories.get(dep);
      if (!source || source.end > start ||
          (source.pack != null && pack !== source.pack && !owner?.required.some(pack => pack.id === source.pack))) {
        throw new Error(`Invalid chronological campaign prerequisite: ${id} requires ${dep}`);
      }
    }
    const imported = new Set();
    for (const item of imports) {
      const source = stories.get(item?.campaign);
      if (!source || source.id === id || source.end > start || !Object.hasOwn(source.defaults ?? {}, item.key) ||
          !Object.hasOwn(defaults, item.as) || imported.has(item.as) ||
          typeof source.defaults[item.key] !== typeof defaults[item.as]) throw new Error(`Invalid narrative import: ${id}`);
      imported.add(item.as);
    }
    const nodes = indexManifests(story.nodes, 'quest node');
    if (!nodes.has(story.entry)) throw new Error(`Missing entry node: ${id}`);
    for (const node of nodes.values()) {
      if (!Array.isArray(node.choices) || typeof node.terminal !== 'boolean' ||
          node.terminal === Boolean(node.choices.length)) throw new Error(`Invalid quest node: ${id}/${node.id}`);
      indexManifests(node.choices, 'branch choice');
      for (const choice of node.choices) {
        if (!nodes.has(choice.to) || !variables(choice.when) || !variables(choice.set) ||
            [choice.when, choice.set].some(record => Object.entries(record).some(([key, val]) =>
              !Object.hasOwn(defaults, key) || typeof defaults[key] !== typeof val))) {
          throw new Error(`Invalid branch choice: ${id}/${node.id}/${choice.id}`);
        }
      }
    }
    const inbound = new Map();
    const terminals = [];
    for (const node of nodes.values()) {
      if (node.terminal) terminals.push(node.id);
      for (const choice of node.choices) {
        if (!inbound.has(choice.to)) inbound.set(choice.to, []);
        inbound.get(choice.to).push(node.id);
      }
    }
    const visited = new Set();
    const stack = [story.entry];
    while (stack.length) {
      const node = nodes.get(stack.pop());
      if (visited.has(node.id)) continue;
      visited.add(node.id);
      stack.push(...node.choices.map(choice => choice.to));
    }
    const reachableEnd = new Set();
    while (terminals.length) {
      const id = terminals.pop();
      if (reachableEnd.has(id)) continue;
      reachableEnd.add(id);
      for (const prior of inbound.get(id) ?? []) terminals.push(prior);
    }
    if (visited.size !== nodes.size || reachableEnd.size !== nodes.size) {
      throw new Error(`Unreachable quest graph or ending: ${id}`);
    }
    graphs.set(id, nodes);
  }
  validateDependencies(stories, story => [...story.requires, ...story.imports.map(item => item.campaign)], 'campaign');

  const getStory = id => {
    const story = stories.get(id);
    return story && accessible(story.pack, expansions) &&
      story.regions.every(region => geography.get(region)?.kind === 'region') ? story : undefined;
  };
  const getProgress = (flags, id) => {
    const state = flags?.[GALACTIC_STATE_KEY];
    const saved = state?.version === GALACTIC_STATE_VERSION && Object.hasOwn(state.campaigns ?? {}, id) && state.campaigns[id];
    const story = getStory(id);
    const node = story && graphs.get(id).get(saved?.node);
    if (!node || !variables(saved.variables) ||
        Object.keys(saved.variables).length !== Object.keys(story.defaults).length ||
        Object.entries(saved.variables).some(([key, val]) => !Object.hasOwn(story.defaults, key) ||
          typeof story.defaults[key] !== typeof val)) return null;
    return { node: node.id, completed: node.terminal, variables: { ...saved.variables } };
  };
  function store(flags, id, progress) {
    const former = flags?.[GALACTIC_STATE_KEY];
    if (former != null && (former.version !== GALACTIC_STATE_VERSION || !isRecord(former.campaigns))) return null;
    return { ...flags, [GALACTIC_STATE_KEY]: { version: GALACTIC_STATE_VERSION,
      campaigns: { ...former?.campaigns, [id]: progress } } };
  }

  return Object.freeze({
    campaign: getStory,
    character(id, year) {
      const person = people.get(id);
      if (!activeAt(person, year) || !accessible(person.pack, expansions)) return undefined;
      return { ...person,
        ties: person.ties.filter(tie => tie.year <= year && accessible(people.get(tie.to).pack, expansions)),
        succession: person.succession.filter(s => s.year <= year && accessible(people.get(s.to).pack, expansions)),
        memberships: person.memberships.filter(m => m.start <= year && (m.end == null || year <= m.end)),
      };
    },
    events: () => [...events.values()].filter(event => accessible(event.pack, expansions)),
    progress: getProgress,
    start(flags, id) {
      const story = getStory(id);
      // An unrecognized existing record is recoverable data, not a new game.
      const saved = flags?.[GALACTIC_STATE_KEY]?.campaigns;
      if (!story || (saved != null && Object.hasOwn(saved, id)) || story.requires.some(dep => !getProgress(flags, dep)?.completed)) return null;
      const vars = { ...story.defaults };
      for (const item of story.imports) {
        const record = getProgress(flags, item.campaign);
        if (record?.completed) vars[item.as] = record.variables[item.key];
      }
      return store(flags, id, { node: story.entry, variables: vars });
    },
    choose(flags, id, choiceId) {
      const progress = getProgress(flags, id);
      if (!progress || progress.completed) return null;
      const choice = graphs.get(id).get(progress.node).choices.find(c => c.id === choiceId);
      if (!choice || Object.entries(choice.when).some(([key, val]) => progress.variables[key] !== val)) return null;
      return store(flags, id, { node: choice.to, variables: { ...progress.variables, ...choice.set } });
    },
  });
}
