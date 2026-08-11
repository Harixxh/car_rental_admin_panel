import { memo } from 'react';

const labelMap = {
  active: 'Active',
  verified: 'Verified',
  completed: 'Completed',
  approved: 'Approved',
  available: 'Available',
  pending: 'Pending',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  suspended: 'Suspended',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  blocked: 'Blocked',
  unavailable: 'Unavailable',
  expired: 'Expired',
  confirmed: 'Confirmed',
  new: 'New'
};

const statusColors = {
  active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
  verified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
  completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
  approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
  available: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10',
  under_review: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10',
  in_progress: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10',
  suspended: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10',
  rejected: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10',
  cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10',
  blocked: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10',
  unavailable: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10',
  expired: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10',
  confirmed: 'bg-slate-100 text-slate-600 ring-1 ring-slate-600/10',
  new: 'bg-slate-100 text-slate-600 ring-1 ring-slate-600/10',
  default: 'bg-slate-100 text-slate-600 ring-1 ring-slate-600/10'
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm'
};

const StatusBadge = ({ status, size = 'md' }) => {
  const colorClass = statusColors[status?.toLowerCase()] || statusColors.default;
  const label = labelMap[status?.toLowerCase()] || status;

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size] || sizeClasses.md} ${colorClass}`}>
      {label}
    </span>
  );
};

export default memo(StatusBadge);
