export interface ApiResponse {
  statusCode: number;
  headers: {
    'Content-Type': string;
    'Access-Control-Allow-Origin': string;
    'Access-Control-Allow-Credentials': boolean;
  };
  body: string;
}

export class ResponseUtil {
  /**
   * Success response
   */
  static success(data: any, statusCode: number = 200): ApiResponse {
    return {
      statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true
      },
      body: JSON.stringify({
        success: true,
        data
      })
    };
  }

  /**
   * Error response
   */
  static error(message: string, statusCode: number = 400, details?: any): ApiResponse {
    return {
      statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true
      },
      body: JSON.stringify({
        success: false,
        error: {
          message,
          details
        }
      })
    };
  }

  /**
   * Created response
   */
  static created(data: any): ApiResponse {
    return this.success(data, 201);
  }

  /**
   * No content response
   */
  static noContent(): ApiResponse {
    return {
      statusCode: 204,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true
      },
      body: ''
    };
  }

  /**
   * Bad request response
   */
  static badRequest(message: string = 'Bad Request', details?: any): ApiResponse {
    return this.error(message, 400, details);
  }

  /**
   * Unauthorized response
   */
  static unauthorized(message: string = 'Unauthorized'): ApiResponse {
    return this.error(message, 401);
  }

  /**
   * Forbidden response
   */
  static forbidden(message: string = 'Forbidden'): ApiResponse {
    return this.error(message, 403);
  }

  /**
   * Not found response
   */
  static notFound(message: string = 'Resource not found'): ApiResponse {
    return this.error(message, 404);
  }

  /**
   * Conflict response
   */
  static conflict(message: string = 'Resource already exists'): ApiResponse {
    return this.error(message, 409);
  }

  /**
   * Internal server error response
   */
  static internalServerError(message: string = 'Internal Server Error', details?: any): ApiResponse {
    return this.error(message, 500, details);
  }
}
