import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  percent?: number;
}

export default function MetricCard({
  title, value, subtitle, icon: Icon, color, percent
}: Props) {
  return (
    <div className="metric-card">
      <div className="metric-heading">
        <span>{title}</span>
        <Icon size={21} style={{ color }} />
      </div>

      <h2>{value}</h2>

      {percent !== undefined && (
        <div className="progress-track">
          <div style={{
            width: `${Math.min(100, Math.max(0, percent))}%`,
            background: color
          }} />
        </div>
      )}

      <small>{subtitle}</small>
    </div>
  );
}
