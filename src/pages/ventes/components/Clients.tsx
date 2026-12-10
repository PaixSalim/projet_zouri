import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import clientService from '../services/clientService';
import {
  STATUT_CLIENT_LABELS,
  STATUT_CLIENT_OPTIONS,
  type ClientDTO,
  type ClientRequest,
  type StatutClientType,
} from '../types/vente';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface ClientFormData {
  id?: number;
  nomClient: string;
  emailClient: string;
  phoneClient: string;
  adresseClient: string;
  statut: StatutClientType;
}

const Clients: React.FC = () => {
  const toast = useToast();

  const [clients, setClients] = useState<ClientDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ClientFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: ClientDTO | null;
  }>({ open: false, item: null });

  const loadClients = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await clientService.findAll();
      setClients(data || []);
    } catch (error) {
      console.error('Erreur chargement clients:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les clients'));
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((client: ClientDTO): void => {
    setEditing({
      id: client.id,
      nomClient: client.nomClient ?? '',
      emailClient: client.emailClient ?? '',
      phoneClient: client.phoneClient ?? '',
      adresseClient: client.adresseClient ?? '',
      statut: client.statut ?? 'ACTIF',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((client: ClientDTO): void => {
    setConfirm({ open: true, item: client });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await clientService.delete(confirm.item.id);
      toast.success('Client supprimé');
      await loadClients();
    } catch (error) {
      console.error('Erreur suppression client:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadClients, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomClient =
        typeof data.nomClient === 'string' ? data.nomClient.trim() : '';
      if (!nomClient) {
        toast.error('Le nom du client est obligatoire');
        return;
      }

      const request: ClientRequest = {
        nomClient,
        emailClient:
          typeof data.emailClient === 'string'
            ? data.emailClient.trim() || undefined
            : undefined,
        phoneClient:
          typeof data.phoneClient === 'string'
            ? data.phoneClient.trim() || undefined
            : undefined,
        adresseClient:
          typeof data.adresseClient === 'string'
            ? data.adresseClient.trim() || undefined
            : undefined,
        statut:
          (data.statut as StatutClientType) || editing?.statut || 'ACTIF',
      };

      try {
        setSubmitting(true);
        if (editing) {
          await clientService.update(editing.id ?? 0, request);
          toast.success('Client mis à jour');
        } else {
          await clientService.create(request);
          toast.success('Client créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadClients();
      } catch (error) {
        console.error('Erreur enregistrement client:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadClients, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nomClient',
        label: 'Nom du client',
        type: 'text',
        required: true,
        placeholder: 'Ex : Jean Kouassi',
      },
      {
        name: 'phoneClient',
        label: 'Téléphone',
        type: 'text',
        required: false,
        placeholder: 'Ex : +225 07 00 00 00 00',
      },
      {
        name: 'emailClient',
        label: 'E-mail',
        type: 'email',
        required: false,
        placeholder: 'client@societe.com',
      },
      {
        name: 'adresseClient',
        label: 'Adresse',
        type: 'textarea',
        required: false,
        placeholder: 'Adresse du client',
      },
      {
        name: 'statut',
        label: 'Statut',
        type: 'select',
        required: false,
        options: STATUT_CLIENT_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        })),
      },
    ],
    []
  );

  const columns: Column<ClientDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'nomClient',
        title: 'Nom',
        width: '200px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'phoneClient',
        title: 'Téléphone',
        width: '150px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'emailClient',
        title: 'E-mail',
        width: '210px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '120px',
        render: (value: unknown) => {
          const statut = value as StatutClientType;
          return STATUT_CLIENT_LABELS[statut] ?? String(value ?? '-');
        },
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Clients</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau client</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le client' : 'Ajouter un client'}
            fields={formFields}
            initialData={
              (editing || { nomClient: '', phoneClient: '', emailClient: '', adresseClient: '', statut: 'ACTIF' }) as Record<string, unknown>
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
        title="Supprimer le client"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomClient}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={clients}
          columns={columns}
          loading={loading}
          title="Liste des clients"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un client..."
          emptyMessage="Aucun client trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Clients;