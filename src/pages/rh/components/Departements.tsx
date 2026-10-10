import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import departementService from '../services/departementService';
import type { DepartementDTO, DepartementRequest } from '../types/rh';
import type { FormField } from '../../../components/Form';

interface DepartementFormData {
  id?: number;
  nomDepartement: string;
  responsable: string;
}

const Departements: React.FC = () => {
  const toast = useToast();

  const [departements, setDepartements] = useState<DepartementDTO[]>([]);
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
      toast.error('Impossible de charger les départements');
      setDepartements([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDepartements();
  }, [loadDepartements]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((departement: DepartementDTO): void => {
    setEditing({
      id: departement.id,
      nomDepartement: departement.nomDepartement ?? '',
      responsable: departement.responsable ?? '',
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
      toast.error(
        'Suppression impossible : le département contient peut-être des employés, ou une erreur est survenue'
      );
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
        responsable:
          typeof data.responsable === 'string'
            ? data.responsable.trim() || undefined
            : undefined,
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
        toast.error('Erreur lors de l’enregistrement');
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
        name: 'responsable',
        label: 'Responsable',
        type: 'text',
        required: false,
        placeholder: 'Nom du responsable',
      },
    ],
    []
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
        key: 'responsable',
        title: 'Responsable',
        width: '250px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'employeDTOS',
        title: 'Employés',
        width: '120px',
        render: (_: unknown, item: DepartementDTO) =>
          item.employeDTOS?.length ?? 0,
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
              (editing || { nomDepartement: '', responsable: '' }) as Record<string, unknown>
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