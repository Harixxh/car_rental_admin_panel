import { memo } from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const LineChart = ({ data = [], lines, series, xAxisKey, dataKey, height = 300, colors = {}, valueFormatter }) => {
  const defaultColors = {
    primary: '#F59E0B',
    secondary: '#10B981',
    tertiary: '#3B82F6',
    quaternary: '#6366F1',
  };
  
  const chartColors = { ...defaultColors, ...colors };
  const items = series || lines || [];
  const xKey = dataKey || xAxisKey || 'month';
  
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis 
          dataKey={xKey} 
          stroke="#64748B"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          stroke="#64748B"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={valueFormatter ? (val) => valueFormatter(val) : undefined}
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08)',
            fontSize: '12px'
          }}
          formatter={valueFormatter ? (val) => [valueFormatter(val), ''] : undefined}
        />
        <Legend 
          wrapperStyle={{ paddingTop: '12px', fontSize: '12px' }}
          iconType="circle"
        />
        {items.map((line, index) => {
          const itemKey = line.key || line.dataKey;
          const strokeColor = line.color || Object.values(chartColors)[index % Object.values(chartColors).length];
          return (
            <Line
              key={itemKey || index}
              type="monotone"
              dataKey={itemKey}
              stroke={strokeColor}
              strokeWidth={2.5}
              dot={{ fill: strokeColor, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              name={line.name || itemKey}
            />
          );
        })}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
};

export default memo(LineChart);