import React, { useEffect, useMemo, useState } from 'react';

export interface Column<T = any> {
  key: keyof T | string;
  title: string;
  width?: string;
  type?: 'boolean' | 'currency' | 'date' | 'datetime' | 'text';
  render?: (value: any, item: T) => React.ReactNode;
}

interface TableProps<T> {
  data?: T[];
  columns: Column<T>[];
  loading?: boolean;
  title?: string;
  showActions?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  /** Affiche « Modifier » seulement pour les lignes qui le permettent (état métier). */
  canEdit?: (item: T) => boolean;
  /** Affiche « Supprimer » seulement pour les lignes qui le permettent. */
  canDelete?: (item: T) => boolean;
  onView?: (item: T) => void;
  customActions?: (item: T) => React.ReactNode;
  pagination?: boolean;
  pageSize?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
}

const Table = <T extends { id?: number | string }>({
  data = [],
  columns,
  loading = false,
  title = '',
  showActions = true,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
  onView,
  customActions,
  pagination = false,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = 'Rechercher...',
  emptyMessage = 'Aucune donnée trouvée',
  className = '',
}: TableProps<T>) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) {
      return data;
    }

    const term = searchTerm.toLowerCase();

    return data.filter((item) =>
      columns.some((column) => {
        const value = (item as Record<string, any>)[column.key as string];

        return value != null && String(value).toLowerCase().includes(term);
      })
    );
  }, [columns, data, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, data]);

  const totalPages = pagination ? Math.max(1, Math.ceil(filteredData.length / pageSize)) : 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = pagination
    ? filteredData.slice(startIndex, startIndex + pageSize)
    : filteredData;

  const renderCellContent = (item: T, column: Column<T>) => {
    const value = (item as Record<string, any>)[column.key as string];

    if (column.render) {
      return column.render(value, item);
    }

    if (value === null || value === undefined || value === '') {
      return '-';
    }

    switch (column.type) {
      case 'boolean':
        return (
          <span
            className={`px-2 py-1 text-xs font-semibold rounded-full ${
              value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {value ? 'Oui' : 'Non'}
          </span>
        );
      case 'currency':
        return new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: 'XOF',
        }).format(Number(value) || 0);
      case 'date':
        return value ? new Date(value).toLocaleDateString('fr-FR') : '-';
      case 'datetime':
        return value ? new Date(value).toLocaleString('fr-FR') : '-';
      default:
        return String(value);
    }
  };

  return (
    <div className={`intro-y box p-5 mt-5 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-end xl:items-start mb-5">
        <h3 className="text-lg font-medium text-slate-700 mr-auto">{title}</h3>

        {searchable && (
          <div className="sm:flex items-center sm:mr-4 mt-2 sm:mt-0">
            <div className="relative w-56 text-slate-500">
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-theme-1"
              />
              <i data-feather="search" className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            </div>
          </div>
        )}
      </div>

      {/* Colonne Actions figée à droite (sticky) : visible sans défilement. */}
      <div className="overflow-x-auto">
        <table className="table table-report -mt-2">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className="whitespace-nowrap text-slate-500 uppercase text-xs font-bold"
                  style={{ width: col.width }}
                >
                  {col.title}
                </th>
              ))}
              {showActions && (
                <th className="text-center whitespace-nowrap text-slate-500 uppercase text-xs font-bold w-px sticky right-0 z-10 bg-white shadow-[-6px_0_6px_-6px_rgba(0,0,0,0.15)]">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length + (showActions ? 1 : 0)}
                  className="text-center py-10"
                >
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1" />
                    <span className="mt-2 text-slate-400 text-sm">Chargement...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (showActions ? 1 : 0)}
                  className="text-center py-10"
                >
                  <p className="text-slate-400">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr key={item.id ?? index} className="intro-x">
                  {columns.map((col) => (
                    <td key={`${String(col.key)}-${item.id ?? index}`} className="text-slate-600">
                      {renderCellContent(item, col)}
                    </td>
                  ))}

                  {showActions && (
                    <td
                      className="table-report__action w-px whitespace-nowrap right-0 z-10 bg-white shadow-[-6px_0_6px_-6px_rgba(0,0,0,0.15)]"
                      style={{ position: 'sticky' }} // le thème force position: relative
                    >
                      <div className="flex justify-center items-center">
                        {onView && (
                          <button
                            type="button"
                            onClick={() => onView(item)}
                            className="flex items-center mr-3 text-theme-1 hover:text-theme-3"
                          >
                            <i data-feather="eye" className="w-4 h-4 mr-1" /> Voir
                          </button>
                        )}
                        {onEdit && (!canEdit || canEdit(item)) && (
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="flex items-center mr-3 text-slate-600 hover:text-theme-1"
                          >
                            <i data-feather="check-square" className="w-4 h-4 mr-1" /> Modifier
                          </button>
                        )}
                        {onDelete && (!canDelete || canDelete(item)) && (
                          <button
                            type="button"
                            onClick={() => onDelete(item)}
                            className="flex items-center text-theme-6 hover:text-red-700"
                          >
                            <i data-feather="trash-2" className="w-4 h-4 mr-1" /> Supprimer
                          </button>
                        )}
                        {customActions && customActions(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 1 && (
        <div className="intro-y flex flex-wrap sm:flex-row sm:flex-nowrap items-center mt-6">
          <nav className="w-full sm:w-auto sm:mr-auto">
            <ul className="pagination">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`pagination__link ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <i data-feather="chevron-left" className="w-4 h-4" />
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={`pagination__link ${currentPage === p ? 'pagination__link--active' : ''}`}
                  >
                    {p}
                  </button>
                </li>
              ))}

              <li>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={`pagination__link ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <i data-feather="chevron-right" className="w-4 h-4" />
                </button>
              </li>
            </ul>
          </nav>

          <div className="hidden md:block text-slate-500 text-xs mt-3 sm:mt-0">
            Affichage de {startIndex + 1} à {Math.min(startIndex + pageSize, filteredData.length)} sur{' '}
            {filteredData.length} résultats
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;