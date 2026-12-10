import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MailPlus, RefreshCw, X, Trash2, MailCheck } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext.tsx';
import Table, { Column } from '../../../components/Table.tsx';
import ConfirmDialog from '../../../components/ConfirmDialog.tsx';
import NoCasaWarning from '../../../components/NoCasaWarning.tsx';
import { useCasa } from '../../../contexts/CasaContext.tsx';
import invitationService from '../services/invitationService';
import userService from '../services/userService';
import { tenantService } from '../../tenants/services/tenantService';
import type { InvitationDTO } from '../types/invitation';
import type { RoleDTO } from '../types/user';
import type { CasaDTO } from '../../tenants/types/casa';

import { getApiErrorMessage } from '../../../utils/apiError';
const Invitations: React.FC = () => {
  const toast = useToast();
  const { casaId } = useCasa();

  const [invitations, setInvitations] = useState<InvitationDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [casas, setCasas] = useState<CasaDTO[]>([]);

  const [showCreate, setShowCreate] = useState(false);
  const [formEmail, setFormEmail] = useState('');
  const [formRoleId, setFormRoleId] = useState<number>(0);
  const [formCasaId, setFormCasaId] = useState<number>(0);
  const [creating, setCreating] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<InvitationDTO | null>(null);

  const loadInvitations = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await invitationService.getAll();
      const filtered = casaId
        ? (data || []).filter((inv) => inv.casa?.id === casaId)
        : data || [];
      setInvitations(filtered);
    } catch (error) {
      console.error('Erreur chargement invitations:', error);
      toast.error(getApiErrorMessage(error, 'Impossible de charger les invitations'));
      setInvitations([]);
    } finally {
      setLoading(false);
    }
  }, [casaId, toast]);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const loadOptions = useCallback(async (): Promise<void> => {
    try {
      const [rolesData, casasData] = await Promise.all([
        userService.findCasaRoles().catch(() => []),
        tenantService.getAll(0, 100).catch(() => ({ content: [] as CasaDTO[] })),
      ]);
      setRoles(rolesData || []);
      setCasas(casasData?.content || []);
    } catch (error) {
      console.error('Erreur chargement options:', error);
    }
  }, []);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const openCreate = useCallback((): void => {
    setFormEmail('');
    setFormRoleId(0);
    setFormCasaId(0);
    setShowCreate(true);
  }, []);

  const handleCreate = useCallback(async (): Promise<void> => {
    if (!formEmail.trim()) {
      toast.error("Renseignez l'adresse email");
      return;
    }
    if (formRoleId <= 0) {
      toast.error('Sélectionnez un rôle');
      return;
    }
    const targetCasaId = casaId ?? formCasaId;
    if (!targetCasaId) {
      toast.error('Sélectionnez une entreprise (casa)');
      return;
    }
    setCreating(true);
    try {
      await invitationService.create({
        email: formEmail.trim(),
        role: { id: formRoleId },
        casa: { id: Number(targetCasaId) },
      });
      toast.success('Invitation créée');
      setShowCreate(false);
      await loadInvitations();
    } catch (error) {
      console.error('Erreur création invitation:', error);
      toast.error(getApiErrorMessage(error, "Erreur lors de la création de l'invitation"));
    } finally {
      setCreating(false);
    }
  }, [casaId, formCasaId, formEmail, formRoleId, loadInvitations, toast]);

  const handleDelete = useCallback(async (): Promise<void> => {
    if (!confirmDelete) return;
    try {
      await invitationService.remove(confirmDelete.id);
      toast.success('Invitation supprimée');
      setConfirmDelete(null);
      await loadInvitations();
    } catch (error) {
      console.error('Erreur suppression invitation:', error);
      toast.error(getApiErrorMessage(error, 'Erreur lors de la suppression'));
    }
  }, [confirmDelete, loadInvitations, toast]);

  const columns: Column<InvitationDTO>[] = useMemo(
    () => [
      { key: 'id', title: 'ID', width: '70px' },
      {
        key: 'casa',
        title: 'Entreprise',
        width: '190px',
        render: (value: unknown) => {
          const casa = value as CasaDTO | null | undefined;
          return casa?.intituleCasa ?? casa?.codeCasa ?? '-';
        },
      },
      { key: 'email', title: 'Email', width: '260px' },
      {
        key: 'role',
        title: 'Rôle',
        width: '160px',
        render: (value: unknown) => {
          const role = value as RoleDTO | null | undefined;
          return role?.libelleRole ?? '-';
        },
      },
      {
        key: 'accepte',
        title: 'Acceptée',
        width: '110px',
        render: (value: unknown) =>
          value ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium bg-green-100 text-green-700">
              <MailCheck className="w-3 h-3" /> Oui
            </span>
          ) : (
            <span className="px-2 py-1 text-xs rounded-full font-medium bg-yellow-100 text-yellow-700">
              En attente
            </span>
          ),
      },
      {
        key: 'token',
        title: 'Token',
        width: '170px',
        render: (value: unknown) => {
          const token = String(value ?? '');
          if (!token) return '-';
          return token.length > 18 ? `${token.slice(0, 18)}...` : token;
        },
      },
      {
        key: 'expiration',
        title: 'Expiration',
        width: '170px',
        type: 'datetime',
      },
    ],
    []
  );

  return (
    <div className="grid grid-cols-12 gap-6">
      {!casaId && <NoCasaWarning />}

      <div className="col-span-12">
        <div className="intro-y flex items-center h-10">
          <h2 className="text-lg font-medium truncate mr-5">Invitations</h2>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openCreate}
              className="button text-white bg-theme-1 shadow-md hover:bg-theme-2 inline-flex items-center gap-2"
            >
              <MailPlus className="w-4 h-4" />
              <span>Inviter</span>
            </button>
            <button
              type="button"
              onClick={loadInvitations}
              className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
              title="Actualiser"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="col-span-12">
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8">{loading ? '...' : invitations.length}</div>
            <div className="text-base text-slate-500 mt-1">Total invitations</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-green-600">
              {loading ? '...' : invitations.filter((i) => i.accepte).length}
            </div>
            <div className="text-base text-slate-500 mt-1">Acceptées</div>
          </div>
          <div className="box p-5">
            <div className="text-3xl font-bold leading-8 text-yellow-600">
              {loading ? '...' : invitations.filter((i) => !i.accepte).length}
            </div>
            <div className="text-base text-slate-500 mt-1">En attente</div>
          </div>
        </div>
      </div>

      <div className="col-span-12">
        <Table
          data={invitations}
          columns={columns}
          loading={loading}
          title="Liste des invitations"
          searchable={true}
          searchPlaceholder="Rechercher une invitation..."
          emptyMessage="Aucune invitation trouvée"
          pagination={true}
          pageSize={15}
          showActions={true}
          customActions={(inv) => (
            <div className="flex gap-1 flex-none items-center">
              <button
                type="button"
                onClick={() => setConfirmDelete(inv)}
                className="p-1 hover:bg-red-50 rounded"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          )}
        />
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 my-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-800">Nouvelle invitation</h3>
                <p className="text-sm text-slate-400 mt-0.5">
                  Invitez une personne à rejoindre l'application
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="input w-full"
                  placeholder="exemple@domaine.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rôle</label>
                <select
                  value={formRoleId}
                  onChange={(e) => setFormRoleId(Number(e.target.value))}
                  className="input w-full"
                >
                  <option value={0}>Sélectionnez un rôle...</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.libelleRole}
                    </option>
                  ))}
                </select>
              </div>
              {!casaId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Entreprise (casa)
                  </label>
                  <select
                    value={formCasaId}
                    onChange={(e) => setFormCasaId(Number(e.target.value))}
                    className="input w-full"
                  >
                    <option value={0}>Sélectionnez une entreprise...</option>
                    {casas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.intituleCasa ?? c.codeCasa ?? c.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="button bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={creating}
                  onClick={handleCreate}
                  className="button text-white bg-theme-1 hover:bg-theme-2"
                >
                  {creating ? 'Envoi...' : 'Envoyer l\'invitation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          isOpen
          title="Supprimer l'invitation"
          type="warning"
          confirmText="Supprimer"
          message={`Confirmer la suppression de l'invitation pour ${confirmDelete.email ?? `#${confirmDelete.id}`} ?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default Invitations;