const ErrorState = ({ 
  title = 'Something went wrong', 
  message = 'An error occurred while loading the data. Please try again.',
  onRetry = null 
}) => {
  return (
    <div className="bg-rose-50 border-none rounded-2xl ring-1 ring-rose-100 p-6 flex flex-col items-center justify-center py-12 px-4">
      <div className="mb-4">
        <svg className="h-16 w-16 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-rose-900 mb-2">{title}</h3>
      <p className="text-rose-700 text-center max-w-md mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
