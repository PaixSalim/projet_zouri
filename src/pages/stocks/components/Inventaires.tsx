import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import inventaireService from '../services/inventaireService';
import stockService from '../services/stockService';
import type { FormField } from '../../../components/Form';
import type { EntrepotDTO } from '../types/entrepot';
import type {
  InventaireCreateRequest,
  InventaireDTO,
} from '../types/inventaire';

interface InventaireFormData {
  entrepotId: number;
  dateInventaire: string;
}

const Inventaires: React.FC = () => {
  const toast = useToast();

  const [inventaires, setInventaires] = useState<InventaireDTO[]>([]);
  const [entrepots, setEntrepots] = useState<EntrepotDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingEntrepots, setLoadingEntrepots] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: InventaireDTO | null;
  }>({ open: false, item: null });

  const loadInventaires = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await inventaireService.findAll();
      setInventaires(data || []);
    } catch (error) {
      console.error('Erreur chargement inventaires:', error);
      toast.error('Impossible de charger les inventaires');
      setInventaires([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadEntrepots = useCallback(async (): Promise<void> => {
    setLoadingEntrepots(true);
    try {
      const data = await stockService.getEntrepots(0, 100);
      setEntrepots(data.content ?? []);
    } catch (error) {
      console.error('Erreur chargement entrepôts:', error);
      setEntrepots([]);
    } finally {
      setLoadingEntrepots(false);
    }
  }, []);

  useEffect(() => {
    loadInventaires();
    loadEntrepots();
  }, [loadInventaires, loadEntrepots]);

  const handleCreate = useCallback((): void => {
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((inventaire: InventaireDTO): void => {
    setConfirm({ open: true, item: inventaire });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await inventaireService.delete(confirm.item.id);
      toast.success('Inventaire supprimé');
      await loadInventaires();
    } catch (error) {
      console.error('Erreur suppression inventaire:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadInventaires, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const entrepotId = Number(data.entrepotId ?? 0);
      const dateInventaire =
        typeof data.dateInventaire === 'string' && data.dateInventaire
          ? `${data.dateInventaire}:00`
          : undefined;

      if (!entrepotId) {
        toast.error('Sélectionnez un entrepôt');
        return;
      }

      try {
        setSubmitting(true);
        const request: InventaireCreateRequest = {
          dateInventaire: dateInventaire ?? new Date().toISOString().slice(0, 19),
          entrepotDTO: { id: entrepotId },
          lignes: [],
        };
        await inventaireService.create(request);
        toast.success('Inventaire créé');

        setShowForm(false);
        await loadInventaires();
      } catch (error) {
        console.error('Erreur création inventaire:', error);
        toast.error('Erreur lors de la création');
      } finally {
        setSubmitting(false);
      }
    },
    [loadInventaires, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'entrepotId',
        label: 'Entrepôt',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingEntrepots}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingEntrepots
                ? 'Chargement...'
                : entrepots.length === 0
                  ? 'Aucun entrepôt disponible'
                  : '-- Sélectionner un entrepôt --'}
            </option>
            {entrepots.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nomEntrepot}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'dateInventaire',
        label: 'Date de l’inventaire',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="datetime-local"
            value={typeof props.value === 'string' ? props.value : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
    ],
    [entrepots, loadingEntrepots]
  );

  const columns: Column<InventaireDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'dateInventaire',
        title: 'Date',
        width: '180px',
        type: 'datetime',
      },
      {
        key: 'entrepot',
        title: 'Entrepôt',
        width: '250px',
        render: (_: unknown, item: InventaireDTO) =>
          item.entrepotDTO?.nomEntrepot ?? '-',
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '120px',
        render: (_: unknown, item: InventaireDTO) => item.lignes?.length ?? 0,
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Inventaires</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel inventaire</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title="Ajouter un inventaire"
            fields={formFields}
            initialData={{ entrepotId: 0, dateInventaire: '' }}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText="Créer"
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l'inventaire"
        message={`Êtes-vous sûr de vouloir supprimer cet inventaire ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={inventaires}
          columns={columns}
          loading={loading}
          title="Liste des inventaires"
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher par entrepôt..."
          emptyMessage="Aucun inventaire trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Inventaires;