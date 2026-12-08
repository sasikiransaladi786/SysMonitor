import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';

import type { Metric } from '../types';

export default function ResourceChart({
  history
}: { history: Metric[] }) {
  const data = history.map(item => ({
    ...item,
    time: new Date(item.ts * 1000).toLocaleTimeString()
  }));

  return (
    <section className="panel">
      <h3>Resource utilization</h3>
      <p className="muted">Latest 120 recorded samples</p>

      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <AreaChart data={data}>
            <CartesianGrid
              stroke="#243247"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              minTickGap={45}
              fontSize={11}
            />

            <YAxis
              domain={[0, 100]}
              stroke="#94a3b8"
              unit="%"
              fontSize={11}
            />

            <Tooltip contentStyle={{
              background: '#111c2e',
              border: '1px solid #334155',
              borderRadius: 8
            }} />

            <Legend />

            <Area type="monotone" dataKey="cpu"
              name="CPU" stroke="#38bdf8"
              fill="#38bdf8" fillOpacity={0.08}
              isAnimationActive={false} />

            <Area type="monotone" dataKey="ram"
              name="Memory" stroke="#a78bfa"
              fill="#a78bfa" fillOpacity={0.08}
              isAnimationActive={false} />

            <Area type="monotone" dataKey="disk"
              name="Disk" stroke="#2dd4bf"
              fill="#2dd4bf" fillOpacity={0.08}
              isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
