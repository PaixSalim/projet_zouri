import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import devisService from '../services/devisService';
import clientService from '../services/clientService';
import {
  STATUT_DEVIS_LABELS,
  type ClientDTO,
  type DevisCreateRequest,
  type DevisDTO,
  type StatutDevisType,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface DevisFormData {
  id?: number;
  clientId: number;
  dateExpiration: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Devis: React.FC = () => {
  const toast = useToast();

  const [devisList, setDevisList] = useState<DevisDTO[]>([]);
  const [clients, setClients] = useState<ClientDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DevisFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [convertingId, setConvertingId] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: DevisDTO | null;
  }>({ open: false, item: null });
  const [convertConfirm, setConvertConfirm] = useState<{
    open: boolean;
    item: DevisDTO | null;
  }>({ open: false, item: null });

  const loadDevis = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await devisService.findAll();
      setDevisList(data || []);
    } catch (error) {
      console.error('Erreur chargement devis:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les devis'));
      setDevisList([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadClients = useCallback(async (): Promise<void> => {
    setLoadingClients(true);
    try {
      const data = await clientService.findAll();
      setClients(data || []);
    } catch (error) {
      console.error('Erreur chargement clients:', error);
      setClients([]);
    } finally {
      setLoadingClients(false);
    }
  }, []);

  useEffect(() => {
    loadDevis();
    loadClients();
  }, [loadDevis, loadClients]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((devis: DevisDTO): void => {
    if (devis.statut !== 'BROUILLON') {
      toast.error('Seuls les devis brouillon peuvent être modifiés');
      return;
    }
    if ((devis.ligneDevisDTOS?.length ?? 0) > 0) {
      toast.error(
        'Impossible de modifier ici un devis avec lignes — convertissez-le en vente'
      );
      return;
    }
    setEditing({
      id: devis.id,
      clientId: devis.clientDTO?.id ?? 0,
      dateExpiration: devis.dateExpiration ?? '',
    });
    setShowForm(true);
  }, [toast]);

  const handleDelete = useCallback((devis: DevisDTO): void => {
    setConfirm({ open: true, item: devis });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await devisService.delete(confirm.item.id);
      toast.success('Devis supprimé');
      await loadDevis();
    } catch (error) {
      console.error('Erreur suppression devis:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadDevis, toast]);

  const handleConvert = useCallback((devis: DevisDTO): void => {
    if (devis.statut !== 'BROUILLON') {
      toast.error('Seul un devis brouillon peut être converti');
      return;
    }
    setConvertConfirm({ open: true, item: devis });
  }, [toast]);

  const handleConfirmConvert = useCallback(async (): Promise<void> => {
    if (!convertConfirm.item?.id) {
      return;
    }
    setConvertingId(convertConfirm.item.id);
    try {
      const vente = await devisService.convertirEnVente(convertConfirm.item.id);
      toast.success(`Devis converti en vente ${vente.codeVente ?? ''}`);
      await loadDevis();
    } catch (error) {
      console.error('Erreur conversion devis:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la conversion'));
    } finally {
      setConvertingId(null);
      setConvertConfirm({ open: false, item: null });
    }
  }, [convertConfirm.item, loadDevis, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const clientId = Number(data.clientId ?? 0);
      const dateExpiration =
        typeof data.dateExpiration === 'string' && data.dateExpiration
          ? data.dateExpiration
          : undefined;

      try {
        setSubmitting(true);
        if (editing?.id) {
          await devisService.update(editing.id, {
            dateExpiration,
          });
          toast.success('Devis mis à jour');
        } else {
          if (!clientId) {
            toast.error('Sélectionnez un client');
            return;
          }
          const request: DevisCreateRequest = {
            clientDTO: { id: clientId },
            dateCreation: new Date().toISOString().slice(0, 19),
            dateExpiration,
          };
          await devisService.create(request);
          toast.success('Devis créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadDevis();
      } catch (error) {
        console.error('Erreur enregistrement devis:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadDevis, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'clientId',
        label: 'Client',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingClients || !!editing?.id}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingClients
                ? 'Chargement...'
                : clients.length === 0
                  ? 'Aucun client disponible'
                  : '-- Sélectionner un client --'}
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomClient}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'dateExpiration',
        label: 'Date d’expiration',
        type: 'date',
        required: false,
      },
    ],
    [clients, editing?.id, loadingClients]
  );

  const columns: Column<DevisDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '60px' },
      {
        key: 'numeroDevis',
        title: 'N° Devis',
        width: '170px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'dateCreation',
        title: 'Créé le',
        width: '160px',
        type: 'datetime',
      },
      {
        key: 'dateExpiration',
        title: 'Expire le',
        width: '130px',
        render: (value: unknown) => {
          const raw = typeof value === 'string' ? value : '';
          const d = raw.slice(0, 10);
          if (d) {
            const dt = new Date(`${d}T00:00:00`);
            return isNaN(dt.getTime())
              ? '-'
              : dt.toLocaleDateString('fr-FR');
          }
          return '-';
        },
      },
      {
        key: 'clientDTO',
        title: 'Client',
        width: '190px',
        render: (_: unknown, item: DevisDTO) =>
          item.clientDTO?.nomClient ?? '-',
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '120px',
        render: (value: unknown) => {
          const statut = value as StatutDevisType;
          return STATUT_DEVIS_LABELS[statut] ?? String(value ?? '-');
        },
      },
      {
        key: 'montantTotal',
        title: 'Montant',
        width: '130px',
        render: (value: unknown) => usdCurrency(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Devis</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau devis</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le devis' : 'Ajouter un devis'}
            fields={formFields}
            initialData={
              (editing || { clientId: 0, dateExpiration: '' }) as Record<string, unknown>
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
        title="Supprimer le devis"
        message={`Êtes-vous sûr de vouloir supprimer le devis "${confirm.item?.numeroDevis}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <ConfirmDialog
        isOpen={convertConfirm.open}
        title="Convertir le devis en vente"
        message="Le devis sera converti en vente. Continuer ?"
        onConfirm={handleConfirmConvert}
        onCancel={() => setConvertConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={devisList}
          columns={columns}
          loading={loading}
          title="Liste des devis"
          onEdit={handleEdit}
          onDelete={handleDelete}
          customActions={(item) =>
            item.statut === 'BROUILLON' ? (
              <button
                type="button"
                onClick={() => handleConvert(item)}
                disabled={convertingId === item.id}
                className="inline-flex items-center gap-1 text-xs text-theme-1 hover:text-theme-2 disabled:opacity-50 mr-2"
                title="Convertir en vente"
              >
                <FileText className="w-4 h-4" />
                Convertir
              </button>
            ) : null
          }
          searchable={true}
          searchPlaceholder="Rechercher un devis..."
          emptyMessage="Aucun devis trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Devis;