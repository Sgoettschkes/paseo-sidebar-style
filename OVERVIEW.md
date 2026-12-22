Restyles Paseo's default sidebar so projects, workspaces and agent status are easier to tell apart.

Project names are bigger and bold, with more space above each project. Each project's workspaces are indented, in smaller text, behind a rail in the colour of the project's letter icon. Projects with an image icon get the colour Paseo would give their letter icon.

Each workspace row shows Paseo's status across the whole row, in the pinned section too: an amber wash when an agent needs input, red when one failed, green when one finished and you have not viewed it yet, and a band sweeping across the row while an agent is working or waiting. A collapsed project's header row shows the status Paseo gives its hidden workspaces in the same way. With reduced motion turned on, the sweep holds still.

The workspace you have open gets a ring in its project's colour and bold text. Pinned workspaces show no project colour in the sidebar, so their ring uses the theme's accent colour.

Status and accent colours follow the active theme. The plugin adds a stylesheet to the app and targets the sidebar's test IDs. Paseo does not offer a plugin API for styling the default sidebar, so a Paseo release that renames those IDs stops the styling until the plugin is updated. Nothing breaks when that happens; the sidebar just looks like the default again. Pinned rows are matched on their English status labels, so another app language leaves them unwashed.

It works in the desktop and web apps. The mobile apps have no stylesheet to change, so they show the default sidebar. The styling applies when the sidebar is grouped by project. The plugin requires Paseo 0.22.2 or later, has no settings, reads nothing outside the app, and sends nothing anywhere.
