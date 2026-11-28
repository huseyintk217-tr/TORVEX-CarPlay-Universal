#!/usr/bin/env python3
"""
TORVEX Telemetry Agent
Separate-process adapter between ETS2LA's shared-memory telemetry reader and
TORVEX's authenticated localhost HTTP bridge.

This adapter is distributed under GPL-3.0-or-later because it uses the
ets2la_telemetry Python client (v1.0.2).
"""
from __future__ import annotations

import json
import os
import signal
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

STOP = False
ENDPOINT = os.environ.get("TORVEX_TELEMETRY_URL", "http://127.0.0.1:17650/api/v1/telemetry")
TOKEN = os.environ.get("TORVEX_TELEMETRY_TOKEN", "")


def _stop(_signum, _frame):
    global STOP
    STOP = True


def _number(value):
    try:
        result = float(value)
        if result == result and abs(result) != float("inf"):
            return result
    except (TypeError, ValueError, OverflowError):
        pass
    return None


def _decode(value):
    if isinstance(value, bytes):
        return value.split(b"\0", 1)[0].decode("utf-8", "replace")
    return str(value or "")


def build_payload(snapshot):
    """Convert ETS2LA's documented units and fields into TORVEX schema v1."""
    truck = snapshot.truck
    game = snapshot.game
    speed_ms = _number(truck.speed)
    rpm = _number(truck.engine_rpm)
    gear = _number(truck.displayed_gear)
    fuel = _number(truck.fuel)
    capacity = _number(truck.fuel_capacity)
    speed_limit_ms = _number(truck.navigation_speed_limit)
    nav_distance = _number(truck.navigation_distance)

    fuel_percent = None
    if fuel is not None and capacity is not None and capacity > 0:
        fuel_percent = max(0.0, min(100.0, fuel / capacity * 100.0))

    return {
        "schemaVersion": 1,
        "source": "ets2la_telemetry-v1.0.2",
        "game": "ets2" if int(game.id) == 1 else "ats",
        "truck": {
            "speedKmh": abs(speed_ms) * 3.6 if speed_ms is not None else None,
            "rpm": rpm,
            "gear": int(gear) if gear is not None else None,
            "fuelPercent": fuel_percent,
            "fuelLiters": fuel,
            "engineOn": bool(truck.engine_enabled),
            "cruiseControlOn": bool(truck.cruise_control_enabled),
            "brandId": _decode(truck.brand_id),
            "truckId": _decode(truck.id),
            "truckName": _decode(truck.name),
        },
        "navigation": {
            "speedLimitKmh": max(0.0, speed_limit_ms) * 3.6 if speed_limit_ms is not None else None,
            "distanceMeters": max(0.0, nav_distance) if nav_distance is not None else None,
        },
        "gameState": {"paused": bool(game.paused)},
    }


def post_payload(payload):
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    request = Request(
        ENDPOINT,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {TOKEN}",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=0.8) as response:
            return 200 <= response.status < 300
    except (HTTPError, URLError, TimeoutError, OSError):
        # The app may be starting/stopping. Retry on the next telemetry frame.
        return False


def run():
    if len(TOKEN) < 32:
        return 2

    from ets2la_telemetry import TelemetryReader

    reader = TelemetryReader()
    last_frame = -1
    inactive_since = None
    try:
        while not STOP:
            try:
                snapshot = reader.get_latest_telemetry(copy=True)
                if snapshot is not None and snapshot.valid and snapshot.game.id == 1 and snapshot.truck.present:
                    if snapshot.frame_index != last_frame:
                        post_payload(build_payload(snapshot))
                        last_frame = snapshot.frame_index
                    inactive_since = None
                else:
                    stats = reader.stats()
                    if stats is not None and not stats.active:
                        inactive_since = inactive_since or time.monotonic()
                        if time.monotonic() - inactive_since >= 1.0:
                            reader.close()
                            reader = TelemetryReader()
                            inactive_since = None
                time.sleep(0.05)
            except (OSError, RuntimeError, ValueError):
                try:
                    reader.close()
                except Exception:
                    pass
                time.sleep(0.5)
                reader = TelemetryReader()
    finally:
        reader.close()
    return 0


if __name__ == "__main__":
    signal.signal(signal.SIGINT, _stop)
    if hasattr(signal, "SIGTERM"):
        signal.signal(signal.SIGTERM, _stop)
    raise SystemExit(run())
