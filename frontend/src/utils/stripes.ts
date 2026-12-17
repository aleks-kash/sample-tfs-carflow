/**
 * Predefined motorsport racing stripe tricolor palettes.
 */
const a_stripe_palettes: Array<[string, string, string]> = [
  ['#e0612a', '#f7f1e3', '#1d3557'],
  ['#1f5e3b', '#f7f1e3', '#133a24'],
  ['#b3261e', '#f7f1e3', '#22292b'],
  ['#1d3557', '#f7f1e3', '#13243b'],
  ['#6d7378', '#f7f1e3', '#3b4045'],
];

/**
 * Returns a deterministic tricolor racing stripe tuple for a given entity ID.
 *
 * @param i_entity_id Numeric entity identifier.
 * @returns Tuple of three hex colors.
 */
export function getStripeColors(i_entity_id: number): [string, string, string] {
  const i_index = Math.abs(i_entity_id) % a_stripe_palettes.length;
  return a_stripe_palettes[i_index];
}

