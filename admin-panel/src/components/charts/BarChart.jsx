import { memo } from 'react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BarChart = ({ data = [], bars, series, xAxisKey, dataKey, height = 300, colors = {}, valueFormatter }) => {
  const defaultColors = {
    primary: '#F59E0B',
    secondary: '#10B981',
    tertiary: '#3B82F6',
    quaternary: '#6366F1',
  };
  
  const chartColors = { ...defaultColors, ...colors };
  const items = series || bars || [];
  const xKey = dataKey || xAxisKey || 'month';
  
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart data={data}>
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
        {items.map((bar, index) => {
          const itemKey = bar.key || bar.dataKey;
          return (
            <Bar
              key={itemKey || index}
              dataKey={itemKey}
              fill={bar.color || Object.values(chartColors)[index % Object.values(chartColors).length]}
              name={bar.name || itemKey}
              radius={[4, 4, 0, 0]}
            />
          );
        })}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
};

export default memo(BarChart);