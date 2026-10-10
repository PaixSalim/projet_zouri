export type StatutEmployeType = 'ACTIF' | 'SUSPENDU' | 'DEMISSIONNAIRE' | 'LICENCIE';

export const STATUT_EMPLOYE_LABELS: Record<StatutEmployeType, string> = {
  ACTIF: 'Actif',
  SUSPENDU: 'Suspendu',
  DEMISSIONNAIRE: 'Démissionnaire',
  LICENCIE: 'Licencié',
};

export const STATUT_EMPLOYE_OPTIONS: { value: StatutEmployeType; label: string }[] =
  (Object.entries(STATUT_EMPLOYE_LABELS) as [StatutEmployeType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export type StatutCongeType = 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE';

export const STATUT_CONGE_LABELS: Record<StatutCongeType, string> = {
  EN_ATTENTE: 'En attente',
  APPROUVE: 'Approuvé',
  REFUSE: 'Refusé',
};

export const STATUT_CONGE_OPTIONS: { value: StatutCongeType; label: string }[] =
  (Object.entries(STATUT_CONGE_LABELS) as [StatutCongeType, string][]).map(
    ([value, label]) => ({ value, label })
  );

export interface CasaRef {
  id: number;
  codeCasa?: string;
}

export interface DepartementRef {
  id: number;
  nomDepartement?: string;
}

export interface PosteRef {
  id: number;
  designationPoste?: string;
}

export interface EmployeRef {
  id: number;
  matricule?: string;
  nom?: string;
  prenom?: string;
}

export interface DepartementDTO {
  id: number;
  nomDepartement?: string;
  responsable?: string;
  employeDTOS?: EmployeRef[];
  casaDTO?: CasaRef | null;
}

export interface DepartementRequest {
  nomDepartement?: string;
  responsable?: string;
  casaDTO?: { id: number };
}

export interface PosteDTO {
  id: number;
  designationPoste?: string;
  salaireMin?: number | null;
  salaireMax?: number | null;
  casaDTO?: CasaRef | null;
}

export interface PosteRequest {
  designationPoste?: string;
  salaireMin?: number;
  salaireMax?: number;
}

export interface EmployeDTO {
  id: number;
  matricule?: string;
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  dateEmbauche?: string;
  salaireBase?: number | null;
  statut?: StatutEmployeType;
  departement?: DepartementRef | null;
  poste?: PosteRef | null;
  casaId?: number | null;
}

export interface EmployeRequest {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  dateEmbauche?: string;
  salaireBase?: number;
  departement?: { id: number };
  poste?: { id: number };
}

export interface EmployeUpdateRequest extends EmployeRequest {
  statut?: StatutEmployeType;
}

export interface CongeDTO {
  id: number;
  dateDebut?: string;
  dateFin?: string;
  motif?: string;
  statut?: StatutCongeType;
  casa?: CasaRef | null;
}

export interface CongeRequest {
  dateDebut?: string;
  dateFin?: string;
  motif?: string;
  casa?: { id: number };
}

export interface PresenceDTO {
  id: number;
  date?: string;
  heureArrivee?: string;
  heureDepart?: string;
  employe?: EmployeRef | null;
  casa?: CasaRef | null;
}

export interface PresenceRequest {
  date?: string;
  heureArrivee?: string;
  heureDepart?: string;
  employe?: { id: number };
}

export interface FichePaieDTO {
  id: number;
  mois?: number;
  annee?: number;
  salaireBase?: number | null;
  primes?: number | null;
  retenues?: number | null;
  salaireNet?: number | null;
  employe?: EmployeRef | null;
  casa?: CasaRef | null;
}

export interface FichePaieCreateRequest {
  employe: { id: number };
  mois: number;
  annee: number;
  salaireBase?: number;
  primes?: number;
  retenues?: number;
}

export interface FichePaieUpdateRequest {
  mois?: number;
  annee?: number;
  salaireBase?: number;
  primes?: number;
  retenues?: number;
  salaireNet?: number;
}