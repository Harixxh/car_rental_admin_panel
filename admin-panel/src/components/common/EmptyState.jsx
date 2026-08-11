import { Inbox as InboxIcon } from 'lucide-react';

const EmptyState = ({ 
  icon, 
  title = 'No data found', 
  description = 'There are no items to display at the moment.',
  action = null 
}) => {
  const defaultIcon = (
    <InboxIcon className="h-16 w-16 text-slate-400" />
  );

  return (
    <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 flex flex-col items-center justify-center py-12 px-4">
      <div className="mb-4">
        {icon || defaultIcon}
      </div>
      <h3 className="text-lg font-medium text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-center max-w-md mb-6">{description}</p>
      {action && (
        <div>
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
