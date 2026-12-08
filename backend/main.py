import os
import time
import sqlite3
import csv
import io
import subprocess
import threading
import socket
import platform
import logging

from pathlib import Path
from contextlib import asynccontextmanager, closing

import psutil

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict

from backend import alerts

BASE = Path(__file__).resolve().parent.parent

DB = Path(
    os.environ.get(
        "SYSMONITOR_DB",
        str(BASE / "metrics.db")
    )
)

logger = logging.getLogger("sysmonitor")


def snapshot():
    net = psutil.net_io_counters()
    disk = psutil.disk_usage("/")

    return {
        "ts": int(time.time()),
        "cpu": psutil.cpu_percent(interval=0.1),
        "ram": psutil.virtual_memory().percent,
        "disk": disk.percent,
        "rx": net.bytes_recv,
        "tx": net.bytes_sent,
    }


def connect():
    db = sqlite3.connect(DB, timeout=10)

    db.execute("""
        CREATE TABLE IF NOT EXISTS metrics (
            ts INTEGER PRIMARY KEY,
            cpu REAL,
            ram REAL,
            disk REAL,
            rx INTEGER,
            tx INTEGER
        )
    """)

    return db


def collect(stop):
    while not stop.is_set():
        try:
            data = snapshot()

            with closing(connect()) as db, db:
                db.execute("""
                    INSERT OR REPLACE INTO metrics
                    VALUES (:ts,:cpu,:ram,:disk,:rx,:tx)
                """, data)

                db.execute(
                    "DELETE FROM metrics WHERE ts < ?",
                    (data["ts"] - 7 * 86400,)
                )

            alerts.evaluate(DB, data)

        except Exception:
            logger.exception("Metric collection failed")

        stop.wait(5)


@asynccontextmanager
async def lifespan(app):
    DB.parent.mkdir(parents=True, exist_ok=True)

    with closing(connect()) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.commit()

    alerts.initialize(DB)

    stop = threading.Event()

    worker = threading.Thread(
        target=collect,
        args=(stop,),
        daemon=True
    )

    worker.start()

    try:
        yield
    finally:
        stop.set()
        worker.join(timeout=12)


app = FastAPI(
    title="SysMonitor",
    version="2.0.0",
    description="Linux Infrastructure Monitoring Platform",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST", "PUT"],
    allow_headers=["*"]
)


class ThresholdUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    cpu: float | None = Field(
        default=None, ge=1, le=100
    )
    ram: float | None = Field(
        default=None, ge=1, le=100
    )
    disk: float | None = Field(
        default=None, ge=1, le=100
    )


@app.get("/api/health")
def health():
    with closing(connect()) as db:
        db.execute("SELECT 1").fetchone()

    return {
        "status": "healthy",
        "version": "2.0.0",
        "database": "connected",
        "timestamp": int(time.time())
    }


@app.get("/api/overview")
def overview():
    data = snapshot()
    thresholds = alerts.get_thresholds(DB)

    active = [
        f"{metric.upper()} exceeds {limit:g}%"
        for metric, limit in thresholds.items()
        if data[metric] >= limit
    ]

    return {
        **data,
        "hostname": socket.gethostname(),
        "os": platform.platform(),
        "uptime": int(time.time() - psutil.boot_time()),
        "cpu_cores": psutil.cpu_count(),
        "memory_total": psutil.virtual_memory().total,
        "disk_total": psutil.disk_usage("/").total,
        "alerts": active,
        "thresholds": thresholds
    }


@app.get("/api/history")
def history():
    with closing(connect()) as db:
        db.row_factory = sqlite3.Row

        rows = db.execute("""
            SELECT * FROM metrics
            ORDER BY ts DESC LIMIT 120
        """).fetchall()

        return [dict(row) for row in reversed(rows)]


@app.get("/api/processes")
def processes():
    rows = []

    for process in psutil.process_iter(
        ["pid", "name", "memory_percent", "status"],
        ad_value=None
    ):
        rows.append(process.info)

    return sorted(
        rows,
        key=lambda row: row["memory_percent"] or 0,
        reverse=True
    )[:50]


@app.get("/api/services")
def services():
    result = []

    for name in ["ssh", "cron", "docker"]:
        try:
            process = subprocess.run(
                ["systemctl", "is-active", name],
                capture_output=True,
                text=True,
                timeout=2
            )

            status = (
                process.stdout.strip()
                or "unavailable"
            )

        except (OSError, subprocess.TimeoutExpired):
            status = "unavailable"

        result.append({
            "name": name,
            "status": status
        })

    return result


@app.get("/api/network")
def network():
    counters = psutil.net_io_counters()
    rows = history()

    download_rate = 0.0
    upload_rate = 0.0
    rate_available = False

    if len(rows) >= 2:
        previous, current = rows[-2:]

        elapsed = current["ts"] - previous["ts"]

        if elapsed > 0 and (
            current["rx"] >= previous["rx"]
            and current["tx"] >= previous["tx"]
        ):
            download_rate = (
                current["rx"] - previous["rx"]
            ) / elapsed

            upload_rate = (
                current["tx"] - previous["tx"]
            ) / elapsed

            rate_available = True

    return {
        "bytes_received": counters.bytes_recv,
        "bytes_sent": counters.bytes_sent,
        "download_bytes_per_second": download_rate,
        "upload_bytes_per_second": upload_rate,
        "rate_available": rate_available
    }


@app.get("/api/thresholds")
def thresholds():
    return alerts.get_thresholds(DB)


@app.put("/api/thresholds")
def update_thresholds(values: ThresholdUpdate):
    updates = values.model_dump(exclude_none=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="Provide at least one threshold"
        )

    try:
        return alerts.update_thresholds(DB, updates)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.get("/api/alerts")
def alert_history():
    return alerts.get_alerts(DB)


@app.post("/api/health-check")
def health_check():
    try:
        process = subprocess.run(
            ["bash", str(BASE / "scripts/health-check.sh")],
            capture_output=True,
            text=True,
            timeout=10
        )

        return {
            "output": process.stdout,
            "error": process.stderr,
            "exit_code": process.returncode
        }

    except (OSError, subprocess.TimeoutExpired):
        return {
            "output": "",
            "error": "Health check unavailable or timed out",
            "exit_code": 1
        }


@app.get("/api/report.csv")
def report():
    buffer = io.StringIO()

    writer = csv.DictWriter(
        buffer,
        fieldnames=[
            "ts", "cpu", "ram", "disk", "rx", "tx"
        ]
    )

    writer.writeheader()
    writer.writerows(history())

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                "attachment; filename=sysmonitor.csv"
        }
    )


@app.get("/api/report.json")
def json_report():
    return {
        "generated_at": int(time.time()),
        "system": overview(),
        "network": network(),
        "services": services(),
        "thresholds": thresholds(),
        "alerts": alert_history(),
        "metrics": history()
    }


if (BASE / "frontend/dist").exists():
    app.mount(
        "/",
        StaticFiles(
            directory=BASE / "frontend/dist",
            html=True
        ),
        name="frontend"
    )
