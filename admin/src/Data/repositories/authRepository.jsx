import { UserModel, AuthResponse } from '../models/userModel.jsx';

/**
 * Abstract contract for authentication data access.
 *
 * The ViewModel depends on this interface rather than a concrete
 * implementation, which makes it easy to swap the backing store (e.g. for
 * unit tests with a mock repository) without changing the UI layer.
 */
class AuthRepository {
  /**
   * Registers a new user with the given [name], [email], and [password].
   *
   * Returns an [AuthResponse] containing the JWT token and user profile.
   * Throws an [AppException] if registration fails (e.g. duplicate email).
   * @param {Object} params
   * @param {string} params.name - User's full name.
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<AuthResponse>}
   */
  async register({ name, email, password }) {
    throw new Error('register() is not implemented.');
  }

  /**
   * Logs in a user with the given [email] and [password].
   *
   * Returns an [AuthResponse] containing the JWT token and user profile.
   * Throws an [AppException] if credentials are invalid.
   * @param {Object} params
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<AuthResponse>}
   */
  async login({ email, password }) {
    throw new Error('login() is not implemented.');
  }

  /**
   * Fetches the logged-in user's profile from the server.
   *
   * Requires a valid session. Throws an [AppException] if the request fails.
   * @returns {Promise<UserModel>}
   */
  async getMe() {
    throw new Error('getMe() is not implemented.');
  }

  /**
   * Returns the currently cached [UserModel], if one exists locally.
   *
   * Does not make a network request; reads from memory or localStorage.
   * @returns {UserModel?}
   */
  get currentUser() {
    throw new Error('currentUser is not implemented.');
  }

  /**
   * Returns the stored JWT token, if any.
   * @returns {string?}
   */
  get token() {
    throw new Error('token is not implemented.');
  }

  /**
   * Clears all stored session data (token and user profile).
   *
   * Called when the user logs out.
   * @returns {Promise<void>}
   */
  async logout() {
    throw new Error('logout() is not implemented.');
  }

  /**
   * Returns `true` if a valid session token is currently stored.
   * @returns {boolean}
   */
  get isLoggedIn() {
    throw new Error('isLoggedIn is not implemented.');
  }

  /**
   * Updates the logged-in user's [name] and/or [email].
   *
   * Only non-null parameters are sent to the server (partial update).
   * Returns the updated [UserModel] on success.
   * Throws an [AppException] if the update fails.
   * @param {Object} params
   * @param {string?} params.name - New name (optional).
   * @param {string?} params.email - New email (optional).
   * @returns {Promise<UserModel>}
   */
  async updateProfile({ name, email }) {
    throw new Error('updateProfile() is not implemented.');
  }
}

export default AuthRepository;

