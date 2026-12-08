# SysMonitor V2.0

### Linux Infrastructure Monitoring & Automation Platform

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![Python](https://img.shields.io/badge/Python-3.12-3776AB)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Linux](https://img.shields.io/badge/Linux-Ubuntu-E95420)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)
![Bash](https://img.shields.io/badge/Automation-Bash-4EAA25)

## Overview

SysMonitor is a full-stack Linux infrastructure monitoring and
automation platform designed to simplify system administration,
resource monitoring, operational diagnostics and infrastructure
health analysis.

The platform collects system metrics in real time, stores historical
data, evaluates configurable resource thresholds and provides an
interactive dashboard for monitoring Linux environments.

SysMonitor demonstrates practical applications of Linux system
administration, backend engineering, shell scripting, database
management, infrastructure observability and web development.

## Key Features

| Module | Functionality |
|---|---|
| Overview | Centralized infrastructure monitoring dashboard |
| Resources | Real-time CPU, memory and disk utilization |
| Processes | Process inspection, searching and sorting |
| Services | Linux service availability monitoring |
| Network | Upload/download rates and cumulative traffic |
| Alerts | Persistent alert history and automatic resolution |
| Automation | Read-only Bash-based system diagnostics |
| Reports | CSV and JSON report generation |
| Settings | Configurable resource alert thresholds |

## Dashboard

The dashboard provides nine dedicated monitoring sections,
interactive resource charts, connection status indicators,
automatic refresh and independent API error handling.

System metrics are refreshed approximately every five seconds.


## Application Screenshots

### Infrastructure Overview

![Infrastructure Overview](screenshots/overview.png)

### Resource Monitoring

![Resource Monitoring](screenshots/resources.png)

### Linux Process Monitoring

![Process Monitoring](screenshots/processes.png)

### Persistent Alert Management

![Alert Management](screenshots/alerts.png)

### Linux Automation and Diagnostics

![Linux Diagnostics](screenshots/automation.png)

### Configurable Thresholds

![Threshold Configuration](screenshots/settings.png)

### REST API Documentation

![FastAPI Swagger Documentation](screenshots/swagger.png)

## System Architecture

```mermaid
flowchart TD
    A[React and TypeScript Dashboard]
    B[Vite Reverse Proxy]
    C[FastAPI REST API]
    D[Background Metric Collector]
    E[Psutil Monitoring]
    F[Linux System Services]
    G[Bash Diagnostics]
    H[Alert Engine]
    I[(SQLite Database)]

    A --> B
    B --> C
    C --> D
    C --> F
    C --> G
    C --> H
    C --> I
    D --> E
    D --> H
    D --> I
    H --> I
```

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Visualization | Recharts, Lucide React |
| Backend | Python, FastAPI, Uvicorn |
| System Monitoring | Psutil, Linux system utilities |
| Automation | Bash, systemctl |
| Database | SQLite, WAL mode |
| API Validation | Pydantic |
| Testing | Pytest |
| Development Environment | Ubuntu, WSL2 |
| Version Control | Git, GitHub |

## Core Engineering Features

### Real-Time Infrastructure Monitoring

- CPU utilization and logical core information
- Memory utilization and total available capacity
- Disk utilization and filesystem capacity
- System hostname, operating system and uptime
- Background metric collection
- Historical resource visualization

### Intelligent Alert Management

- Configurable CPU, RAM and disk thresholds
- Automatic threshold evaluation
- Persistent alert storage
- Duplicate active alert prevention
- Automatic alert resolution
- Active and resolved alert filtering
- Input validation for threshold configuration

### Linux Process and Service Monitoring

- Process identification using PID
- Process memory utilization
- Process status inspection
- Searchable process information
- Process sorting by name, PID and memory usage
- Service availability checks using systemctl
- Monitoring of SSH, Cron and Docker services

### Network Monitoring

- Cumulative received and transmitted bytes
- Sampled upload and download rates
- Network counter validation
- Human-readable throughput information

### Linux Automation

SysMonitor integrates predefined Bash scripts to execute
read-only infrastructure health checks.

Diagnostic capabilities include system resource inspection
and Linux health information collection.

The backend captures standard output, standard error and
execution status while enforcing execution timeouts.

### Reporting

- CSV export of historical system metrics
- JSON export of infrastructure information
- Resource utilization history
- Service status reporting
- Alert history and threshold configuration

### Reliability and Error Handling

- Independent frontend API request handling
- Backend connection status indicators
- Automatic dashboard refresh
- Stale data warnings
- API request timeouts
- Background collector exception handling
- SQLite Write-Ahead Logging
- Automatic historical metric retention

## Project Structure

```text
SysMonitor/
├── backend/
│   ├── main.py
│   └── alerts.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MetricCard.tsx
│   │   │   ├── ResourceChart.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── hooks/
│   │   │   └── useMonitoring.ts
│   │   ├── lib/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── scripts/
│   └── health-check.sh
├── tests/
│   ├── test_api.py
│   └── test_alerts.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Local Setup

### Prerequisites

- Linux or Windows with WSL2
- Python 3.12 recommended
- Node.js 22 recommended
- npm
- Git
- Bash

For Linux service monitoring, systemd should be available.

### 1. Clone the Repository

```bash
git clone https://github.com/sasikiransaladi786/SysMonitor.git
cd SysMonitor
```

### 2. Configure the Backend

```bash
python3 -m venv .venv
source .venv/bin/activate

python -m pip install -r requirements.txt
```

### 3. Start the Backend

```bash
python -m uvicorn backend.main:app \
  --host 127.0.0.1 \
  --port 8000
```

### 4. Configure the Frontend

Open a separate terminal:

```bash
cd SysMonitor/frontend
npm ci
```

### 5. Start the Frontend

```bash
npm run dev
```

### Application URLs

| Service | URL |
|---|---|
| Dashboard | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger Documentation | http://localhost:8000/docs |
| Health Endpoint | http://localhost:8000/api/health |

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend and database availability |
| GET | /api/overview | Current system metrics |
| GET | /api/history | Latest historical metrics |
| GET | /api/processes | Running process information |
| GET | /api/services | Linux service statuses |
| GET | /api/network | Network utilization |
| GET | /api/thresholds | Current alert thresholds |
| PUT | /api/thresholds | Update alert thresholds |
| GET | /api/alerts | Persistent alert history |
| POST | /api/health-check | Execute Bash diagnostics |
| GET | /api/report.csv | Export CSV report |
| GET | /api/report.json | Export JSON report |

### Example API Request

```bash
curl http://127.0.0.1:8000/api/health
```

### Update Resource Thresholds

```bash
curl -X PUT http://127.0.0.1:8000/api/thresholds \
  -H "Content-Type: application/json" \
  -d '{"cpu":80,"ram":85,"disk":90}'
```

## Database Design

SysMonitor uses SQLite for lightweight persistent storage.

| Table | Purpose |
|---|---|
| metrics | Historical CPU, memory, disk and network metrics |
| thresholds | Configurable resource thresholds |
| alerts | Active and resolved resource alerts |

System metrics are collected approximately every five seconds.
Historical metrics are retained for seven days, while the
dashboard retrieves the latest 120 samples.

The database is automatically initialized during application startup.

## Testing

### Backend Tests

```bash
source .venv/bin/activate
python -m pytest -v
```

The automated test suite includes:

- Backend API verification
- Default threshold initialization
- Threshold configuration updates
- Invalid threshold rejection
- Invalid metric rejection
- Alert creation
- Duplicate alert prevention
- Automatic alert resolution
- Healthy system evaluation

### Dependency Validation

```bash
python -m pip check
```

### Frontend Production Build

```bash
cd frontend
npm run build
```

### Frontend Dependency Audit

```bash
npm audit
```

### Bash Script Validation

```bash
bash -n scripts/health-check.sh
bash scripts/health-check.sh
```

Run the Bash commands from the project root.

## Production Build

Build the frontend:

```bash
cd frontend
npm ci
npm run build
cd ..
```

Start FastAPI:

```bash
source .venv/bin/activate

python -m uvicorn backend.main:app \
  --host 127.0.0.1 \
  --port 8000
```

The compiled frontend can be served directly through FastAPI.

Access the application at:

http://localhost:8000

## Security and Operational Considerations

- Backend and frontend bind to localhost by default.
- Diagnostic execution uses a predefined Bash script.
- Arbitrary shell command execution is not exposed through the API.
- Diagnostic subprocesses enforce execution timeouts.
- Resource threshold inputs are validated.
- Local databases and generated dependencies are excluded
  from version control.

Authentication and authorization are not currently implemented.
The application is intended for local development and demonstration,
not direct exposure to the public internet.

## Current Limitations

- Monitoring is limited to a single Linux environment.
- WSL2 metrics represent the Linux environment rather than
  the complete Windows host.
- Process monitoring retrieves the top 50 processes by memory usage.
- Network transfer rates are sampled averages.
- Dashboard history displays the latest 120 metric samples.
- Service availability depends on the Linux environment.
- The health endpoint does not independently verify collector freshness.

## Potential Applications

- Linux infrastructure monitoring
- Research computing infrastructure support
- Development environment diagnostics
- IT operations and technical support
- Resource utilization analysis
- Infrastructure automation
- System administration learning

## Version History

### V2.0.0

- Redesigned infrastructure monitoring dashboard
- Modular React and TypeScript architecture
- Persistent alert management
- Configurable resource thresholds
- Network throughput monitoring
- CSV and JSON reporting
- Improved database connection handling
- Independent API error recovery
- Expanded automated alert tests

### V1.0.0

- Initial Linux monitoring platform
- CPU, memory and disk monitoring
- Process and service inspection
- SQLite historical metric storage
- Bash-based health diagnostics
- Basic monitoring dashboard

## Author

**Sasikiran Saladi**

Software Engineering | Linux Infrastructure | Automation |
Full-Stack Development

---

SysMonitor is an independent engineering portfolio project
demonstrating practical Linux infrastructure monitoring,
automation and full-stack software development.
