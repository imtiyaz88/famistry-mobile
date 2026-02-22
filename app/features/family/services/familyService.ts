import { personAPI, Person } from '@/api/apiClient';
import { ErrorHandler } from '@/utils/errorHandler';

export const familyService = {
  async getAllPersons(): Promise<{ success: boolean; data?: Person[]; error?: string }> {
    try {
      const persons = await personAPI.getAllPersons();
      return { success: true, data: persons };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async getPersonById(id: string): Promise<{ success: boolean; data?: Person; error?: string }> {
    try {
      const person = await personAPI.getPersonById(id);
      return { success: true, data: person };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async createPerson(
    person: Omit<Person, 'id' | 'createdBy'>
  ): Promise<{ success: boolean; data?: Person; error?: string }> {
    try {
      const newPerson = await personAPI.createPerson(person);
      return { success: true, data: newPerson };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async getPersonGraph(
    id: string,
    depth: number = 1
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const graph = await personAPI.getPersonGraph(id, depth);
      return { success: true, data: graph };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },

  async getRelations(
    id: string,
    relation: string
  ): Promise<{ success: boolean; data?: Person[]; error?: string }> {
    try {
      const relations = await personAPI.getPersonRelations(id, relation);
      return { success: true, data: relations };
    } catch (error) {
      const appError = ErrorHandler.handle(error);
      return { success: false, error: appError.message };
    }
  },
};
