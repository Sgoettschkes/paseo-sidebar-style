import { identityColor } from "./identity";

// The sidebar changes this plugin makes, on top of Paseo's default sidebar.
//
// Paseo's sidebar renders each project as
//   div[role="group"][aria-label=<project name>]
//     div > [data-testid="sidebar-project-row-<project key>"]
//     div > … > [data-testid="sidebar-workspace-row-…"]…
// The list div carries [data-testid="sidebar-workspace-list-<project key>"], except under Manual
// sort, where it is a drag-and-drop list without one; so the list is found as the group's child
// that holds workspace rows. These test IDs are not a public API, so a Paseo release can change
// them.
const PROJECT_ROW_PREFIX = "sidebar-project-row-";
export const PROJECT_ROW = `[data-testid^="${PROJECT_ROW_PREFIX}"]`;
const PROJECT_GROUP = `[role="group"]:has(${PROJECT_ROW})`;
const WORKSPACE_ROW = '[data-testid^="sidebar-workspace-row-"]';
const WORKSPACE_LIST = `${PROJECT_GROUP} > :has(${WORKSPACE_ROW})`;

// Project headers: names bigger and bold, with more space above each project.
const PROJECT_HEADERS = `
${PROJECT_GROUP} > div:has(> ${PROJECT_ROW}) { padding-top: 8px; }
${PROJECT_ROW} div[dir="auto"] { font-size: 15px !important; font-weight: 600 !important; }
`;

// Workspaces: indented under their project, with smaller text.
const WORKSPACES = `
${WORKSPACE_LIST} { position: relative; padding-left: 14px; }
${WORKSPACE_LIST} ${WORKSPACE_ROW} div[dir="auto"] { font-size: 13px !important; }
`;

// A rail beside each project's workspaces, in the colour of the project's letter icon. The colour
// is set per project group by railCss.
const RAIL = `
${WORKSPACE_LIST}::before { content: ""; position: absolute; left: 6px; top: 2px; bottom: 2px; width: 3px; border-radius: 3px; background: var(--project-rail); opacity: 0.75; pointer-events: none; }
`;

// Status colours: the active theme's status-dot colours, so a wash matches the row's dot and
// follows theme changes. Paseo's styling library (Unistyles) writes every colour of the active
// theme onto the page as a CSS variable named after its theme key, e.g. colors.statusDotWarning →
// --colors-status-dot-warning. These names are not a public API, so a Paseo release can change them.
const STATUS_COLOURS = {
  needs_input: "var(--colors-status-dot-warning)",
  failed: "var(--colors-status-dot-danger)",
  attention: "var(--colors-status-dot-success)",
} as const;
const RUNNING_COLOUR = "var(--colors-status-dot-running)";
const ACCENT_COLOUR = "var(--colors-accent)";
// `colour` at `percent` opacity.
const fade = (colour: string, percent: number) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;
type WashedStatus = keyof typeof STATUS_COLOURS;
type Status = WashedStatus | "running" | "waiting";

// A row in Paseo's status `status`. A workspace row in a project shows
//   [data-testid="workspace-status-indicator-<status>"]
// A pinned row shows its project's icon instead, whose status badge has no status in its test ID,
// only a localized label, so it is matched on the English label. Another app language leaves
// pinned rows unwashed. A collapsed project's header row shows
//   [data-testid="project-status-indicator-<status>"]
// carrying Paseo's most urgent status among the workspaces it hides.
const PINNED_LABELS: Record<Status, string> = {
  needs_input: "Needs input",
  failed: "Failed",
  attention: "Ready to review",
  running: "Working",
  waiting: "Waiting",
};
const rowIn = (status: Status) =>
  `:is(${[
    `${WORKSPACE_ROW}:has([data-testid="workspace-status-indicator-${status}"])`,
    `${WORKSPACE_ROW}:has([data-testid^="sidebar-row-project-icon-"] [role="status"][aria-label="${PINNED_LABELS[status]}"])`,
    `${PROJECT_ROW}:has([data-testid="project-status-indicator-${status}"])`,
  ].join(", ")})`;

// The wash fades from the left to nothing at 85% of the row. It is a background image, so Paseo's
// hover and selected background colours still show through.
const wash = (colour: string) =>
  `background-image: linear-gradient(90deg, ${fade(colour, 28)}, ${fade(colour, 4)} 85%) !important;`;
const STATUS_WASH = (Object.keys(STATUS_COLOURS) as WashedStatus[])
  .map((status) => `${rowIn(status)} { ${wash(STATUS_COLOURS[status])} }`)
  .join("\n");

// While an agent works, or waits on background work or other agents: a faint tint and a band
// sweeping across the row. With reduced motion the band holds still as a flat tint.
const sweeping = `:is(${rowIn("running")}, ${rowIn("waiting")})`;
const SWEEP = `
${sweeping} { position: relative; overflow: hidden; background-image: linear-gradient(${fade(RUNNING_COLOUR, 8)}, ${fade(RUNNING_COLOUR, 8)}) !important; }
${sweeping}::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(100deg, transparent 20%, ${fade(RUNNING_COLOUR, 30)} 50%, transparent 80%); background-size: 200% 100%; animation: sidebar-style-sweep 1.8s linear infinite; }
@media (prefers-reduced-motion: reduce) { ${sweeping}::after { animation: none; background: ${fade(RUNNING_COLOUR, 12)}; } }
@keyframes sidebar-style-sweep { from { background-position: 150% 0; } to { background-position: -50% 0; } }
`;

// The open workspace: a ring in its project's colour and bold text, so it stays findable whatever
// its status colour. Paseo sets aria-selected on the open row. The ring is an outline because
// outlines paint above the row's content and the sweep. Pinned rows sit outside any project group,
// so they have no --project-rail and use the active theme's accent.
const OPEN_ROW = `${WORKSPACE_ROW}[aria-selected="true"]`;
const OPEN_WORKSPACE = `
${OPEN_ROW} { outline: 1.5px solid var(--project-rail, ${ACCENT_COLOUR}) !important; outline-offset: -1.5px !important; }
${OPEN_ROW} div[dir="auto"] { font-weight: 600 !important; }
`;

export const SIDEBAR_CSS = [PROJECT_HEADERS, WORKSPACES, RAIL, STATUS_WASH, SWEEP, OPEN_WORKSPACE].join("\n");

/** Rail colours for the project groups on the page, given their project rows' test IDs. */
export function railCss(projectRowTestIds: Iterable<string>): string {
  const rules: string[] = [];
  for (const testId of projectRowTestIds) {
    if (!testId.startsWith(PROJECT_ROW_PREFIX)) continue;
    const colour = identityColor(testId.slice(PROJECT_ROW_PREFIX.length));
    rules.push(`[role="group"]:has([data-testid=${JSON.stringify(testId)}]) { --project-rail: ${colour}; }`);
  }
  return rules.join("\n");
}
