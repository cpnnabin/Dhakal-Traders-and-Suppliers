/**
 * Base exception class for errors originating in the data layer.
 *
 * All data-layer exceptions extend this class so callers can catch a single
 * type and inspect [message] and the optional [statusCode].
 */
class AppException extends Error {
  /**
   * Human-readable description of what went wrong.
   */
  message;

  /**
   * HTTP status code associated with the error, if available.
   */
  statusCode;

  /**
   * Creates an [AppException] with an optional [statusCode].
   * @param {string} message - Human-readable description of the error.
   * @param {number?} statusCode - HTTP status code associated with the error.
   */
  constructor(message, statusCode) {
    super(message);
    this.name = 'AppException';
    this.message = message;
    this.statusCode = statusCode;
  }

  /**
   * @returns {string} A string representation of the exception.
   */
  toString() {
    return `AppException: ${this.message} (statusCode: ${this.statusCode})`;
  }
}

/**
 * Thrown when a network request cannot be completed (DNS failure, timeout,
 * no internet, etc.).
 */
class FetchDataException extends AppException {
  /**
   * Creates a [FetchDataException] with an optional [statusCode].
   * @param {string} message - Human-readable description of the error.
   * @param {number?} statusCode - HTTP status code associated with the error.
   */
  constructor(message, statusCode) {
    super(message, statusCode);
    this.name = 'FetchDataException';
  }
}

/**
 * Thrown when the server responds with a client error (400, 401, 403, 404).
 *
 * Typically indicates invalid input, missing authentication, or a missing
 * resource.
 */
class BadRequestException extends AppException {
  /**
   * Creates a [BadRequestException] with an optional [statusCode].
   * @param {string} message - Human-readable description of the error.
   * @param {number?} statusCode - HTTP status code associated with the error.
   */
  constructor(message, statusCode) {
    super(message, statusCode);
    this.name = 'BadRequestException';
  }
}

/**
 * Thrown when the server responds with a server error (5xx).
 *
 * Indicates the backend is unavailable or encountered an unexpected failure.
 */
class UnauthorisedException extends AppException {
  /**
   * Creates an [UnauthorisedException] with an optional [statusCode].
   * @param {string} message - Human-readable description of the error.
   * @param {number?} statusCode - HTTP status code associated with the error.
   */
  constructor(message, statusCode) {
    super(message, statusCode);
    this.name = 'UnauthorisedException';
  }
}

export {
  AppException,
  FetchDataException,
  BadRequestException,
  UnauthorisedException,
};
