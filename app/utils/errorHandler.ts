export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  isNetworkError: boolean;
}

interface HttpErrorResponse {
  status?: number;
  response?: {
    data: any;
    status: number;
    statusText: string;
  };
}

export class ErrorHandler {
  static handle(error: unknown): AppError {
    // Check for HTTP error with response
    if (error instanceof Error && (error as any).response) {
      const httpError = error as any;
      const statusCode = httpError.status || httpError.response?.status;
      const responseData = httpError.response?.data || {};
      
      const message =
        responseData.error ||
        responseData.message ||
        error.message ||
        'An error occurred';

      return {
        message,
        code: error.name,
        statusCode,
        isNetworkError: !httpError.response,
      };
    }

    if (error instanceof Error) {
      return {
        message: error.message,
        code: 'UNKNOWN_ERROR',
        isNetworkError: error.message.includes('fetch') || error.message.includes('Network'),
      };
    }

    return {
      message: 'An unknown error occurred',
      code: 'UNKNOWN_ERROR',
      isNetworkError: false,
    };
  }

  static getReadableMessage(error: AppError): string {
    if (error.isNetworkError) {
      return 'Network error. Please check your internet connection.';
    }

    switch (error.statusCode) {
      case 401:
        return 'Unauthorized. Please login again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 500:
        return 'Server error. Please try again later.';
      case 503:
        return 'Service is temporarily unavailable.';
      default:
        return error.message || 'An error occurred. Please try again.';
    }
  }
}
