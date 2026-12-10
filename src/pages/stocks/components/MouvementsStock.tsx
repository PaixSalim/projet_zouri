import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import mouvementStockService from '../services/mouvementStockService';
import { TYPE_MVSTOCK_LABELS } from '../types/stock';
import type { MouvementStockDTO } from '../types/mouvement';

import { getApiErrorMessage } from '../../../utils/apiError';
const MouvementsStock: React.FC = () => {
  const toast = useToast();

  const [mouvements, setMouvements] = useState<MouvementStockDTO[]>([]);
  const [loading, setLoading] = useState(false);

  const loadMouvements = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await mouvementStockService.findAll();
      setMouvements(data || []);
    } catch (error) {
      console.error('Erreur chargement mouvements:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les mouvements de stock'));
      setMouvements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadMouvements();
  }, [loadMouvements]);

  const columns: Column<MouvementStockDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      { key: 'dateMvt', title: 'Date', width: '170px', type: 'datetime' },
      {
        key: 'produitLibelle',
        title: 'Produit',
        width: '240px',
        render: (_: unknown, item: MouvementStockDTO) =>
          item.produitLibelle ?? '-',
      },
      {
        key: 'typeMvt',
        title: 'Type de mouvement',
        width: '200px',
        render: (value: unknown) =>
          TYPE_MVSTOCK_LABELS[value as keyof typeof TYPE_MVSTOCK_LABELS] ??
          String(value ?? '-'),
      },
      {
        key: 'qteMvt',
        title: 'Quantité',
        width: '110px',
        render: (value: unknown) => Number(value ?? 0),
      },
      {
        key: 'locationSourceNom',
        title: 'De',
        width: '140px',
        render: (_: unknown, item: MouvementStockDTO) =>
          item.locationSourceNom ?? '-',
      },
      {
        key: 'locationDestinationNom',
        title: 'Vers',
        width: '140px',
        render: (_: unknown, item: MouvementStockDTO) =>
          item.locationDestinationNom ?? '-',
      },
      {
        key: 'commentaire',
        title: 'Commentaire',
        width: '200px',
        render: (value: unknown) => String(value ?? '-'),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">
            Mouvements de stock
          </h2>
        </div>
      </div>

      <div className="col-span-12">
        <Table
          data={mouvements}
          columns={columns}
          loading={loading}
          title="Historique des mouvements"
          searchable={false}
          emptyMessage="Aucun mouvement trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default MouvementsStock;