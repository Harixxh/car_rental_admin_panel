const Select = ({ 
  label, 
  options = [], 
  placeholder = 'Select...', 
  value = '', 
  onChange, 
  error = null, 
  disabled = false, 
  className = '',
  id,
  ...props 
}) => {
  const baseClasses = 'w-full px-4 py-2 border rounded-lg text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const errorClasses = error ? 'border-rose-400' : 'border-slate-300';
  const classes = `${baseClasses} ${errorClasses} ${className}`;
  
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={classes}
        {...props}
      >
        {placeholder && (
          <option value="">{placeholder}</option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-rose-600 mt-1">{error}</p>
      )}
    </div>
  );
};

export default Select;
