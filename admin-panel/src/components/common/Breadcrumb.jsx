import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Breadcrumb = ({
  items = [],
  className = ''
}) => {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-sm ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <Fragment key={index}>
            {isLast ? (
              <span className="text-slate-900 font-medium">{item.label}</span>
            ) : item.href ? (
              <Link
                to={item.href}
                className="text-slate-500 hover:text-slate-700 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-slate-500 hover:text-slate-700 transition-colors cursor-pointer">
                {item.label}
              </span>
            )}
            {!isLast && (
              <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
            )}
          </Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
