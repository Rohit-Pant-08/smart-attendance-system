import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#6d28d9', '#7c3aed', '#5b21b6'];

const SubjectComparisonChart = ({ data }) => {
  const { darkMode } = useTheme();
  const textColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';

  return (
    <div className="w-full h-80">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="subject" tick={{ fill: textColor, fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
          <YAxis tick={{ fill: textColor, fontSize: 12 }} domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              background: darkMode ? '#1e293b' : '#ffffff',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              color: darkMode ? '#e2e8f0' : '#1f2937',
            }}
            formatter={(value) => [`${value}%`, 'Attendance']}
          />
          <Bar dataKey="percentage" name="Attendance %" radius={[8, 8, 0, 0]}>
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SubjectComparisonChart;
