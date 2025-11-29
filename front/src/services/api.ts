/**
 * Service API pour communiquer avec le backend Django
 */

import axios, { AxiosInstance } from 'axios';

// Configuration de l'API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Instance Axios avec configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer le refresh token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
  eleve_id?: number;
  eleve_nom?: string;
}

export interface Classe {
  id: number;
  nom: string;
  niveau: '3e' | '2nde' | '1ere' | 'tle';
  annee_scolaire: string;
  effectif_max: number;
  effectif_actuel: number;
  places_disponibles: number;
  actif: boolean;
  eleves?: Eleve[];
}

export interface Eleve {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  genre: 'M' | 'F';
  date_naissance: string;
  lieu_naissance: string;
  email: string;
  telephone: string;
  adresse: string;
  classe: number;
  nom_pere?: string;
  nom_mere?: string;
  contact_urgence?: string;
  actif: boolean;
  notes_completes: boolean;
  test_riasec_termine: boolean;
  prediction_disponible: boolean;
}

export interface NotesTrimestre {
  id: number;
  eleve: number;
  eleve_nom?: string;
  classe: number;
  classe_nom?: string;
  trimestre: number;
  annee_scolaire: string;
  math: number;
  pc: number;
  svt: number;
  fr: number;
  mg: number;
  ang: number;
  hg: number;
  info: number;
  eps: number;
  moyenne_generale: number;
  rang_classe?: number;
}

export interface StudentDashboard {
  eleve: {
    id: number;
    matricule: string;
    nom: string;
    prenom: string;
    classe: string | null;
  };
  notes_count: number;
  notes_completes: boolean;
  test_riasec_termine: boolean;
  prediction_disponible: boolean;
  peut_voir_resultats: boolean;
  moyenne_generale: number;
}

export interface OrientationResult {
  scores?: Record<string, number>;
  scores_academiques?: Record<string, number>;
  top_filieres: Array<{ nom: string; score: number }>;
  filiere_recommandee: string;
  confiance?: number;
  date_prediction?: string;
  riasec_type?: string;
  riasec_scores?: Record<string, number>;
  metiers_recommandes?: Array<{
    nom: string;
    type_riasec: string;
    filieres: string[];
    description: string;
    salaire_madagascar?: [number, number];
    salaire_international?: [number, number];
  }>;
}

interface DashboardStatsResponse {
  annee_scolaire: string;
  total_classes: number;
  total_eleves: number;
  classes: Array<{
    classe_id: number;
    classe_nom: string;
    effectif: number;
    moyenne_classe: number;
    taux_reussite: number;
  }>;
}

interface NotesDataItem {
  eleve: number;
  classe: number;
  trimestre: number;
  [key: string]: number;
}

interface RegisterEleveResponse {
  message: string;
  eleve_id: number;
  username: string;
  password: string;
  matricule: string;
}

// API Methods

/**
 * Authentification
 */
