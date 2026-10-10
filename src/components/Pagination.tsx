import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  className?: string;
}

const getPageNumbers = (current: number, total: number): (number | '...')[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | '...')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    pages.push('...');
  }

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (end < total - 1) {
    pages.push('...');
  }

  pages.push(total);

  return pages;
};

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  className = '',
}) => {
  if (totalPages <= 1) {
    return null;
  }

  const startIndex = pageSize ? (currentPage - 1) * pageSize : 0;

  return (
    <div className={`flex flex-wrap sm:flex-row sm:flex-nowrap items-center mt-6 ${className}`}>
      <nav className="w-full sm:w-auto sm:mr-auto">
        <ul className="pagination">
          <li>
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className={`pagination__link ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <i data-feather="chevron-left" className="w-4 h-4"></i>
            </button>
          </li>

          {getPageNumbers(currentPage, totalPages).map((p, idx) =>
            p === '...' ? (
              <li key={`ellipsis-${idx}`}>
                <span className="pagination__link cursor-default">...</span>
              </li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`pagination__link ${currentPage === p ? 'pagination__link--active' : ''}`}
                >
                  {p}
                </button>
              </li>
            )
          )}

          <li>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className={`pagination__link ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <i data-feather="chevron-right" className="w-4 h-4"></i>
            </button>
          </li>
        </ul>
      </nav>

      {totalItems != null && pageSize ? (
        <div className="hidden md:block text-slate-500 text-xs mt-3 sm:mt-0">
          Affichage de {startIndex + 1} à {Math.min(startIndex + pageSize, totalItems)} sur{' '}
          {totalItems} résultats
        </div>
      ) : null}
    </div>
  );
};

export default Pagination;
