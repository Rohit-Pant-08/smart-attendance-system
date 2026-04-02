import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const OverallPercentageChart = ({ present, absent }) => {
  const { darkMode } = useTheme();
  const total = present + absent;
  const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

  const data = [
    { name: 'Present', value: present },
    { name: 'Absent', value: absent },
  ];

  const COLORS = ['#22c55e', '#ef4444'];

  return (
    <div className="relative w-full h-64">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: darkMode ? '#1e293b' : '#ffffff',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              color: darkMode ? '#e2e8f0' : '#1f2937',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Center text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{percentage}%</p>
          <p className="text-xs text-gray-500">Overall</p>
        </div>
      </div>
    </div>
  );
};

export default OverallPercentageChart;
