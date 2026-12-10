import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import fournisseurService from '../services/fournisseurService';
import type { FormField } from '../../../components/Form';
import type {
  FournisseurDTO,
  FournisseurRequest,
} from '../types/achat';

import { getApiErrorMessage } from '../../../utils/apiError';
const Fournisseurs: React.FC = () => {
  const toast = useToast();

  const [fournisseurs, setFournisseurs] = useState<FournisseurDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<FournisseurDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: FournisseurDTO | null;
  }>({ open: false, item: null });

  const loadFournisseurs = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await fournisseurService.findAll();
      setFournisseurs(data || []);
    } catch (error) {
      console.error('Erreur chargement fournisseurs:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les fournisseurs'));
      setFournisseurs([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFournisseurs();
  }, [loadFournisseurs]);

  const handleCreate = useCallback((): void => {
    setEditingFournisseur(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((fournisseur: FournisseurDTO): void => {
    setEditingFournisseur(fournisseur);
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((fournisseur: FournisseurDTO): void => {
    setConfirm({ open: true, item: fournisseur });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await fournisseurService.delete(confirm.item.id);
      toast.success('Fournisseur supprimé');
      await loadFournisseurs();
    } catch (error) {
      console.error('Erreur suppression fournisseur:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadFournisseurs, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomFournisseur =
        typeof data.nomFournisseur === 'string' ? data.nomFournisseur.trim() : '';
      if (!nomFournisseur) {
        toast.error('Le nom du fournisseur est obligatoire');
        return;
      }

      const request: FournisseurRequest = {
        nomFournisseur,
        phoneFournisseur:
          typeof data.phoneFournisseur === 'string'
            ? data.phoneFournisseur.trim() || undefined
            : undefined,
        emailFournisseur:
          typeof data.emailFournisseur === 'string'
            ? data.emailFournisseur.trim() || undefined
            : undefined,
        adresseFournisseur:
          typeof data.adresseFournisseur === 'string'
            ? data.adresseFournisseur.trim() || undefined
            : undefined,
      };

      try {
        setSubmitting(true);
        if (editingFournisseur?.id) {
          await fournisseurService.update(editingFournisseur.id, request);
          toast.success('Fournisseur mis à jour');
        } else {
          await fournisseurService.create(request);
          toast.success('Fournisseur créé');
        }
        setShowForm(false);
        setEditingFournisseur(null);
        await loadFournisseurs();
      } catch (error) {
        console.error('Erreur enregistrement fournisseur:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editingFournisseur, loadFournisseurs, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditingFournisseur(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nomFournisseur',
        label: 'Nom du fournisseur',
        type: 'text',
        required: true,
        placeholder: 'Ex : Société ABCD',
      },
      {
        name: 'phoneFournisseur',
        label: 'Téléphone',
        type: 'text',
        required: false,
        placeholder: 'Ex : +225 07 00 00 00 00',
      },
      {
        name: 'emailFournisseur',
        label: 'E-mail',
        type: 'email',
        required: false,
        placeholder: 'contact@societe.com',
      },
      {
        name: 'adresseFournisseur',
        label: 'Adresse',
        type: 'textarea',
        required: false,
        placeholder: 'Adresse du fournisseur',
      },
    ],
    []
  );

  const columns: Column<FournisseurDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'nomFournisseur',
        title: 'Nom',
        width: '220px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'phoneFournisseur',
        title: 'Téléphone',
        width: '160px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'emailFournisseur',
        title: 'E-mail',
        width: '220px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'adresseFournisseur',
        title: 'Adresse',
        width: '220px',
        render: (value: unknown) => String(value ?? '-'),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Fournisseurs</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau fournisseur</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={
              editingFournisseur
                ? 'Modifier le fournisseur'
                : 'Ajouter un fournisseur'
            }
            fields={formFields}
            initialData={
              (editingFournisseur || {}) as Record<string, unknown>
            }
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            submitText={editingFournisseur ? 'Mettre à jour' : 'Ajouter'}
            loading={submitting}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        title="Supprimer le fournisseur"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.nomFournisseur}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={fournisseurs}
          columns={columns}
          loading={loading}
          title="Liste des fournisseurs"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un fournisseur..."
          emptyMessage="Aucun fournisseur trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Fournisseurs;