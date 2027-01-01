// Which landing-deck construction each Elyndra settlement uses. Data only, so the
// asset catalog can read it without loading the renderer.
const FAMILY=Object.freeze({academy:'civic',forest:'survey',salvage:'service',monastery:'survey',ruins:'survey',archive:'service'});
export const elyndraPadFamily=kind=>FAMILY[kind]||'civic';
