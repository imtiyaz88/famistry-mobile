import * as SecureStore from 'expo-secure-store';
import ENV_VARS from '@/config/env';

interface RequestConfig {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
}

interface HttpResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

interface HttpError extends Error {
  status?: number;
  response?: HttpResponse;
}

class HttpClientManager {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = ENV_VARS.BASE_API_URL;
    this.timeout = 10000;
  }

  private async request<T = any>(
    method: string,
    url: string,
    config?: RequestConfig
  ): Promise<HttpResponse<T>> {
    const fullUrl = `${this.baseURL}${url}`;
    
    try {
      const token = await SecureStore.getItemAsync('jwtToken');
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...config?.headers,
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const requestInit: RequestInit = {
        method,
        headers,
      };

      if (config?.body) {
        requestInit.body = JSON.stringify(config.body);
      }

      const response = await this.fetchWithTimeout(fullUrl, requestInit, this.timeout);

      if (response.status === 401) {
        try {
          await SecureStore.deleteItemAsync('jwtToken');
          console.log('Unauthorized - token cleared');
        } catch (storageError) {
          console.error('Error clearing token:', storageError);
        }
      }

      const data = await response.json() as T;

      if (!response.ok) {
        const error: HttpError = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        error.response = { data, status: response.status, statusText: response.statusText };
        throw error;
      }

      return {
        data,
        status: response.status,
        statusText: response.statusText,
      };
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new Error(`Request failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async fetchWithTimeout(url: string, init?: RequestInit, timeout?: number): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = timeout ? setTimeout(() => controller.abort(), timeout) : null;

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  get<T = any>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request('GET', url, config);
  }

  post<T = any>(url: string, body?: any, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request('POST', url, { ...config, body });
  }

  put<T = any>(url: string, body?: any, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request('PUT', url, { ...config, body });
  }

  delete<T = any>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request('DELETE', url, config);
  }
}

export const axiosInstance = new HttpClientManager();
