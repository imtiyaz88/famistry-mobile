import { axiosInstance } from './axiosInstance';

export interface AuthResponse {
  jwtToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    picture: string;
  };
}

export interface Person {
  id: string;
  name: string;
  gender?: string;
  birthDate?: string;
  deathDate?: string;
  fatherId?: string;
  motherId?: string;
  spouseId?: string;
  isAlive?: boolean;
  imageUrl?: string;
  comment?: string;
  createdBy: string;
}

export interface ErrorResponse {
  error: string;
  message?: string;
}

// Auth API Client
export const authAPI = {
  authenticateWithGoogle: async (idToken: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post<AuthResponse>('/api/auth/google', {
      idToken,
    });
    return response.data;
  },
};

// Person API Client
export const personAPI = {
  getAllPersons: async (): Promise<Person[]> => {
    const response = await axiosInstance.get<Person[]>('/api/person');
    return response.data;
  },

  getPersonById: async (id: string): Promise<Person> => {
    const response = await axiosInstance.get<Person>(`/api/person/${id}`);
    return response.data;
  },

  createPerson: async (person: Omit<Person, 'id' | 'createdBy'>): Promise<Person> => {
    const response = await axiosInstance.post<Person>('/api/person', person);
    return response.data;
  },

  updatePerson: async (id: string, person: Partial<Person>): Promise<Person> => {
    const response = await axiosInstance.put<Person>(`/api/person/${id}`, person);
    return response.data;
  },

  deletePerson: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/api/person/${id}`);
  },

  getPersonGraph: async (id: string, depth: number = 1): Promise<any> => {
    const response = await axiosInstance.get(`/api/person/${id}/graph?depth=${depth}`);
    return response.data;
  },

  getPersonRelations: async (id: string, relation: string): Promise<Person[]> => {
    const response = await axiosInstance.get<Person[]>(
      `/api/person/${id}/relations/${relation}`
    );
    return response.data;
  },
};

export default {
  auth: authAPI,
  person: personAPI,
};
