import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import Form from '../../../components/Form.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import employeService from '../services/employeService';
import departementService from '../services/departementService';
import posteService from '../services/posteService';
import {
  STATUT_EMPLOYE_LABELS,
  STATUT_EMPLOYE_OPTIONS,
  type DepartementDTO,
  type EmployeDTO,
  type EmployeRequest,
  type PosteDTO,
  type StatutEmployeType,
} from '../types/rh';
import type { FormField } from '../../../components/Form';

import { getApiErrorMessage } from '../../../utils/apiError';
interface EmployeFormData {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateEmbauche: string;
  salaireBase: string;
  departementId: number;
  posteId: number;
  statut: StatutEmployeType;
}

const usdCurrency = (value: unknown): string =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
  }).format(Number(value) || 0);

const formatDate = (value: unknown): string => {
  const raw = typeof value === 'string' ? value : '';
  const d = raw.slice(0, 10);
  if (d) {
    const dt = new Date(`${d}T00:00:00`);
    return isNaN(dt.getTime()) ? '-' : dt.toLocaleDateString('fr-FR');
  }
  return '-';
};

const Employes: React.FC = () => {
  const toast = useToast();

  const [employes, setEmployes] = useState<EmployeDTO[]>([]);
  const [departements, setDepartements] = useState<DepartementDTO[]>([]);
  const [postes, setPostes] = useState<PosteDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRefs, setLoadingRefs] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EmployeFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState<{
    open: boolean;
    item: EmployeDTO | null;
  }>({ open: false, item: null });

  const loadEmployes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await employeService.findAll();
      setEmployes(data || []);
    } catch (error) {
      console.error('Erreur chargement employés:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les employés'));
      setEmployes([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadRefs = useCallback(async (): Promise<void> => {
    setLoadingRefs(true);
    try {
      const [deps, posts] = await Promise.all([
        departementService.findAll(),
        posteService.findAll(),
      ]);
      setDepartements(deps || []);
      setPostes(posts || []);
    } catch (error) {
      console.error('Erreur chargement référentiels:', error);
    } finally {
      setLoadingRefs(false);
    }
  }, []);

  useEffect(() => {
    loadEmployes();
    loadRefs();
  }, [loadEmployes, loadRefs]);

  const handleCreate = useCallback((): void => {
    setEditing(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((employe: EmployeDTO): void => {
    setEditing({
      id: employe.id,
      nom: employe.nom ?? '',
      prenom: employe.prenom ?? '',
      email: employe.email ?? '',
      telephone: employe.telephone ?? '',
      dateEmbauche: employe.dateEmbauche ?? '',
      salaireBase:
        employe.salaireBase !== undefined && employe.salaireBase !== null
          ? String(employe.salaireBase)
          : '',
      departementId: employe.departementId ?? employe.departement?.id ?? 0,
      posteId: employe.posteId ?? employe.poste?.id ?? 0,
      statut: employe.statut ?? 'ACTIF',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((employe: EmployeDTO): void => {
    setConfirm({ open: true, item: employe });
  }, []);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (!confirm.item?.id) {
      return;
    }
    try {
      await employeService.delete(confirm.item.id);
      toast.success('Employé supprimé');
      await loadEmployes();
    } catch (error) {
      console.error('Erreur suppression employé:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    } finally {
      setConfirm({ open: false, item: null });
    }
  }, [confirm.item, loadEmployes, toast]);

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>): Promise<void> => {
      const nom = typeof data.nom === 'string' ? data.nom.trim() : '';
      const prenom = typeof data.prenom === 'string' ? data.prenom.trim() : '';
      if (!nom) {
        toast.error('Le nom de l’employé est obligatoire');
        return;
      }

      const departementId = Number(data.departementId ?? 0);
      const posteId = Number(data.posteId ?? 0);
      const salaireBase =
        data.salaireBase !== undefined && data.salaireBase !== null
          ? Number(data.salaireBase)
          : 0;

      const request: EmployeRequest = {
        nom,
        prenom: prenom || undefined,
        email:
          typeof data.email === 'string' ? data.email.trim() || undefined : undefined,
        telephone:
          typeof data.telephone === 'string'
            ? data.telephone.trim() || undefined
            : undefined,
        dateEmbauche:
          typeof data.dateEmbauche === 'string' && data.dateEmbauche
            ? data.dateEmbauche
            : undefined,
        salaireBase: salaireBase > 0 ? salaireBase : undefined,
        departementId: departementId || undefined,
        posteId: posteId || undefined,
      };

      try {
        setSubmitting(true);
        if (editing?.id) {
          await employeService.update(editing.id, {
            ...request,
            statut: (data.statut as StatutEmployeType) || editing.statut || 'ACTIF',
          });
          toast.success('Employé mis à jour');
        } else {
          await employeService.create(request);
          toast.success('Employé créé (matricule généré)');
        }
        setShowForm(false);
        setEditing(null);
        await loadEmployes();
      } catch (error) {
        console.error('Erreur enregistrement employé:', error);
        toast.error(getApiErrorMessage(error, 'Erreur lors de l’enregistrement de l’employé'));
      } finally {
        setSubmitting(false);
      }
    },
    [editing, loadEmployes, toast]
  );

  const handleFormCancel = useCallback((): void => {
    setShowForm(false);
    setEditing(null);
  }, []);

  const formFields: FormField[] = useMemo(
    () => [
      {
        name: 'nom',
        label: 'Nom',
        type: 'text',
        required: true,
        placeholder: 'Nom',
      },
      {
        name: 'prenom',
        label: 'Prénom',
        type: 'text',
        required: false,
        placeholder: 'Prénom',
      },
      {
        name: 'email',
        label: 'E-mail',
        type: 'email',
        required: false,
        placeholder: 'employe@societe.com',
      },
      {
        name: 'telephone',
        label: 'Téléphone',
        type: 'text',
        required: false,
        placeholder: 'Ex : +225 07 00 00 00 00',
      },
      {
        name: 'dateEmbauche',
        label: "Date d'embauche",
        type: 'date',
        required: false,
      },
      {
        name: 'salaireBase',
        label: 'Salaire de base',
        type: 'number',
        required: false,
        placeholder: '0',
      },
      {
        name: 'departementId',
        label: 'Département',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingRefs}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingRefs
                ? 'Chargement...'
                : '-- Aucun département --'}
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
        name: 'posteId',
        label: 'Poste',
        type: 'custom',
        required: false,
        render: (props: { value: unknown; onChange: (value: unknown) => void }) => (
          <select
            value={typeof props.value === 'number' ? props.value : 0}
            disabled={loadingRefs}
            onChange={(e) =>
              props.onChange(e.target.value ? Number(e.target.value) : 0)
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1"
          >
            <option value={0}>
              {loadingRefs ? 'Chargement...' : '-- Aucun poste --'}
            </option>
            {postes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.designationPoste}
              </option>
            ))}
          </select>
        ),
      },
      {
        name: 'statut',
        label: 'Statut',
        type: 'select',
        required: false,
        options: STATUT_EMPLOYE_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        })),
      },
    ],
    [departements, loadingRefs, postes]
  );

  const columns: Column<EmployeDTO>[] = useMemo(
    () => [
      {
        key: 'matricule',
        title: 'Matricule',
        width: '150px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'nom',
        title: 'Nom complet',
        width: '200px',
        render: (_: unknown, item: EmployeDTO) =>
          `${item.prenom ?? ''} ${item.nom ?? ''}`.trim() || '-',
      },
      {
        key: 'email',
        title: 'E-mail',
        width: '210px',
        render: (value: unknown) => String(value ?? '-'),
      },
      {
        key: 'departement',
        title: 'Département',
        width: '170px',
        render: (_: unknown, item: EmployeDTO) =>
          item.nomDepartement ?? item.departement?.nomDepartement ?? '-',
      },
      {
        key: 'poste',
        title: 'Poste',
        width: '170px',
        render: (_: unknown, item: EmployeDTO) =>
          item.designationPoste ?? item.poste?.designationPoste ?? '-',
      },
      {
        key: 'salaireBase',
        title: 'Salaire de base',
        width: '140px',
        render: (value: unknown) => usdCurrency(value),
      },
      {
        key: 'statut',
        title: 'Statut',
        width: '140px',
        render: (value: unknown) => {
          const statut = value as StatutEmployeType;
          return STATUT_EMPLOYE_LABELS[statut] ?? String(value ?? '-');
        },
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Employés</h2>
          <button
            type="button"
            onClick={handleCreate}
            className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 ml-auto inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel employé</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="col-span-12">
          <Form
            title={editing ? 'Modifier l’employé' : 'Ajouter un employé'}
            fields={formFields}
            initialData={
              (editing || {
                nom: '',
                prenom: '',
                email: '',
                telephone: '',
                dateEmbauche: '',
                salaireBase: '',
                departementId: 0,
                posteId: 0,
                statut: 'ACTIF',
              }) as Record<string, unknown>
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
        title="Supprimer l’employé"
        message={`Êtes-vous sûr de vouloir supprimer "${confirm.item?.prenom} ${confirm.item?.nom}" ? Cette action est irréversible.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, item: null })}
      />

      <div className="col-span-12">
        <Table
          data={employes}
          columns={columns}
          loading={loading}
          title="Liste des employés"
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchable={true}
          searchPlaceholder="Rechercher un employé..."
          emptyMessage="Aucun employé trouvé"
          pagination={true}
          pageSize={15}
        />
      </div>
    </div>
  );
};

export default Employes;