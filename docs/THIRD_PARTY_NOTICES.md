# Third-party notices

## ets2la_telemetry v1.0.2

TORVEX's optional telemetry adapter uses the separate-process Python client
from the ETS2LA telemetry project.

- Upstream: https://github.com/ETS2LA/telemetry
- Pinned tag: https://github.com/ETS2LA/telemetry/tree/v1.0.2
- Release DLL: https://github.com/ETS2LA/telemetry/releases/tag/v1.0.2
- License: GNU General Public License v3.0 (GPL-3.0)
- The upstream project and its license are not owned by TORVEX.

The game plugin DLL is fetched directly from the upstream release only after
the user selects Install telemetry plugin in TORVEX. TORVEX verifies the
download's SHA-256 before placing it in the ETS2 plugin directory. The
third-party adapter remains a separate executable and exchanges data with the
TORVEX desktop process over authenticated localhost HTTP.

The TORVEX telemetry-agent source is in src/telemetry-agent/ and is licensed
under GPL-3.0-or-later. See src/telemetry-agent/LICENSE.

Before public commercial distribution, review the applicable GPL obligations
for the separate adapter and preserve its source and license notices.
