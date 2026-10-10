import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import avoirService from '../services/avoirService';
import venteService from '../services/venteService';
import type {
  AvoirCreateRequest,
  AvoirDTO,
  VenteDTO,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

interface AvoirFormData {
  id?: number;
  venteId: number;
  dateAvoir: string;
  numeroAvoir: string;
  montant: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Avoirs: React.FC = () => {
  const toast = useToast();

  const [avoirs, setAvoirs] = useState<AvoirDTO[]>([]);
  const [ventes, setVentes] = useState<VenteDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVentes, setLoadingVentes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AvoirFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: AvoirDTO | null;
  }>({ open: false, item: null });

  const loadAvoirs = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await avoirService.findAll();
      setAvoirs(data || []);
    } catch (error) {
      console.error('Erreur chargement avoirs:', error);
      toast.error('Impossible de charger les avoirs');
      setAvoirs([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadVentes = useCallback(async (): Promise<void> => {
    setLoadingVentes(true);
    try {
      const data = await venteService.findAll();
      setVentes(data || []);
    } catch (error) {
      console.error('Erreur chargement ventes:', error);
      setVentes([]);
    } finally {
      setLoadingVentes(false);
    }
  }, []);

  useEffect(() => {
    loadAvoirs();
    loadVentes();
  }, [loadAvoirs, loadVentes]);

  const avoirVenteIds = useMemo(
    () =>
      new Set(
        (avoirs || [])
          .map((a) => a.vente?.id)
          .filter((id): id is number => typeof id === 'number')
      ),
    [avoirs]
  );

  const avoirsVentes = useMemo(
    () =>
      (ventes || []).filter(
        (v) =>
          v.id !== undefined &&
          !avoirVenteIds.has(v.id) &&
          v.statutVente !== 'ANNULEE'
      ),
    [avoirVenteIds, ventes]
  );

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((avoir: AvoirDTO): void => {
    setEditing({
      id: avoir.id,
      venteId: avoir.vente?.id ?? 0,
      dateAvoir: avoir.dateAvoir ?? '',
      numeroAvoir: avoir.numeroAvoir ?? '',
      montant:
        avoir.montant ?? avoir.montant === 0 ? '0' : '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((avoir: AvoirDTO): void => {
    setConfirm({ open: true, item: avoir });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await avoirService.delete(confirm.item.id);
      toast.success('Avoir supprimé');
      await loadAvoirs();
    } catch (error) {
      console.error('Erreur suppression avoir:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadAvoirs, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const montant = Number(data.montant ?? 0);
      const dateAvoir =
        typeof data.dateAvoir === 'string' && data.dateAvoir
          ? `${data.dateAvoir}:00`
          : new Date().toISOString().slice(0, 19);

      try {
        setSubmitting(true);
        if (editing?.id) {
          await avoirService.update(editing.id, {
            dateAvoir,
            numeroAvoir:
              typeof data.numeroAvoir === 'string'
                ? data.numeroAvoir.trim()
                : '',
            montant,
          });
          toast.success('Avoir mis à jour');
        } else {
          const venteId = Number(data.venteId ?? 0);
          if (!venteId) {
            toast.error('Sélectionnez une vente');
            return;
          }
          const request: AvoirCreateRequest = {
            vente: { id: venteId },
            dateAvoir,
            montant,
          };
          await avoirService.create(request);
          toast.success('Avoir créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadAvoirs();
      } catch (error) {
        console.error('Erreur enregistrement avoir:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadAvoirs, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'venteId',
        label: 'Vente',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingVentes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingVentes
                ? 'Chargement...'
                : avoirsVentes.length === 0
                  ? 'Aucune vente disponible'
                  : '-- Sélectionner une vente --'}
            </option>
            {avoirsVentes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.codeVente} — {v.client?.nomClient ?? ''}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'montant',
        label: 'Montant',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'dateAvoir',
        label: 'Date de l’avoir',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <input
            type="datetime-local"
            value={typeof props.value === 'string' ? props.value.slice(0, 16) : ''}
            onChange={(e) => props.onChange(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          />
        ),
      },
      {
        name: 'numeroAvoir',
        label: 'N° Avoir',
        type: 'text',
        required: false,
        placeholder: 'Laissé vide : généré automatiquement',
      },
    ],
    [avoirsVentes, editing?.id, loadingVentes]
  );

  const columns: Column<AvoirDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'numeroAvoir',
        title: 'N° Avoir',
        width: '170px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateAvoir',
        title: 'Date',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'vente',
        title: 'Vente',
        width: '190px',
        render: (_: unknown, item: AvoirDTO) =>
          item.vente?.codeVente ?? '-',
      },
      {
        key: 'montant',
        title: 'Montant',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Avoirs</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel avoir</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier l’avoir' : 'Créer un avoir'}
            fields={formFields}
            initialData={
              (editing || { venteId: 0, montant: '', dateAvoir: '', numeroAvoir: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Créer'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer l’avoir"
        message={`Êtes-vous sûr de vouloir supprimer l’avoir "${confirm.item?.numeroAvoir}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={avoirs}
          columns={columns}
          loading={loading}
          title="Liste des avoirs"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un avoir..."
          emptyMessage="Aucun avoir trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Avoirs;