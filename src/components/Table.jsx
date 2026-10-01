/* import React, { useState, useEffect } from 'react';

const Table = ({
  data = [],
  columns = [],
  loading = false,
  title = '',
  showActions = true,
  onEdit,
  onDelete,
  onView,
  customActions,
  pagination = false,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = 'Rechercher...',
  emptyMessage = 'Aucune donnée trouvée',
  className = '',
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState(data);

  // Effet pour filtrer les données
  useEffect(() => {
    if (searchTerm) {
      const filtered = data.filter(item => {
        return columns.some(column => {
          const value = item[column.key];
          return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase());
        });
      });
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
    setCurrentPage(1); // Reset to first page when searching
  }, [searchTerm, data, columns]);

  // Calcul des données paginées
  const totalPages = pagination ? Math.ceil(filteredData.length / pageSize) : 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = pagination ? filteredData.slice(startIndex, startIndex + pageSize) : filteredData;

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const renderCellContent = (item, column) => {
    const value = item[column.key];
    
    if (column.render) {
      return column.render(value, item);
    }
    
    // Gestion des cas spéciaux
    if (column.type === 'boolean') {
      return (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'Oui' : 'Non'}
        </span>
      );
    }
    
    if (column.type === 'currency') {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF'
      }).format(value || 0);
    }
    
    if (column.type === 'date') {
      return value ? new Date(value).toLocaleDateString('fr-FR') : '-';
    }
    
    if (column.type === 'datetime') {
      return value ? new Date(value).toLocaleString('fr-FR') : '-';
    }
    
    return value || '-';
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
                onChange={handleSearch}
                className="input w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-theme-1"
              />
              <i data-feather="search" className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"></i>
            </div>
          </div>
        )}
      </div>

      <div className="overflow-x-auto scrollbar-hidden">
        <table className="table table-report -mt-2">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="whitespace-nowrap text-slate-500 uppercase text-xs font-bold"
                  style={{ width: column.width }}
                >
                  {column.title}
                </th>
              ))}
              {showActions && (
                <th className="text-center whitespace-nowrap text-slate-500 uppercase text-xs font-bold">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + (showActions ? 1 : 0)} className="text-center py-10">
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-1"></div>
                    <span className="mt-2 text-slate-400 text-sm">Chargement...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (showActions ? 1 : 0)} className="text-center py-10">
                  <p className="text-slate-400">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr key={item.id || index} className="intro-x">
                  {columns.map((column) => (
                    <td key={column.key} className="text-slate-600">
                      {renderCellContent(item, column)}
                    </td>
                  ))}
                  {showActions && (
                    <td className="table-report__action w-56">
                      <div className="flex justify-center items-center">
                        {onView && (
                          <button
                            onClick={() => onView(item)}
                            className="flex items-center mr-3 text-theme-1 hover:text-theme-3"
                            title="Voir"
                          >
                            <i data-feather="eye" className="w-4 h-4 mr-1"></i> Voir
                          </button>
                        )}
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className="flex items-center mr-3 text-slate-600 hover:text-theme-1"
                            title="Modifier"
                          >
                            <i data-feather="check-square" className="w-4 h-4 mr-1"></i> Modifier
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item)}
                            className="flex items-center text-theme-6 hover:text-red-700"
                            title="Supprimer"
                          >
                            <i data-feather="trash-2" className="w-4 h-4 mr-1"></i> Supprimer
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
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`pagination__link ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <i data-feather="chevron-left" className="w-4 h-4"></i>
                </button>
              </li>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page}>
                  <button
                    onClick={() => handlePageChange(page)}
                    className={`pagination__link ${currentPage === page ? 'pagination__link--active' : ''}`}
                  >
                    {page}
                  </button>
                </li>
              ))}
              
              <li>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`pagination__link ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <i data-feather="chevron-right" className="w-4 h-4"></i>
                </button>
              </li>
            </ul>
          </nav>
          <div className="hidden md:block text-slate-500 text-xs mt-3 sm:mt-0">
            Affichage de {startIndex + 1} à {Math.min(startIndex + pageSize, filteredData.length)} sur {filteredData.length} résultats
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
 */