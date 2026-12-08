import { useState } from 'react';

import {
  Cpu, MemoryStick, HardDrive, Bell,
  Download, Upload, RefreshCw, Terminal
} from 'lucide-react';

import Sidebar from './components/Sidebar';
import MetricCard from './components/MetricCard';
import ResourceChart from './components/ResourceChart';

import { useMonitoring } from './hooks/useMonitoring';

import {
  request, formatBytes, formatTime, formatUptime
} from './lib/api';

import type { Thresholds, Diagnostic } from './types';

export default function App() {
  const monitor = useMonitoring();

  const [page, setPage] = useState('Overview');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('memory');
  const [alertFilter, setAlertFilter] = useState('all');

  const [diagnostic, setDiagnostic] =
    useState<Diagnostic | null>(null);

  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [draft, setDraft] =
    useState<Thresholds | null>(null);

  const o = monitor.overview;
  const n = monitor.network;

  const activeAlerts = monitor.alerts.filter(
    a => a.status === 'active'
  ).length;

  const thresholds = draft ?? o?.thresholds ?? {
    cpu: 85, ram: 85, disk: 85
  };

  const filteredProcesses = monitor.processes
    .filter(p =>
      `${p.name} ${p.pid} ${p.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sort === 'pid') return a.pid - b.pid;

      return (b.memory_percent ?? 0) -
             (a.memory_percent ?? 0);
    });

  async function runDiagnostics() {
    setRunning(true);
    setDiagnostic(null);

    try {
      setDiagnostic(
        await request<Diagnostic>('health-check', {
          method: 'POST'
        })
      );
    } catch (error) {
      setDiagnostic({
        output: '',
        error: String(error),
        exit_code: 1
      });
    } finally {
      setRunning(false);
    }
  }

  async function saveThresholds() {
    setSaving(true);
    setMessage('');

    try {
      const saved = await request<Thresholds>('thresholds', {
        method: 'PUT',
        body: JSON.stringify(thresholds)
      });

      setDraft(saved);
      setMessage('Thresholds saved successfully.');
      await monitor.refresh();
    } catch (error) {
      setMessage(String(error));
    } finally {
      setSaving(false);
    }
  }

  async function exportJSON() {
    try {
      const data = await request('report.json');

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'sysmonitor-report.json';
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setMessage(String(error));
    }
  }

  function changePage(next: string) {
    setPage(next);
    setMessage('');

    if (next === 'Settings') setDraft(null);
  }

  function serviceTable() {
    return (
      <section className="panel">
        <h3>Service health</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {monitor.services.map(s => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td>
                    <span className={
                      s.status === 'active'
                        ? 'status success'
                        : 'status neutral'
                    }>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  function resourceCards() {
    return (
      <div className="metric-grid">
        <MetricCard
          title="CPU utilization"
          value={o ? `${o.cpu.toFixed(1)}%` : '—'}
          subtitle={`${o?.cpu_cores ?? '—'} logical cores`}
          icon={Cpu}
          color="#38bdf8"
          percent={o?.cpu}
        />

        <MetricCard
          title="Memory usage"
          value={o ? `${o.ram.toFixed(1)}%` : '—'}
          subtitle={o ? formatBytes(o.memory_total) : 'Unavailable'}
          icon={MemoryStick}
          color="#a78bfa"
          percent={o?.ram}
        />

        <MetricCard
          title="Disk usage"
          value={o ? `${o.disk.toFixed(1)}%` : '—'}
          subtitle={o ? formatBytes(o.disk_total) : 'Unavailable'}
          icon={HardDrive}
          color="#2dd4bf"
          percent={o?.disk}
        />

        <MetricCard
          title="Active alerts"
          value={String(activeAlerts)}
          subtitle="Resource threshold violations"
          icon={Bell}
          color={activeAlerts ? '#f87171' : '#4ade80'}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        onChange={changePage}
        activeAlerts={activeAlerts}
      />

      <main className="workspace">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p className="muted">
              Linux infrastructure monitoring
            </p>
          </div>

          <div className="header-actions">
            <span className={
              monitor.online ? 'status success' : 'status danger'
            }>
              ● {monitor.online ? 'Connected' : 'Disconnected'}
            </span>

            <button
              className="secondary-button"
              onClick={() => void monitor.refresh()}
              aria-label="Refresh metrics"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        <div className="update-line">
          Last successful overview update: {
            monitor.lastUpdate?.toLocaleTimeString() ?? 'Waiting'
          } · Refresh interval: 5 seconds
        </div>

        {monitor.errors.length > 0 && (
          <div className="warning">
            Some monitoring data may be stale.
            {monitor.errors.map((e, i) => (
              <div key={i}>{e}</div>
            ))}
          </div>
        )}

        {page === 'Overview' && (
          <>
            {resourceCards()}
            <ResourceChart history={monitor.history} />

            <div className="two-columns">
              <section className="panel">
                <h3>System information</h3>

                <dl>
                  <dt>Hostname</dt>
                  <dd>{o?.hostname ?? 'Unavailable'}</dd>

                  <dt>Operating system</dt>
                  <dd>{o?.os ?? 'Unavailable'}</dd>

                  <dt>Uptime</dt>
                  <dd>{o ? formatUptime(o.uptime) : '—'}</dd>

                  <dt>CPU cores</dt>
                  <dd>{o?.cpu_cores ?? '—'}</dd>
                </dl>
              </section>

              {serviceTable()}
            </div>
          </>
        )}

        {page === 'Resources' && (
          <>
            {resourceCards()}
            <ResourceChart history={monitor.history} />
          </>
        )}

        {page === 'Processes' && (
          <section className="panel">
            <h3>Running processes</h3>

            <p className="muted">
              Top 50 processes by memory usage
            </p>

            <div className="toolbar">
              <input
                placeholder="Search name, PID or status"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="memory">Memory usage</option>
                <option value="name">Process name</option>
                <option value="pid">Process ID</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>PID</th>
                    <th>Process</th>
                    <th>Memory %</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProcesses.map(p => (
                    <tr key={p.pid}>
                      <td>{p.pid}</td>
                      <td>{p.name}</td>
                      <td>{(p.memory_percent ?? 0).toFixed(2)}%</td>
                      <td>{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!filteredProcesses.length && (
              <p className="muted">No matching processes.</p>
            )}
          </section>
        )}

        {page === 'Services' && serviceTable()}

        {page === 'Network' && (
          <div className="metric-grid">
            <MetricCard
              title="Download rate"
              value={n?.rate_available
                ? `${formatBytes(n.download_bytes_per_second)}/s`
                : '—'}
              subtitle="Sampled network throughput"
              icon={Download}
              color="#38bdf8"
            />

            <MetricCard
              title="Upload rate"
              value={n?.rate_available
                ? `${formatBytes(n.upload_bytes_per_second)}/s`
                : '—'}
              subtitle="Sampled network throughput"
              icon={Upload}
              color="#a78bfa"
            />

            <MetricCard
              title="Total received"
              value={n ? formatBytes(n.bytes_received) : '—'}
              subtitle="Cumulative network counter"
              icon={Download}
              color="#2dd4bf"
            />

            <MetricCard
              title="Total transmitted"
              value={n ? formatBytes(n.bytes_sent) : '—'}
              subtitle="Cumulative network counter"
              icon={Upload}
              color="#4ade80"
            />
          </div>
        )}

        {page === 'Alerts' && (
          <section className="panel">
            <h3>Alert history</h3>

            <div className="toolbar">
              <select
                value={alertFilter}
                onChange={e => setAlertFilter(e.target.value)}
              >
                <option value="all">All alerts</option>
                <option value="active">Active alerts</option>
                <option value="resolved">Resolved alerts</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Value</th>
                    <th>Threshold</th>
                    <th>Created</th>
                    <th>Resolved</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {monitor.alerts
                    .filter(a =>
                      alertFilter === 'all' ||
                      a.status === alertFilter
                    )
                    .map(a => (
                      <tr key={a.id}>
                        <td>{a.metric.toUpperCase()}</td>
                        <td>{a.value.toFixed(1)}%</td>
                        <td>{a.threshold}%</td>
                        <td>{formatTime(a.created_at)}</td>
                        <td>
                          {a.resolved_at
                            ? formatTime(a.resolved_at)
                            : '—'}
                        </td>
                        <td>
                          <span className={
                            a.status === 'active'
                              ? 'status danger'
                              : 'status success'
                          }>
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {!monitor.alerts.length && (
              <p className="muted">No recorded alerts.</p>
            )}
          </section>
        )}

        {page === 'Automation' && (
          <section className="panel">
            <h3>Linux diagnostics</h3>

            <p className="muted">
              Execute the predefined read-only Bash health check.
            </p>

            <button
              className="primary-button"
              disabled={running}
              onClick={runDiagnostics}
            >
              <Terminal size={18} />
              {running ? 'Running...' : 'Run health check'}
            </button>

            <pre className="terminal-output">
              {diagnostic
                ? `${diagnostic.output}\n${diagnostic.error}\nExit code: ${diagnostic.exit_code}`
                : 'Waiting for diagnostic execution...'}
            </pre>
          </section>
        )}

        {page === 'Reports' && (
          <section className="panel">
            <h3>Export infrastructure reports</h3>

            <p className="muted">
              Download recorded metrics and system information.
            </p>

            <div className="toolbar">
              <a
                className="primary-button"
                href="/api/report.csv"
                download
              >
                <Download size={18} /> Export CSV
              </a>

              <button
                className="secondary-button"
                onClick={exportJSON}
              >
                <Download size={18} /> Export JSON
              </button>
            </div>

            {message && <p role="status">{message}</p>}
          </section>
        )}

        {page === 'Settings' && (
          <section className="panel">
            <h3>Resource alert thresholds</h3>

            <p className="muted">
              Alerts activate when utilization reaches
              the configured percentage.
            </p>

            <form onSubmit={e => {
              e.preventDefault();
              void saveThresholds();
            }}>
              {(['cpu', 'ram', 'disk'] as const).map(key => (
                <div className="setting-row" key={key}>
                  <label htmlFor={key}>
                    {key.toUpperCase()} threshold (%)
                  </label>

                  <input
                    id={key}
                    type="number"
                    min="1"
                    max="100"
                    step="0.1"
                    required
                    value={thresholds[key]}
                    onChange={e => setDraft({
                      ...thresholds,
                      [key]: Number(e.target.value)
                    })}
                  />
                </div>
              ))}

              <div className="toolbar">
                <button
                  className="primary-button"
                  disabled={saving || !monitor.online}
                  type="submit"
                >
                  {saving ? 'Saving...' : 'Save thresholds'}
                </button>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setDraft({
                    cpu: 85, ram: 85, disk: 85
                  })}
                >
                  Restore defaults
                </button>
              </div>
            </form>

            {message && <p role="status">{message}</p>}
          </section>
        )}
      </main>
    </div>
  );
}
