// components/CategoryTree.tsx
import React from 'react';
import { ChevronDown, ChevronRight, Folder, FolderOpen, Edit2, Trash2 } from 'lucide-react';
import { CategorieTreeNode } from '../types/categorie';

interface CategoryTreeProps {
  categories: CategorieTreeNode[];
  onEdit: (category: CategorieTreeNode) => void;
  onDelete: (category: CategorieTreeNode) => void;
  level?: number;
  expandedNodes?: Set<number>;
  onToggleNode?: (id: number) => void;
}

const CategoryTree: React.FC<CategoryTreeProps> = ({
  categories,
  onEdit,
  onDelete,
  level = 0,
  expandedNodes = new Set(),
  onToggleNode,
}) => {
  return (
    <div className="space-y-1">
      {categories.map((category) => {
        const hasChildren = category.sousCategories && category.sousCategories.length > 0;
        const isExpanded = expandedNodes.has(category.id || 0);

        return (
          <div key={category.id} className="ml-4">
            <div
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50"
              style={{ paddingLeft: `${level * 12}px` }}
            >
              {/* Bouton pour développer/réduire */}
              {hasChildren && onToggleNode && (
                <button
                  onClick={() => onToggleNode(category.id || 0)}
                  className="p-1 -ml-2"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )}
                </button>
              )}

              {/* Icône de dossier */}
              {hasChildren ? (
                <FolderOpen className="w-4 h-4 text-blue-500" />
              ) : (
                <Folder className="w-4 h-4 text-gray-500" />
              )}

              {/* Nom de la catégorie */}
              <span className="flex-1 text-sm font-medium text-gray-800">
                {category.designation} ({category.codeCategorie})
                {category.parentDesignation && (
                  <span className="text-xs text-gray-500 ml-2">
                    (Parente: {category.parentDesignation})
                  </span>
                )}
                {category.nombreProduits !== undefined && (
                  <span className="text-xs text-gray-400 ml-2">
                    {category.nombreProduits} produits
                  </span>
                )}
              </span>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => onEdit(category)}
                  className="text-gray-500 hover:text-theme-1"
                  title="Modifier"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(category)}
                  className="text-gray-500 hover:text-red-500"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sous-catégories (récursif) */}
            {hasChildren && isExpanded && (
              <CategoryTree
                categories={category.sousCategories || []}
                onEdit={onEdit}
                onDelete={onDelete}
                level={level + 1}
                expandedNodes={expandedNodes}
                onToggleNode={onToggleNode}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CategoryTree;