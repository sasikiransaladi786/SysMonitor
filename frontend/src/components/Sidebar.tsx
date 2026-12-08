import {
  Activity, LayoutDashboard, Cpu, List,
  Server, Network, Bell, Terminal,
  FileText, Settings
} from 'lucide-react';

const items = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Resources', icon: Cpu },
  { name: 'Processes', icon: List },
  { name: 'Services', icon: Server },
  { name: 'Network', icon: Network },
  { name: 'Alerts', icon: Bell },
  { name: 'Automation', icon: Terminal },
  { name: 'Reports', icon: FileText },
  { name: 'Settings', icon: Settings }
];

interface Props {
  page: string;
  onChange: (page: string) => void;
  activeAlerts: number;
}

export default function Sidebar({
  page, onChange, activeAlerts
}: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Activity size={30} color="#38bdf8" />
        <div>
          <strong>SysMonitor</strong>
          <small>INFRASTRUCTURE V2.0</small>
        </div>
      </div>

      <div className="nav-label">WORKSPACE</div>

      <nav>
        {items.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={page === name ? 'nav active' : 'nav'}
            onClick={() => onChange(name)}
          >
            <Icon size={19} />
            <span>{name}</span>

            {name === 'Alerts' && activeAlerts > 0 && (
              <span className="alert-count">{activeAlerts}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        Linux Infrastructure Platform
        <br />
        Local monitoring agent
      </div>
    </aside>
  );
}
