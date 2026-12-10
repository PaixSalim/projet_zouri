import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Plus, X } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import Table from '../../../components/Table.tsx';
import { useCasa } from '../../../hooks/useCasa.ts';
import stockService from '../services/stockService';
import { produitService } from '../services/produitService';
import {
  TYPE_MVSTOCK_ENTREE,
  TYPE_MVSTOCK_LABELS,
  TYPE_MVSTOCK_SORTIE,
} from '../types/stock';
import type { StockDTO, TypeMvstock } from '../types/stock';
import type { ProduitDTO } from '../types/produit';

import { getApiErrorMessage } from '../../../utils/apiError';
type StockOpMode = 'entree' | 'sortie' | null;

const Stocks: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();
  const { hasPermission } = useAuth();
  const canOperate = hasPermission('STOCK_UPDATE');

  const [stocks, setStocks] = useState<StockDTO[]>([]);
  const [produits, setProduits] = useState<ProduitDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [opMode, setOpMode] = useState<StockOpMode>(null);
  const [opProduit, setOpProduit] = useState<number>(-1);
  const [opQuantite, setOpQuantite] = useState<number>(0);
  const [opType, setOpType] = useState<TypeMvstock>('RECEPTION');
  const [opLoading, setOpLoading] = useState(false);

  const loadStocks = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await stockService.getStocks(0, 100);
      setStocks(response.content ?? []);
    } catch (error) {
      console.error('Erreur chargement stocks:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les niveaux de stock'));
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadProduits = useCallback(async (): Promise<void> => {
    try {
      const list = await produitService.findAllProduits();
      setProduits(list || []);
    } catch (error) {
      console.error('Erreur chargement produits:', error);
      setProduits([]);
    }
  }, []);

  useEffect(() => {
    if (casaId == null) {
      setStocks([]);
      setProduits([]);
      setLoading(false);
      return;
    }

    void loadStocks();
    void loadProduits();
  }, [casaId, loadStocks, loadProduits]);

  const openOperation = useCallback(
    (mode: Exclude<StockOpMode, null>, produitId?: number): void => {
      setOpProduit(produitId ?? -1);
      setOpQuantite(0);
      setOpType(mode === 'entree' ? 'RECEPTION' : 'VENTE');
      setOpMode(mode);
    },
    []
  );

  const closeOperation = useCallback((): void => {
    if (opLoading) {
      return;
    }
    setOpMode(null);
    setOpProduit(-1);
    setOpQuantite(0);
  }, [opLoading]);

  const handleSubmitOperation = useCallback(async (): Promise<void> => {
    if (opProduit <= 0) {
      toast.error('Sélectionnez un produit');
      return;
    }
    if (!opQuantite || opQuantite <= 0) {
      toast.error('La quantité doit être positive');
      return;
    }
    try {
      setOpLoading(true);
      const operation = {
        produitId: opProduit,
        quantite: opQuantite,
        typeMvstock: opType,
      };
      if (opMode === 'entree') {
        await stockService.entreeStock(
          operation.produitId,
          operation.quantite,
          operation.typeMvstock
        );
        toast.success('Entrée de stock enregistrée');
      } else {
        await stockService.sortieStock(
          operation.produitId,
          operation.quantite,
          operation.typeMvstock
        );
        toast.success('Sortie de stock enregistrée');
      }
      setOpMode(null);
      setOpProduit(-1);
      setOpQuantite(0);
      await loadStocks();
    } catch (error) {
      console.error('Erreur opération de stock:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de lopération de stock'));
    } finally {
      setOpLoading(false);
    }
  }, [loadStocks, opMode, opProduit, opQuantite, opType, toast]);

  const operationTypes = useMemo(
    () => (opMode === 'entree' ? TYPE_MVSTOCK_ENTREE : TYPE_MVSTOCK_SORTIE),
    [opMode]
  );

  const columns = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'produitLibelle',
        title: 'Produit',
        width: '260px',
        render: (_: unknown, item: StockDTO) => item.produitLibelle ?? '-',
      },
      {
        key: 'produitCode',
        title: 'Code',
        width: '150px',
        render: (_: unknown, item: StockDTO) => item.produitCode ?? '-',
      },
      {
        key: 'locationNom',
        title: 'Emplacement',
        width: '150px',
        render: (_: unknown, item: StockDTO) => item.locationNom ?? 'Principal',
      },
      {
        key: 'quantiteDisponible',
        title: 'Disponible',
        width: '120px',
        render: (value: unknown) => Number(value ?? 0),
      },
      {
        key: 'quantite',
        title: 'Quantité',
        width: '120px',
        render: (value: unknown) => Number(value ?? 0),
      },
    ],
    []
  );

  const renderRowActions = useCallback(
    (item: StockDTO) => (
      <div className="flex items-center gap-1">
        {item.produitId != null && (
          <>
            <button
              type="button"
              title="Entrée de stock"
              onClick={() => openOperation('entree', item.produitId)}
              className="flex items-center px-2 py-1 mr-1 text-green-700 hover:bg-green-50 rounded"
            >
              <ArrowDownToLine className="w-4 h-4 mr-1" />
              Entrée
            </button>
            <button
              type="button"
              title="Sortie de stock"
              onClick={() => openOperation('sortie', item.produitId)}
              className="flex items-center px-2 py-1 text-red-700 hover:bg-red-50 rounded"
            >
              <ArrowUpFromLine className="w-4 h-4 mr-1" />
              Sortie
            </button>
          </>
        )}
      </div>
    ),
    [openOperation]
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {casaId == null && (
        <div className="col-span-12 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Sélectionnez une entreprise dans la barre supérieure pour consulter et gérer les stocks.
        </div>
      )}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Gestion des Stocks
          </h2>
          {canOperate && (
            <button
              type="button"
              onClick={() => openOperation('entree')}
              disabled={casaId == null}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvelle entrée</span>
            </button>
          )}
        </div>
      </div>

      {opMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {opMode === 'entree'
                    ? 'Entrée de stock'
                    : 'Sortie de stock'}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {opMode === 'entree'
                    ? 'Réceptionnez des produits dans le stock.'
                    : 'Retirez des produits du stock.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeOperation}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Produit
                  <span className="text-red-500"> *</span>
                </label>
                <select
                  value={opProduit}
                  disabled={opProduit > 0}
                  onChange={(e) => setOpProduit(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
                >
                  <option value={-1}>
                    {produits.length === 0
                      ? 'Aucun produit disponible'
                      : '-- Sélectionner un produit --'}
                  </option>
                  {produits.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.libelle || p.codeProduit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de mouvement
                  <span className="text-red-500"> *</span>
                </label>
                <select
                  value={opType}
                  onChange={(e) => setOpType(e.target.value as TypeMvstock)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
                >
                  {operationTypes.map((t) => (
                    <option key={t} value={t}>
                      {TYPE_MVSTOCK_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantité
                  <span className="text-red-500"> *</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={opQuantite}
                  onChange={(e) => setOpQuantite(Number(e.target.value))}
                  placeholder="Ex : 10"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
              <button
                type="button"
                onClick={closeOperation}
                disabled={opLoading}
                className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSubmitOperation}
                disabled={opLoading}
                className="px-4 py-2 rounded-md bg-theme-1 text-white font-medium shadow-sm hover:opacity-90 transition disabled:opacity-50"
              >
                {opLoading ? 'Enregistrement...' : 'Valider'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="col-span-12">
        <Table
          data={stocks}
          columns={columns}
          loading={loading}
          title="Niveaux de stock"
          pagination={true}
          pageSize={15}
          searchable={true}
          searchPlaceholder="Rechercher un produit..."
          emptyMessage="Aucun stock trouvé"
          showActions={true}
          onEdit={undefined}
          onDelete={undefined}
          customActions={canOperate ? renderRowActions : undefined}
        />
      </div>
    </div>
  );
};

export default Stocks;