import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import departementService from '../services/departementService';
import employeService from '../services/employeService';
import type { DepartementDTO, DepartementRequest, EmployeDTO } from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface DepartementFormData {
  id?: number;
  nomDepartement: string;
  responsableId: number;
}

const Departements: React.FC = () => {
  const toast = useToast();

  const [departements, setDepartements] = useState<DepartementDTO[]>([]);
  const [employes, setEmployes] = useState<EmployeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DepartementFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: DepartementDTO | null;
  }>({ open: false, item: null });

  const loadDepartements = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await departementService.findAll();
      setDepartements(data || []);
    } catch (error) {
      console.error('Erreur chargement départements:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les départements'));
      setDepartements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDepartements();
    employeService
      .findAll()
      .then((data) => setEmployes(data || []))
      .catch(() => setEmployes([]));
  }, [loadDepartements]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((departement: DepartementDTO): void => {
    setEditing({
      id: departement.id,
      nomDepartement: departement.nomDepartement ?? '',
      responsableId: departement.responsableId ?? 0,
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((departement: DepartementDTO): void => {
    setConfirm({ open: true, item: departement });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await departementService.delete(confirm.item.id);
      toast.success('Département supprimé');
      await loadDepartements();
    } catch (error) {
      console.error('Erreur suppression département:', error);
      toast.error(getApiErrorMessage(error, 'Suppression impossible : le département contient peut-être des employés, ou une erreur est survenue'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadDepartements, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nomDepartement =
        typeof data.nomDepartement === 'string'
          ? data.nomDepartement.trim()
          : '';
      if (!nomDepartement) {
        toast.error('Le nom du département est obligatoire');
        return;
      }

      const request: DepartementRequest = {
        nomDepartement,
        responsableId: Number(data.responsableId ?? 0) || undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await departementService.update(editing.id, request);
          toast.success('Département mis à jour');
        } else {
          await departementService.create(request);
          toast.success('Département créé');
        }
        setShowForm(false);
        setEditing(null);
        await loadDepartements();
      } catch (error) {
        console.error('Erreur enregistrement département:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing?.id, loadDepartements, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nomDepartement',
        label: 'Nom du département',
        type: 'text',
        required: true,
        placeholder: 'Ex : Commercial',
      },
      {
        name: 'responsableId',
        label: 'Responsable',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            onChange={(e) => props.onChange(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1"
          >
            <option value={0}>
              {employes.length === 0
                ? 'Aucun employé (créez-en un d’abord)'
                : '-- Aucun responsable --'}
            </option>
            {employes.map((e) => (
              <option key={e.id} value={e.id}>
                {e.matricule ? `${e.matricule} — ` : ''}
                {e.nom} {e.prenom ?? ''}
              </option>
            ))}
          </select>
        ),
      },
    ],
    [employes]
  );

  const columns: Column<DepartementDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'nomDepartement',
        title: 'Nom',
        width: '250px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'nomCompletResponsable',
        title: 'Responsable',
        width: '250px',
        render: (_: unknown, item: DepartementDTO) =>
          item.nomCompletResponsable ?? item.responsable ?? '-',
      },
      {
        key: 'employeDTOS',
        title: 'Employés',
        width: '120px',
        render: (_: unknown, item: DepartementDTO) =>
          item.nombreEmployes ?? item.employeDTOS?.length ?? 0,
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Départements</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau département</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={
              editing ? 'Modifier le département' : 'Ajouter un département'
            }
            fields={formFields}
            initialData={
              (editing || { nomDepartement: '', responsableId: 0 }) as Record<string, unknown>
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
        title="Supprimer le département"
        message={`Êtes-vous sûr de vouloir supprimer le département "${confirm.item?.nomDepartement}" ?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={departements}
          columns={columns}
          loading={loading}
          title="Liste des départements"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un département..."
          emptyMessage="Aucun département trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Departements;