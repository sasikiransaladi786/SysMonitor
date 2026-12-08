import sqlite3
import time
from contextlib import closing

DEFAULT_THRESHOLDS = {
    "cpu": 85.0,
    "ram": 85.0,
    "disk": 85.0,
}


def initialize(db_path):
    with closing(sqlite3.connect(db_path)) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS thresholds (
                metric TEXT PRIMARY KEY,
                threshold REAL NOT NULL
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                metric TEXT NOT NULL,
                value REAL NOT NULL,
                threshold REAL NOT NULL,
                created_at INTEGER NOT NULL,
                resolved_at INTEGER
            )
        """)

        db.execute("""
            CREATE UNIQUE INDEX IF NOT EXISTS active_alert
            ON alerts(metric)
            WHERE resolved_at IS NULL
        """)

        db.executemany(
            "INSERT OR IGNORE INTO thresholds VALUES (?, ?)",
            DEFAULT_THRESHOLDS.items()
        )


def get_thresholds(db_path):
    with closing(sqlite3.connect(db_path)) as db:
        return dict(db.execute(
            "SELECT metric, threshold FROM thresholds"
        ).fetchall())


def update_thresholds(db_path, values):
    with closing(sqlite3.connect(db_path)) as db, db:
        for metric, threshold in values.items():
            if metric not in DEFAULT_THRESHOLDS:
                raise ValueError("Invalid metric")

            if not 1 <= threshold <= 100:
                raise ValueError("Threshold must be between 1 and 100")

            db.execute(
                "UPDATE thresholds SET threshold=? WHERE metric=?",
                (threshold, metric)
            )

    return get_thresholds(db_path)


def evaluate(db_path, snapshot):
    now = int(time.time())

    with closing(sqlite3.connect(db_path)) as db, db:
        thresholds = dict(db.execute(
            "SELECT metric, threshold FROM thresholds"
        ).fetchall())

        for metric, threshold in thresholds.items():
            value = snapshot[metric]

            if value >= threshold:
                db.execute("""
                    INSERT OR IGNORE INTO alerts
                    (metric, value, threshold, created_at)
                    VALUES (?, ?, ?, ?)
                """, (metric, value, threshold, now))
            else:
                db.execute("""
                    UPDATE alerts SET resolved_at=?
                    WHERE metric=? AND resolved_at IS NULL
                """, (now, metric))


def get_alerts(db_path):
    with closing(sqlite3.connect(db_path)) as db:
        db.row_factory = sqlite3.Row

        rows = db.execute("""
            SELECT * FROM alerts
            ORDER BY created_at DESC, id DESC
            LIMIT 200
        """).fetchall()

        return [
            {
                **dict(row),
                "status": (
                    "active" if row["resolved_at"] is None
                    else "resolved"
                )
            }
            for row in rows
        ]
