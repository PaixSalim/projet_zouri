import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
} from 'lucide-react';

import type { CategorieDTO } from '../types/categorie';

interface CategoryNode extends Omit<CategorieDTO, 'id' | 'sousCategories'> {
  id: number;
  sousCategories: CategoryNode[];
}

interface CategorySelectProps {
  categories: CategorieDTO[];
  value?: number | null;
  onChange: (categoryId: number | null) => void;
  excludeId?: number;
  disabled?: boolean;
}

const CategorySelect: React.FC<CategorySelectProps> = ({
  categories,
  value = null,
  onChange,
  excludeId,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const [expandedIds, setExpandedIds] = useState<Set<number>>(
    new Set<number>()
  );

  const containerRef = useRef<HTMLDivElement | null>(null);

  // ============================================================
  // CONSTRUCTION DE L'ARBRE
  // ============================================================

  const treeData = useMemo<CategoryNode[]>(() => {
    const normalizeCategory = (
      category: CategorieDTO
    ): CategoryNode | null => {
      if (typeof category.id !== 'number') {
        return null;
      }

      const children = (category.sousCategories ?? [])
        .map(normalizeCategory)
        .filter(
          (child): child is CategoryNode => child !== null
        );

      return {
        ...category,
        id: category.id,
        sousCategories: children,
      };
    };

    const categoryNodes = categories
      .map(normalizeCategory)
      .filter(
        (category): category is CategoryNode => category !== null
      );

    const rootCategories: CategoryNode[] = [];

    const childIds = new Set<number>();

    // ----------------------------------------------------------
    // 1. Identifier toutes les catégories qui sont déjà
    //    présentes dans "sousCategories"
    // ----------------------------------------------------------

    const collectChildIds = (
      items: CategoryNode[]
    ): void => {
      items.forEach((category) => {
        const children = category.sousCategories ?? [];

        children.forEach((child) => {
          childIds.add(child.id);
        });

        if (children.length > 0) {
          collectChildIds(children);
        }
      });
    };

    collectChildIds(categoryNodes);

    // ----------------------------------------------------------
    // 2. Les vraies racines sont les catégories qui ne sont
    //    pas présentes comme sous-catégories
    // ----------------------------------------------------------

    categoryNodes.forEach((category) => {
      if (category.id === excludeId) {
        return;
      }

      if (!childIds.has(category.id)) {
        rootCategories.push({
          ...category,
          sousCategories: category.sousCategories
            ?.filter(
              (child) => child.id !== excludeId
            )
            .map((child) => ({
              ...child,
              sousCategories:
                child.sousCategories ?? [],
            })),
        });
      }
    });

    // ----------------------------------------------------------
    // 3. Supprimer les éventuels doublons des racines
    // ----------------------------------------------------------

    const uniqueRoots = new Map<
      number,
      CategoryNode
    >();

    rootCategories.forEach((category) => {
      uniqueRoots.set(category.id, category);
    });

    return Array.from(uniqueRoots.values());
  }, [categories, excludeId]);

  // ============================================================
  // FERMETURE AU CLIC EXTERIEUR
  // ============================================================

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent
    ): void => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (
        containerRef.current !== null &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener(
        'mousedown',
        handleClickOutside
      );
    }

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, [isOpen]);

  // ============================================================
  // CATEGORIE SELECTIONNEE
  // ============================================================

  const selectedCategory = useMemo<
    CategorieDTO | undefined
  >(() => {
    if (value === null || value === undefined) {
      return undefined;
    }

    const findCategory = (
      items: CategoryNode[]
    ): CategorieDTO | undefined => {
      for (const category of items) {
        if (category.id === value) {
          return category;
        }

        const children = category.sousCategories ?? [];

        const found = findCategory(children);

        if (found) {
          return found;
        }
      }

      return undefined;
    };

    return findCategory(treeData);
  }, [treeData, value]);

  // ============================================================
  // OUVRIR / FERMER UNE CATEGORIE
  // ============================================================

  const toggleExpand = (
    event: React.MouseEvent<HTMLButtonElement>,
    categoryId: number
  ): void => {
    event.stopPropagation();

    setExpandedIds((previous) => {
      const next = new Set<number>(previous);

      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }

      return next;
    });
  };

  // ============================================================
  // SELECTIONNER UNE CATEGORIE
  // ============================================================

  const handleSelect = (
    categoryId: number | null
  ): void => {
    onChange(categoryId);
    setIsOpen(false);
  };

  // ============================================================
  // RENDU RECURSIF
  // ============================================================

  const renderOptions = (
    items: CategoryNode[],
    level: number = 0
  ): React.ReactNode => {
    return items.map((category) => {
      const children =
        category.sousCategories ?? [];

      const hasChildren =
        children.length > 0;

      const isExpanded =
        expandedIds.has(category.id);

      const isSelected =
        value === category.id;

      return (
        <div key={category.id}>
          {/* ------------------------------------------------
              Ligne catégorie
              ------------------------------------------------ */}

          <div
            className={`
              flex
              items-center
              min-h-[40px]
              hover:bg-gray-100
              transition-colors
              ${
                isSelected
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700'
              }
            `}
            style={{
              paddingLeft: `${8 + level * 24}px`,
              paddingRight: '8px',
            }}
          >
            {/* Bouton ouvrir / fermer */}
            <div className="w-6 flex-shrink-0">
              {hasChildren && (
                <button
                  type="button"
                  onClick={(event) =>
                    toggleExpand(
                      event,
                      category.id
                    )
                  }
                  className="
                    flex
                    items-center
                    justify-center
                    w-5
                    h-5
                    rounded
                    hover:bg-gray-200
                  "
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            {/* Sélection */}
            <button
              type="button"
              onClick={() =>
                handleSelect(category.id)
              }
              className="
                flex
                items-center
                gap-2
                flex-1
                min-w-0
                text-left
                py-2
              "
            >
              {hasChildren && isExpanded ? (
                <FolderOpen
                  className="
                    w-4
                    h-4
                    flex-shrink-0
                    text-yellow-500
                  "
                />
              ) : (
                <Folder
                  className="
                    w-4
                    h-4
                    flex-shrink-0
                    text-yellow-500
                  "
                />
              )}

              <span className="truncate">
                {category.designation}
              </span>

              {category.codeCategorie && (
                <span
                  className="
                    text-xs
                    text-gray-400
                    flex-shrink-0
                  "
                >
                  ({category.codeCategorie})
                </span>
              )}
            </button>
          </div>

          {/* ------------------------------------------------
              Sous-catégories
              ------------------------------------------------ */}

          {hasChildren && isExpanded && (
            <div>
              {renderOptions(
                children,
                level + 1
              )}
            </div>
          )}
        </div>
      );
    });
  };

  // ============================================================
  // RENDU
  // ============================================================

  return (
    <div
      ref={containerRef}
      className="relative w-full"
    >
      {/* Select */}
      <button
        type="button"
        onClick={() => {
          if (!disabled) {
            setIsOpen((previous) => !previous);
          }
        }}
        disabled={disabled}
        className={`
          w-full
          input
          flex
          items-center
          justify-between
          text-left
          ${
            disabled
              ? 'bg-gray-100 cursor-not-allowed'
              : 'cursor-pointer'
          }
        `}
      >
        <span
          className={`
            truncate
            ${
              selectedCategory
                ? 'text-gray-700'
                : 'text-gray-400'
            }
          `}
        >
          {selectedCategory
            ? selectedCategory.designation
            : 'Sélectionner une catégorie'}
        </span>

        <ChevronDown
          className={`
            w-4
            h-4
            flex-shrink-0
            transition-transform
            ${
              isOpen
                ? 'rotate-180'
                : ''
            }
          `}
        />
      </button>

      {/* Dropdown */}
      {isOpen && !disabled && (
        <div
          className="
            absolute
            z-50
            mt-1
            w-full
            bg-white
            rounded-lg
            shadow-xl
            border
            border-gray-200
            overflow-hidden
          "
        >
          {/* En-tête */}
          <div
            className="
              px-3
              py-2
              bg-gray-50
              border-b
              border-gray-200
              text-xs
              font-medium
              text-gray-500
            "
          >
            Catégories
          </div>

          {/* Liste */}
          <div
            className="
              max-h-72
              overflow-y-auto
              py-1
            "
          >
            {/* Aucune catégorie */}
            <button
              type="button"
              onClick={() =>
                handleSelect(null)
              }
              className={`
                w-full
                text-left
                px-3
                py-2
                text-sm
                hover:bg-gray-100
                ${
                  value === null ||
                  value === undefined
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600'
                }
              `}
            >
              Aucune catégorie
            </button>

            {/* Séparateur */}
            <div
              className="
                border-t
                border-gray-100
                my-1
              "
            />

            {/* Arbre */}
            {treeData.length > 0 ? (
              renderOptions(treeData)
            ) : (
              <div
                className="
                  px-4
                  py-6
                  text-center
                  text-sm
                  text-gray-500
                "
              >
                Aucune catégorie disponible
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CategorySelect;