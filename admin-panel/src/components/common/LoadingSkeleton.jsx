const LoadingSkeleton = ({ type = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-4 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-3/4 mb-4"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-slate-100 rounded w-1/3"></div>
          </div>
        );
      case 'table':
        return (
          <div className="bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden animate-pulse">
            <div className="h-12 bg-slate-100"></div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 border-t border-slate-200"></div>
            ))}
          </div>
        );
      case 'text':
        return (
          <div className="animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-full mb-2"></div>
            <div className="h-4 bg-slate-100 rounded w-5/6 mb-2"></div>
            <div className="h-4 bg-slate-100 rounded w-4/6"></div>
          </div>
        );
      case 'avatar':
        return (
          <div className="h-12 w-12 bg-slate-100 rounded-full animate-pulse"></div>
        );
      case 'button':
        return (
          <div className="h-10 bg-slate-100 rounded animate-pulse w-32"></div>
        );
      case 'statgrid':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-3 bg-slate-100 rounded w-24"></div>
                  <div className="h-10 w-10 bg-slate-100 rounded-xl"></div>
                </div>
                <div className="h-8 bg-slate-100 rounded w-2/3 mb-2"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        );
      default:
        return (
          <div className="h-8 bg-slate-100 rounded animate-pulse"></div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <div key={i}>{renderSkeleton()}</div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
