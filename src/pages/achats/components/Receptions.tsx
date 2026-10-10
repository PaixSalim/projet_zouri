import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, XCircle } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import receptionService from '../services/receptionService';
import commandeFournisseurService from '../services/commandeFournisseurService';
import { ETAT_COMMANDE_LABELS } from '../types/achat';
import type { FormField } from '../../../components/Form';
import type {
  CommandeFournisseurDTO,
  ReceptionCreateRequest,
  ReceptionDTO,
  ReceptionUpdateRequest,
} from '../types/achat';

interface ReceptionFormData {
  commandeId: number;
  dateReception: string;
}

const Receptions: React.FC = () => {
  const toast = useToast();

  const [receptions, setReceptions] = useState<ReceptionDTO[]>([]);
  const [commandes, setCommandes] = useState<CommandeFournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCommandes, setLoadingCommandes] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ReceptionFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: ReceptionDTO | null;
  }>({ open: false, item: null });
  const [annulerConfirm, setAnnulerConfirm] = useState<{
    open: boolean;
    item: ReceptionDTO | null;
  }>({ open: false, item: null });

  const loadReceptions = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await receptionService.findAll();
      setReceptions(data || []);
    } catch (error) {
      console.error('Erreur chargement réceptions:', error);
      toast.error('Impossible de charger les réceptions');
      setReceptions([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadCommandes = useCallback(async (): Promise<void> => {
    setLoadingCommandes(true);
    try {
      const data = await commandeFournisseurService.findAll();
      const facturables = (data || []).filter(
        (c) => c.etatCom === 'ENVOYEE' || c.etatCom === 'RECEPTION_PARTIELLE'
      );
      setCommandes(facturables);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      setCommandes([]);
    } finally {
      setLoadingCommandes(false);
    }
  }, []);

  useEffect(() => {
    loadReceptions();
    loadCommandes();
  }, [loadReceptions, loadCommandes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((reception: ReceptionDTO): void => {
    setEditing({
      commandeId: reception.commande?.id ?? 0,
      dateReception: reception.dateReception ?? '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((reception: ReceptionDTO): void => {
    setConfirm({ open: true, item: reception });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await receptionService.delete(confirm.item.id);
      toast.success('Réception supprimée');
      await loadReceptions();
      await loadCommandes();
    } catch (error) {
      console.error('Erreur suppression réception:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadCommandes, loadReceptions, toast]);

  const handleAnnuler = useCallback((reception: ReceptionDTO): void => {
    setAnnulerConfirm({ open: true, item: reception });
  }, []);

  const handleConfirmAnnuler = useCallback(async (): Promise<void> => {
    if (!annulerConfirm.item?.id) {
      return;
    }
    try {
      await receptionService.annuler(annulerConfirm.item.id);
      toast.success('Réception annulée, stock rétabli');
      await loadReceptions();
      await loadCommandes();
    } catch (error) {
      console.error('Erreur annulation réception:', error);
      toast.error('Erreur lors de l’annulation');
    } finally {
      setAnnulerConfirm({ open: false, item: null });
    }
  }, [annulerConfirm.item, loadCommandes, loadReceptions, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const commandeId = Number(data.commandeId ?? 0);
      const dateReception =
        typeof data.dateReception === 'string' && data.dateReception
          ? `${data.dateReception}:00`
          : new Date().toISOString().slice(0, 19);

      if (!editing?.id && !commandeId) {
        toast.error('Sélectionnez une commande');
        return;
      }

      try {
        setSubmitting(true);
        if (editing?.id) {
          const request: ReceptionUpdateRequest = {
            dateReception,
            lignes: [],
          };
          await receptionService.update(editing.id, request);
          toast.success('Réception mise à jour');
        } else {
          const request: ReceptionCreateRequest = {
            commande: { id: commandeId },
            dateReception,
            lignes: [],
          };
          await receptionService.create(request);
          toast.success('Réception créée');
        }
        setShowForm(false);
        setEditing(null);
        await loadReceptions();
        await loadCommandes();
      } catch (error) {
        console.error('Erreur enregistrement réception:', error);
        toast.error('Erreur lors de l’enregistrement');
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadCommandes, loadReceptions, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'commandeId',
        label: 'Commande',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingCommandes || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingCommandes
                ? 'Chargement...'
                : commandes.length === 0
                  ? 'Aucune commande réceptionnable (envoyée ou réception partielle)'
                  : '-- Sélectionner une commande --'}
            </option>
            {commandes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.numCommande} · {(c.etatCom && ETAT_COMMANDE_LABELS[c.etatCom]) || ''}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'dateReception',
        label: 'Date de réception',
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
    ],
    [commandes, editing?.id, loadingCommandes]
  );

  const columns: Column<ReceptionDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'dateReception',
        title: 'Date de réception',
        width: '180px',
        type: 'datetime',
      },
      {
        key: 'commande',
        title: 'Commande',
        width: '190px',
        render: (_: unknown, item: ReceptionDTO) =>
          item.commande?.numCommande ?? '-',
      },
      {
        key: 'fournisseur',
        title: 'Fournisseur',
        width: '200px',
        render: (_: unknown, item: ReceptionDTO) =>
          item.commande?.fournisseur?.nomFournisseur ?? '-',
      },
      {
        key: 'lignes',
        title: 'Lignes',
        width: '90px',
        render: (_: unknown, item: ReceptionDTO) => item.lignes?.length ?? 0,
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Réceptions</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle réception</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier la réception' : 'Ajouter une réception'}
            fields={formFields}
            initialData={
              (editing || { commandeId: 0, dateReception: '' }) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editing ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer la réception"
        message={`Êtes-vous sûr de vouloir supprimer cette réception ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={annulerConfirm.open}
        title="Annuler la réception"
        message="L'annulation sort les quantités du stock et décrémente les quantités reçues de la commande. Continuer ?"
        onConfirm={handleConfirmAnnuler}
        onCancel={() => setAnnulerConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={receptions}
          columns={columns}
          loading={loading}
          title="Liste des réceptions"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) => (
            <button
              type="button"
              onClick={() => handleAnnuler(item)}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-500 mr-2"
              title="Annuler la réception (sortie de stock)"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
          searchable={true}
          searchPlaceholder="Rechercher une réception..."
          emptyMessage="Aucune réception trouvée"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Receptions;