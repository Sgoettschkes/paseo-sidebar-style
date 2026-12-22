// A project's identity colour, as Paseo 0.22.2 picks it for the project's letter icon
// (packages/app/src/styles/identity-colors.ts): a hash of the project's view key, the key that
// also ends the sidebar's project test IDs. Paseo can change this in any release; the rail then
// stops matching the icon until this copy is updated.
const IDENTITY_COLORS = [
  "#7a6aa8", // violet
  "#3d7ea6", // sky
  "#388068", // emerald
  "#a4673a", // orange
  "#b05c80", // pink
  "#6a70b8", // indigo
  "#368080", // teal
  "#b06260", // red
  "#8f7838", // amber
  "#5179b0", // blue
];

export function identityColor(projectKey: string): string {
  let hash = 0;
  for (const character of projectKey) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return IDENTITY_COLORS[hash % IDENTITY_COLORS.length];
}
