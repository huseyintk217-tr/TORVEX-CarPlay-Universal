# TORVEX Telemetry Agent

A separate Windows helper process that reads ETS2LA telemetry shared memory and
forwards a minimal, authenticated JSON snapshot to the TORVEX desktop app at
127.0.0.1:17650.

## Upstream dependency

- Project: https://github.com/ETS2LA/telemetry
- Pinned version: v1.0.2
- Python client package: ets2la_telemetry
- License: GPL-3.0 (see LICENSE and upstream source)
- The agent is a separate process and communicates with TORVEX over localhost HTTP.

## Data mapping

ETS2LA reports truck speed in m/s; the agent converts it to km/h (absolute
value, including reverse), and reports engine RPM, displayed gear, fuel level,
engine state, cruise-control state, navigation speed limit, and navigation
distance. Only localhost is contacted. Authentication uses a per-install
Bearer token passed to this child process by TORVEX; the token is not embedded
in this executable.

## Build

The Windows CI workflow checks out upstream tag v1.0.2, installs its Python
reader package, and packages this agent with PyInstaller. The ETS2 game plugin
DLL is downloaded from the upstream release by the user's explicit in-app
installation action; it is not bundled into the TORVEX installer.

This helper is not proof of working game integration until tested in ETS2
1.62.3.3s on the target machine.
