import importlib.util
import pathlib
import unittest
from types import SimpleNamespace

module_path = pathlib.Path(__file__).with_name("agent.py")
spec = importlib.util.spec_from_file_location("torvex_agent", module_path)
agent = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agent)


def make_snapshot():
    truck = SimpleNamespace(
        speed=13.8888889,
        engine_rpm=1200.0,
        displayed_gear=8,
        fuel=300.0,
        fuel_capacity=600.0,
        navigation_speed_limit=22.2222222,
        navigation_distance=12500.0,
        engine_enabled=True,
        cruise_control_enabled=False,
        brand_id=b"scania\0",
        id=b"vehicle.scania.s_2016\0",
        name=b"Scania S\0",
        present=True,
    )
    game = SimpleNamespace(id=1, paused=False)
    return SimpleNamespace(truck=truck, game=game)


class TelemetryAgentTests(unittest.TestCase):
    def test_payload_converts_units_and_extracts_scania(self):
        payload = agent.build_payload(make_snapshot())
        self.assertAlmostEqual(payload["truck"]["speedKmh"], 50.0, places=3)
        self.assertAlmostEqual(payload["navigation"]["speedLimitKmh"], 80.0, places=3)
        self.assertEqual(payload["truck"]["gear"], 8)
        self.assertEqual(payload["truck"]["fuelPercent"], 50.0)
        self.assertEqual(payload["truck"]["brandId"], "scania")
        self.assertEqual(payload["truck"]["truckName"], "Scania S")
        self.assertEqual(payload["game"], "ets2")

    def test_reverse_speed_is_positive_for_speedlock(self):
        snapshot = make_snapshot()
        snapshot.truck.speed = -5.0
        self.assertAlmostEqual(agent.build_payload(snapshot)["truck"]["speedKmh"], 18.0)

    def test_zero_fuel_capacity_returns_null_percent(self):
        snapshot = make_snapshot()
        snapshot.truck.fuel_capacity = 0
        self.assertIsNone(agent.build_payload(snapshot)["truck"]["fuelPercent"])


if __name__ == "__main__":
    unittest.main()
