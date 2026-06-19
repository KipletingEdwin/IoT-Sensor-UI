
import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const AnalyticsChart = ({ latencyHistory, frameworkName }) => {
  // To keep the chart readable if the stress test captures 15,000 packets, 
  // we sample down to a maximum of 300 data points across the timeline.
  const sampleRate = Math.ceil(latencyHistory.length / 300) || 1;
  
  const formattedData = latencyHistory
    .filter((_, index) => index % sampleRate === 0)
    .map((latency, index) => ({
      packetIndex: index * sampleRate,
      latencyMs: parseFloat(latency.toFixed(4))
    }));

  const strokeColor = frameworkName === 'REDUX' ? '#2563eb' : '#9333ea';

  if (latencyHistory.length === 0) return null;

  return (
    <div className="bg-slate-900/50 rounded-2xl border border-slate-800 p-6 mt-6 shadow-2xl">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">
            📊 Microsecond Latency Distribution Plot
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualizing the execution volatility profile for {frameworkName}
          </p>
        </div>
        <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded-md border border-slate-700">
          Sampled: {formattedData.length} / {latencyHistory.length} Packets
        </span>
      </div>

      <div className="h-64 w-full font-mono text-[10px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis 
              dataKey="packetIndex" 
              stroke="#475569" 
              tickLine={false}
            />
            <YAxis 
              stroke="#475569" 
              tickLine={false} 
              unit="ms"
            />
            <Tooltip
              contentStyle={{ background: '#020617', border: '1px solid #1e293b', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
              itemStyle={{ color: '#f8fafc' }}
            />
            <Line 
              type="monotone" 
              dataKey="latencyMs" 
              stroke={strokeColor} 
              strokeWidth={1.5} 
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
