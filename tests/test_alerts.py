import pytest
from backend.alerts import (
    initialize,
    get_thresholds,
    update_thresholds,
    evaluate,
    get_alerts,
)


@pytest.fixture
def db(tmp_path):
    path = tmp_path / "test.db"
    initialize(path)
    return path


def test_default_thresholds(db):
    assert get_thresholds(db)["cpu"] == 85


def test_update_threshold(db):
    update_thresholds(db, {"cpu": 70})
    assert get_thresholds(db)["cpu"] == 70


def test_invalid_threshold(db):
    with pytest.raises(ValueError):
        update_thresholds(db, {"cpu": 150})


def test_invalid_metric(db):
    with pytest.raises(ValueError):
        update_thresholds(db, {"unknown": 50})


def test_alert_creation(db):
    evaluate(db, {"cpu": 90, "ram": 40, "disk": 20})
    alerts = get_alerts(db)
    assert len(alerts) == 1
    assert alerts[0]["metric"] == "cpu"
    assert alerts[0]["status"] == "active"


def test_duplicate_prevention(db):
    snapshot = {"cpu": 95, "ram": 40, "disk": 20}
    evaluate(db, snapshot)
    evaluate(db, snapshot)
    assert len(get_alerts(db)) == 1


def test_alert_resolution(db):
    evaluate(db, {"cpu": 95, "ram": 40, "disk": 20})
    evaluate(db, {"cpu": 30, "ram": 40, "disk": 20})
    assert get_alerts(db)[0]["status"] == "resolved"


def test_healthy_system(db):
    evaluate(db, {"cpu": 20, "ram": 30, "disk": 10})
    assert get_alerts(db) == []