export const authAPI = {
  login: async (username: string, password: string) => {
    const response = await apiClient.post('/auth/login/', { username, password });
    const { access, refresh, user } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAdmin: () => {
    const user = authAPI.getCurrentUser();
    return user?.is_admin || false;
  },
};

/**
 * Dashboard
 */
export const dashboardAPI = {
  getAdminStats: async (annee?: number): Promise<DashboardStatsResponse> => {
    const response = await apiClient.get('/dashboard/', {
      params: { annee }
    });
    return response.data;
  },

  // Backward-compatible alias
  getStats: async (annee?: number): Promise<DashboardStatsResponse> => {
    return dashboardAPI.getAdminStats(annee);
  },

  getStudentDashboard: async (): Promise<StudentDashboard> => {
    const response = await apiClient.get('/student-dashboard/');
    return response.data;
  },
};

/**
 * Classes
 */
export const classesAPI = {
  getAll: async (annee_scolaire?: string): Promise<Classe[]> => {
    const response = await apiClient.get('/classes/', {
      params: annee_scolaire ? { annee_scolaire } : {}
    });
    return response.data;
  },

  getById: async (id: number): Promise<Classe> => {
    const response = await apiClient.get(`/classes/${id}/`);
    return response.data;
  },

  create: async (data: Partial<Classe>): Promise<Classe> => {
    const response = await apiClient.post('/classes/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Classe>): Promise<Classe> => {
    const response = await apiClient.patch(`/classes/${id}/`, data);
    return response.data;
  },

  delete: async (id: number) => {
    await apiClient.delete(`/classes/${id}/`);
  },

  getStatistiques: async (id: number, trimestre?: number) => {
    const response = await apiClient.get(`/classes/${id}/statistiques/`, {
      params: { trimestre }
    });
    return response.data;
  },
};

/**
 * Élèves
 */
export const elevesAPI = {
  getAll: async (): Promise<Eleve[]> => {
    const response = await apiClient.get('/eleves/');
    return response.data;
  },

  getById: async (id: number): Promise<Eleve> => {
    const response = await apiClient.get(`/eleves/${id}/`);
    return response.data;
  },

  getByClasse: async (classeId: number): Promise<Eleve[]> => {
    const response = await apiClient.get('/eleves/', {
      params: { classe: classeId }
    });
    return response.data;
  },

  register: async (data: Partial<Eleve>): Promise<RegisterEleveResponse> => {
    const response = await apiClient.post('/auth/register-eleve/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Eleve>): Promise<Eleve> => {
    const response = await apiClient.patch(`/eleves/${id}/`, data);
    return response.data;
  },

  changeClasse: async (id: number, classeId: number): Promise<Eleve> => {
    const response = await apiClient.post(`/eleves/${id}/changer_classe/`, { classe: classeId });
    return response.data;
  },

  delete: async (id: number) => {
    await apiClient.delete(`/eleves/${id}/`);
  },
};

/**
 * Notes
 */
export const notesAPI = {
  bulkCreate: async (notes: NotesDataItem[]) => {
    const response = await apiClient.post('/notes-trimestre/saisie_classe/', { notes });
    return response.data;
  },

  getByEleve: async (eleveId?: number): Promise<NotesTrimestre[]> => {
    const response = await apiClient.get(`/notes-trimestre/`, {
      params: eleveId ? { eleve: eleveId } : {}
    });
    return response.data;
  },

  getByClasse: async (classeId: number, trimestre?: number, eleveId?: number) => {
    const response = await apiClient.get(`/notes-trimestre/`, {
      params: {
        classe: classeId,
        trimestre,
        ...(eleveId ? { eleve: eleveId } : {})
      }
    });
    return response.data;
  },
};

/**
 * Questionnaire RIASEC
 */
export const questionnaireAPI = {
  getQuestionnaire: async () => {
    const response = await apiClient.get('/questionnaire/');
    return response.data;
  },

  submitReponses: async (reponses: number[]) => {
    const response = await apiClient.post('/questionnaire/submit/', { reponses });
    return response.data;
  },
};

/**
 * Orientation - Prédiction IA
 */
export const orientationAPI = {
  predictManual: async (eleveId: number): Promise<OrientationResult> => {
    const response = await apiClient.post('/orientation/predict/', { eleve_id: eleveId });
    return response.data;
  },

  getResults: async (eleveId?: number): Promise<OrientationResult> => {
    const url = eleveId ? `/orientation/${eleveId}/` : '/orientation/results/';
    const response = await apiClient.get(url);
    return response.data;
  },

  simulateTargets: async (filiereId?: string, eleveId?: number) => {
    const response = await apiClient.get('/orientation/simulation/', {
      params: {
        ...(filiereId ? { filiere: filiereId } : {}),
        ...(eleveId ? { eleve: eleveId } : {}),
      }
    });
    return response.data;
  },
};

export default apiClient;
