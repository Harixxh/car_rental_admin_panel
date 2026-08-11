const Card = ({ 
  children, 
  padding = 'p-6', 
  className = '', 
  onClick = null 
}) => {
  const baseClasses = 'bg-white rounded-2xl ring-1 ring-slate-200';
  const paddingClasses = padding;
  const interactiveClasses = onClick ? 'cursor-pointer hover:ring-2 hover:ring-amber-500/20 transition-all' : '';
  const classes = `${baseClasses} ${paddingClasses} ${interactiveClasses} ${className}`;
  
  return (
    <div className={classes} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card;
