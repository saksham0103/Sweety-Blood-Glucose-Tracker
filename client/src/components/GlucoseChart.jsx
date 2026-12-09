
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity } from 'lucide-react';


import { SLOTS } from '../utils/constants';

export default function GlucoseChart({ readings = [] }) {
  const chartData = SLOTS.map((slot) => {
    const reading = readings.find((item) => item.slot === slot.value);

    return {
      name: slot.shortLabel,
      value: reading ? reading.value : null,
      fullName: slot.label,
    };
  });

  const hasData = readings.length > 0;

  return (
    <section className="content-card chart-card" id="analytics">
      <div className="card-heading">
        <div>
          <span className="section-kicker">GLUCOSE ANALYTICS</span>
          <h2>Your glucose trend</h2>
          <p>Today's readings across different time slots</p>
        </div>

        <div className="chart-legend">
          <span className="legend-dot" />
          Glucose level
        </div>
      </div>

      {!hasData ? (
        <div className="chart-empty">
          <div className="empty-illustration">
            <Activity size={27} />
          </div>
          <h3>No trend to show yet</h3>
          <p>Add your first reading to see your glucose chart.</p>
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 15, right: 15, left: -15, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="4 5"
                vertical={false}
                stroke="#eceaf4"
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#85839a', fontSize: 12 }}
                dy={10}
              />

              <YAxis
                domain={[0, 'auto']}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#85839a', fontSize: 12 }}
                width={42}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid #eeeaf7',
                  boxShadow: '0 8px 30px rgba(50, 40, 90, 0.10)',
                }}
                formatter={(value) => [`${value} mg/dL`, 'Glucose']}
                labelFormatter={(label) => `After ${label.toLowerCase()}`}
              />

              <ReferenceLine
                y={70}
                stroke="#e7a34d"
                strokeDasharray="5 5"
                label={{
                  value: '70',
                  position: 'insideTopRight',
                  fill: '#c48a3c',
                  fontSize: 10,
                }}
              />

              <ReferenceLine
                y={180}
                stroke="#df7777"
                strokeDasharray="5 5"
                label={{
                  value: '180',
                  position: 'insideTopRight',
                  fill: '#cc7777',
                  fontSize: 10,
                }}
              />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#8872d8"
                strokeWidth={3}
                connectNulls={false}
                dot={{
                  r: 5,
                  fill: '#ffffff',
                  stroke: '#8872d8',
                  strokeWidth: 3,
                }}
                activeDot={{
                  r: 7,
                  fill: '#8872d8',
                  stroke: '#ffffff',
                  strokeWidth: 3,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="chart-note">
        <span className="note-indicator" />
        The dashed lines are app display reference markers, not
        individualized medical targets.
      </div>
    </section>
  );
}
