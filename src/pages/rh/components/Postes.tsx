import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import posteService from '../services/posteService';
import departementService from '../services/departementService';
import {
  NIVEAU_POSTE_OPTIONS,
  type DepartementDTO,
  type NiveauPosteType,
  type PosteDTO,
  type PosteRequest,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface PosteFormData {
  id?: number;
  designationPoste: string;
  departementId: number;
  niveau: NiveauPosteType;
  description?: string;
  salaireMin: string;
  salaireMax: string;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const Postes: React.FC = () => {
  const toast = useToast();

  const [postes, setPostes] = useState<PosteDTO[]>([]);
  const [departements, setDepartements] = useState<DepartementDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PosteFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: PosteDTO | null;
  }>({ open: false, item: null });

  const loadPostes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await posteService.findAll();
      setPostes(data || []);
    } catch (error) {
      console.error('Erreur chargement postes:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les postes'));
      setPostes([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPostes();
    departementService
      .findAll()
      .then((data) => setDepartements(data || []))
      .catch(() => setDepartements([]));
  }, [loadPostes]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((poste: PosteDTO): void => {
    setEditing({
      id: poste.id,
      designationPoste: poste.designationPoste ?? '',
      departementId: poste.departementId ?? 0,
      niveau: poste.niveau ?? 'JUNIOR',
      description: poste.description ?? undefined,
      salaireMin:
        poste.salaireMin !== undefined && poste.salaireMin !== null
          ? String(poste.salaireMin)
          : '',
      salaireMax:
        poste.salaireMax !== undefined && poste.salaireMax !== null
          ? String(poste.salaireMax)
          : '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((poste: PosteDTO): void => {
    setConfirm({ open: true, item: poste });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await posteService.delete(confirm.item.id);
      toast.success('Poste supprimé');
      await loadPostes();
    } catch (error) {
      console.error('Erreur suppression poste:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadPostes, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const designationPoste =
        typeof data.designationPoste === 'string'
          ? data.designationPoste.trim()
          : '';
      if (!designationPoste) {
        toast.error('La désignation du poste est obligatoire');
        return;
      }

      const departementId = Number(data.departementId ?? 0);
      if (!departementId) {
        toast.error('Sélectionnez un département');
        return;
      }

      const request: PosteRequest = {
        designationPoste,
        departementId,
        niveau: (data.niveau as NiveauPosteType) || 'JUNIOR',
        description: editing?.description,
        salaireMin:
          data.salaireMin !== undefined && data.salaireMin !== null
            ? Number(data.salaireMin) || 0
            : undefined,
        salaireMax:
          data.salaireMax !== undefined && data.salaireMax !== null
            ? Number(data.salaireMax) || 0
            : undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          const updateRequest: PosteRequest = {
            ...request,
            salaireMin:
              request.salaireMin !== undefined && request.salaireMin !== 0
                ? request.salaireMin
                : undefined,
            salaireMax:
              request.salaireMax !== undefined && request.salaireMax !== 0
                ? request.salaireMax
                : undefined,
          };
          await posteService.update(editing.id, updateRequest);
          toast.success('Poste mis à jour');
        } else {
          await posteService.create(request);
          toast.success('Poste créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadPostes();
      } catch (error) {
        console.error('Erreur enregistrement poste:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadPostes, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'designationPoste',
        label: 'Désignation',
        type: 'text',
        required: true,
        placeholder: 'Ex : Commercial',
      },
      {
        name: 'departementId',
        label: 'Département',
        type: 'custom',
        required: true,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            onChange={(e) => props.onChange(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {departements.length === 0
                ? 'Créez d’abord un département'
                : '-- Sélectionner un département --'}
            </option>
            {departements.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nomDepartement}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'niveau',
        label: 'Niveau',
        type: 'select',
        required: true,
        options: NIVEAU_POSTE_OPTIONS,
      },
      {
        name: 'salaireMin',
        label: 'Salaire min',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'salaireMax',
        label: 'Salaire max',
        type: 'number',
        required: false,
        placeholder: '0',
      },
    ],
    [departements]
  );

  const columns: Column<PosteDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'designationPoste',
        title: 'Désignation',
        width: '250px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'nomDepartement',
        title: 'Département',
        width: '180px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'niveau',
        title: 'Niveau',
        width: '130px',
        render: (_: unknown, item: PosteDTO) => item.niveauLabel ?? '-',
      },
      {
        key: 'salaireMin',
        title: 'Salaire min',
        width: '150px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'salaireMax',
        title: 'Salaire max',
        width: '150px',
        render: (value: unknown) => usdCurrency(value),
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Postes</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau poste</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier le poste' : 'Ajouter un poste'}
            fields={formFields}
            initialData={
              (editing || { designationPoste: '', departementId: 0, niveau: 'JUNIOR', salaireMin: '', salaireMax: '' }) as Record<string, unknown>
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
        title="Supprimer le poste"
        message={`Êtes-vous sûr de vouloir supprimer le poste "${confirm.item?.designationPoste}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={postes}
          columns={columns}
          loading={loading}
          title="Liste des postes"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un poste..."
          emptyMessage="Aucun poste trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Postes;