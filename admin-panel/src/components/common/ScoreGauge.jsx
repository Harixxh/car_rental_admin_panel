const ScoreGauge = ({ value, max = 100, size = 'md', showLabel = true, className = '' }) => {
  const percentage = Math.min((value / max) * 100, 100);

  const getSizeConfig = () => {
    switch (size) {
      case 'sm': return { width: 64, height: 32 };
      case 'md': return { width: 128, height: 64 };
      case 'lg': return { width: 200, height: 100 };
      default: return { width: 128, height: 64 };
    }
  };

  const { width, height } = getSizeConfig();
  const strokeWidth = 8;
  const radius = (width - strokeWidth) / 2;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 80) return '#10B981';
    if (percentage >= 50) return '#F59E0B';
    return '#E11D48';
  };

  const color = getColor();

  const getLabelSizeClass = () => {
    switch (size) {
      case 'sm': return 'text-xs';
      case 'md': return 'text-base';
      case 'lg': return 'text-2xl';
      default: return 'text-base';
    }
  };

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <svg width={width} height={height} className="overflow-visible">
        <path
          d={`M ${strokeWidth / 2} ${height - strokeWidth / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${height - strokeWidth / 2}`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={`M ${strokeWidth / 2} ${height - strokeWidth / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${height - strokeWidth / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
          style={{ transition: 'stroke-dashoffset 500ms ease-out' }}
        />
      </svg>
      {showLabel && (
        <div className="mt-1 text-center">
          <span className={`font-display font-semibold ${getLabelSizeClass()}`} style={{ color }}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

export default ScoreGauge;
