import { memo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({
  title,
  value,
  icon: Icon,
  trend = null,
  trendValue = null,
  sparkline = null,
  accentColor = null,
  className = ''
}) => {
  const getAccentClasses = () => {
    switch (accentColor) {
      case 'amber':
        return 'bg-amber-50 text-amber-600';
      case 'teal':
        return 'bg-teal-50 text-teal-600';
      case 'emerald':
        return 'bg-emerald-50 text-emerald-600';
      case 'rose':
        return 'bg-rose-50 text-rose-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const getTrendColor = () => {
    if (!trend) return '';
    return trend === 'up' ? 'text-emerald-600' : 'text-rose-600';
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    return trend === 'up'
      ? <TrendingUp className="h-3 w-3" />
      : <TrendingDown className="h-3 w-3" />;
  };

  return (
    <div className={`bg-white rounded-2xl ring-1 ring-slate-200 p-5 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${getAccentClasses()}`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        {trend && trendValue !== null && (
          <div className={`flex items-center gap-1 text-xs font-medium ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>{trendValue}%</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 mb-0.5">{title}</p>
        <p className="text-2xl font-semibold font-display text-slate-900">{value}</p>
      </div>
      {sparkline && (
        <div className="mt-3 h-10 w-full">
          {sparkline}
        </div>
      )}
    </div>
  );
};

export default memo(StatCard);
