import AppConstants from '../constants/appConstants.jsx';
import {
  AppException,
  FetchDataException,
  BadRequestException,
  UnauthorisedException,
} from './appException.jsx';

/**
 * Thin wrapper over [fetch] that communicates with the Node.js Express
 * backend.
 *
 * Responsibilities:
 * - Builds request headers (JSON content type + optional JWT bearer token)
 * - Executes GET / POST / PATCH / DELETE requests against [AppConstants.baseUrl]
 * - Maps HTTP status codes to typed [AppException] subclasses
 * - Extracts error messages from JSON error bodies
 */
class ApiClient {
  /**
   * Creates an [ApiClient] with the given HTTP fetch implementation and
   * storage store.
   *
   * The [storage] instance is used to read the stored JWT token for
   * authenticated requests (defaults to [localStorage] in the browser).
   * @param {Function} fetchImpl - The fetch function to use.
   * @param {Storage} [storage] - Storage used to retrieve the auth token.
   */
  constructor(fetchImpl, storage) {
    this._fetch = fetchImpl;
    this._storage =
      storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  }

  /**
   * Builds the headers map for a request.
   *
   * Includes `Content-Type: application/json`, `Accept: application/json`, and,
   * when a token is present in storage, an `Authorization: Bearer` header.
   * @returns {Promise<Record<string, string>>} The headers object.
   */
  async _headers() {
    const token = this._storage
      ? this._storage.getItem(AppConstants.tokenKey)
      : null;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Sends a GET request to `[baseUrl]$path`.
   *
   * Returns the [Response] on success (2xx). Throws a typed
   * [AppException] on client or server errors, and [FetchDataException] on
   * network failures.
   * @param {string} path - The API path (relative to baseUrl).
   * @returns {Promise<Response>}
   */
  async get(path) {
    const headers = await this._headers();
    try {
      const response = await this._fetch(
        `${AppConstants.baseUrl}${path}`,
        { method: 'GET', headers },
      );
      return await this._handleResponse(response);
    } catch (e) {
      if (e instanceof AppException) {
        throw e;
      }
      throw new FetchDataException(`Network error: ${e}`);
    }
  }

  /**
   * Sends a POST request to `[baseUrl]$path` with an optional JSON [body].
   *
   * Returns the [Response] on success (2xx). Throws a typed
   * [AppException] on client or server errors, and [FetchDataException] on
   * network failures.
   * @param {string} path - The API path (relative to baseUrl).
   * @param {Object?} body - Optional JSON body.
   * @returns {Promise<Response>}
   */
  async post(path, body) {
    const headers = await this._headers();
    try {
      const response = await this._fetch(
        `${AppConstants.baseUrl}${path}`,
        {
          method: 'POST',
          headers,
          body: body != null ? JSON.stringify(body) : null,
        },
      );
      return await this._handleResponse(response);
    } catch (e) {
      if (e instanceof AppException) {
        throw e;
      }
      throw new FetchDataException(`Network error: ${e}`);
    }
  }

  /**
   * Sends a PATCH request to `[baseUrl]$path` with an optional JSON [body].
   *
   * Returns the [Response] on success (2xx). Throws a typed
   * [AppException] on client or server errors, and [FetchDataException] on
   * network failures.
   * @param {string} path - The API path (relative to baseUrl).
   * @param {Object?} body - Optional JSON body.
   * @returns {Promise<Response>}
   */
  async patch(path, body) {
    const headers = await this._headers();
    try {
      const response = await this._fetch(
        `${AppConstants.baseUrl}${path}`,
        {
          method: 'PATCH',
          headers,
          body: body != null ? JSON.stringify(body) : null,
        },
      );
      return await this._handleResponse(response);
    } catch (e) {
      if (e instanceof AppException) {
        throw e;
      }
      throw new FetchDataException(`Network error: ${e}`);
    }
  }

  /**
   * Sends a DELETE request to `[baseUrl]$path`.
   *
   * Returns the [Response] on success (2xx). Throws a typed
   * [AppException] on client or server errors, and [FetchDataException] on
   * network failures.
   * @param {string} path - The API path (relative to baseUrl).
   * @returns {Promise<Response>}
   */
  async delete(path) {
    const headers = await this._headers();
    try {
      const response = await this._fetch(
        `${AppConstants.baseUrl}${path}`,
        { method: 'DELETE', headers },
      );
      return await this._handleResponse(response);
    } catch (e) {
      if (e instanceof AppException) {
        throw e;
      }
      throw new FetchDataException(`Network error: ${e}`);
    }
  }

  /**
   * Inspects a [Response] and either returns it (for 200/201) or throws
   * the appropriate [AppException] subclass based on the status code.
   *
   * - 200, 201: returns the response
   * - 400, 401, 403, 404: throws [BadRequestException]
   * - 500, 502, 503, 504: throws [UnauthorisedException]
   * - anything else: throws [FetchDataException]
   * @param {Response} response - The fetch Response object.
   * @returns {Promise<Response>}
   * @throws {AppException}
   */
  async _handleResponse(response) {
    switch (response.status) {
      case 200:
      case 201:
        return response;
      case 400:
      case 401:
      case 403:
      case 404:
        throw new BadRequestException(
          await this._extractMessage(response),
          response.status,
        );
      case 500:
      case 502:
      case 503:
      case 504:
        throw new UnauthorisedException(
          await this._extractMessage(response),
          response.status,
        );
      default:
        throw new FetchDataException(
          `Unexpected error (${response.status})`,
          response.status,
        );
    }
  }

  /**
   * Attempts to extract a human-readable `message` field from a JSON response
   * body.
   * @param {Response} response - The fetch Response object.
   * @returns {Promise<string>} The extracted message or the raw body text.
   */
  async _extractMessage(response) {
    try {
      const text = await response.text();
      const json = JSON.parse(text);
      if (json && typeof json === 'object' && typeof json.message === 'string') {
        return json.message;
      }
      return text;
    } catch (_) {
      return '';
    }
  }
}

export default ApiClient;

