import { useState, useMemo, memo } from 'react';
import { Inbox, ChevronDown, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';

const DataTableRow = memo(({ item, columns }) => {
  return (
    <tr className="hover:bg-slate-50/60 transition-colors">
      {columns && columns.map((column, colIndex) => (
        <td key={colIndex} className="px-4 py-3.5 text-sm text-slate-700">
          {column.render ? column.render(item) : item[column.accessor]}
        </td>
      ))}
      {!columns && Object.values(item).map((value, valIndex) => (
        <td key={valIndex} className="px-4 py-3.5 text-sm text-slate-700">
          {String(value)}
        </td>
      ))}
    </tr>
  );
});
DataTableRow.displayName = 'DataTableRow';

const DataTable = ({
  data = [],
  columns,
  searchable = true,
  searchPlaceholder = 'Search...',
  onSearchChange,
  filters = [],
  pageSize = 10,
  pagination = true,
  emptyMessage = 'No data found',
  className = '',
  showFilterChipsHeader = true
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [currentPage, setCurrentPage] = useState(1);
  const [openFilterIdx, setOpenFilterIdx] = useState(null);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
    if (onSearchChange) onSearchChange(value);
  };

  const filteredData = useMemo(() => {
    let result = data || [];

    if (searchable && debouncedSearchTerm) {
      const term = String(debouncedSearchTerm).toLowerCase();
      result = result.filter(item =>
        Object.values(item || {}).some(value =>
          String(value || '').toLowerCase().includes(term)
        )
      );
    }

    if (filters && filters.length > 0) {
      filters.forEach(filter => {
        if (filter.value && filter.value !== '' && filter.value !== 'all') {
          result = result.filter(item => {
            const itemVal = String(item[filter.accessor || filter.key] || '').toLowerCase();
            return itemVal === String(filter.value).toLowerCase();
          });
        }
      });
    }

    return result;
  }, [data, debouncedSearchTerm, filters, searchable]);

  const indexOfLastItem = currentPage * pageSize;
  const indexOfFirstItem = indexOfLastItem - pageSize;
  const currentItems = useMemo(() => {
    return filteredData.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredData, indexOfFirstItem, indexOfLastItem]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const filterCount = filters.length;
  const lgCols = searchable
    ? (filterCount <= 1 ? 3 : Math.min(filterCount + 1, 6))
    : Math.max(filterCount, 1);

  return (
    <div className={`bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden ${className}`}>
      {(searchable || filters.length > 0) && (
        <div className="p-4 border-b border-slate-200">
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            style={typeof window !== 'undefined' && window.innerWidth >= 1024 ? { gridTemplateColumns: `repeat(${lgCols}, minmax(0, 1fr))` } : undefined}
          >
            {searchable && (
              <div style={{ gridColumn: searchable && filterCount > 0 ? 'span 2 / span 2' : undefined }}>
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
            )}
            {filters.map((filter, fIdx) => {
              const selectedOption = filter.options?.find(o => o.value === filter.value);
              const isOpen = openFilterIdx === fIdx;
              return (
                <div key={fIdx} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenFilterIdx(isOpen ? null : fIdx)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-slate-600">{filter.label}</span>
                      {showFilterChipsHeader && selectedOption && filter.value && filter.value !== 'all' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                          {selectedOption.label}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-blue-900"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (filter.onChange) filter.onChange('');
                              setOpenFilterIdx(null);
                              setCurrentPage(1);
                            }}
                          />
                        </span>
                      )}
                    </span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenFilterIdx(null)} />
                      <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg py-1 max-h-60 overflow-y-auto">
                        {filter.options?.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (filter.onChange) filter.onChange(opt.value);
                              setOpenFilterIdx(null);
                              setCurrentPage(1);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 ${
                              filter.value === opt.value ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-slate-50 sticky top-0">
            <tr>
              {columns && columns.map((column, index) => (
                <th key={index} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {column.header}
                </th>
              ))}
              {!columns && currentItems.length > 0 && Object.keys(currentItems[0]).map((key, index) => (
                <th key={index} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {currentItems.map((item, index) => (
              <DataTableRow key={item.id || index} item={item} columns={columns} />
            ))}
          </tbody>
        </table>
      </div>

      {filteredData.length === 0 && (
        <div className="py-16 text-center text-slate-500 flex flex-col items-center gap-2">
          <Inbox className="h-10 w-10 text-slate-400" />
          <span>{emptyMessage}</span>
        </div>
      )}

      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
          <div className="text-sm text-slate-600">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} results
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`px-3 py-1.5 text-sm rounded-lg ${
                    currentPage === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(DataTable);
