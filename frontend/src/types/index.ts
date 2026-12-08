export interface Metric {
  ts: number;
  cpu: number;
  ram: number;
  disk: number;
  rx: number;
  tx: number;
}

export interface Thresholds {
  cpu: number;
  ram: number;
  disk: number;
}

export interface Overview extends Metric {
  hostname: string;
  os: string;
  uptime: number;
  cpu_cores: number;
  memory_total: number;
  disk_total: number;
  alerts: string[];
  thresholds: Thresholds;
}

export interface Process {
  pid: number;
  name: string;
  memory_percent: number | null;
  status: string;
}

export interface Service {
  name: string;
  status: string;
}

export interface Network {
  bytes_received: number;
  bytes_sent: number;
  download_bytes_per_second: number;
  upload_bytes_per_second: number;
  rate_available: boolean;
}

export interface Alert {
  id: number;
  metric: string;
  value: number;
  threshold: number;
  created_at: number;
  resolved_at: number | null;
  status: 'active' | 'resolved';
}

export interface Diagnostic {
  output: string;
  error: string;
  exit_code: number;
}
