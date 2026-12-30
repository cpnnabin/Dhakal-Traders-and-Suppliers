import { UserModel } from '../../Data/models/userModel.jsx';
import AuthRepository from '../../Data/repositories/authRepository.jsx';
import BaseViewModel from './baseViewModel.jsx';

/**
 * ViewModel for authentication screens (login / register).
 *
 * Exposes authentication state to the UI and delegates business logic to the
 * [AuthRepository]. Notifies listeners whenever loading or error state
 * changes so the UI can rebuild.
 */
class AuthViewModel extends BaseViewModel {
  /**
   * Creates an [AuthViewModel] backed by [authRepository].
   * @param {AuthRepository} authRepository - Repository used to perform registration, login, and session management.
   */
  constructor(authRepository) {
    super();
    this.__authRepository = authRepository;
  }

  /**
   * Repository used to perform registration, login, and session management.
   */
  get _authRepository() {
    return this.__authRepository;
  }

  set _authRepository(value) {
    this.__authRepository = value;
  }

  /**
   * The currently logged-in user, if cached locally.
   * @returns {UserModel?}
   */
  get user() {
    return this._authRepository.currentUser;
  }

  /**
   * Alias for [user] so components referencing `currentUser` stay in sync.
   * @returns {UserModel?}
   */
  get currentUser() {
    return this._authRepository.currentUser;
  }

  /**
   * Whether a valid session token is currently stored.
   * @returns {boolean}
   */
  get isLoggedIn() {
    return this._authRepository.isLoggedIn;
  }

  /**
   * The stored JWT token, if any.
   * @returns {string?}
   */
  get token() {
    return this._authRepository.token;
  }

  /**
   * Registers a new user with the given [name], [email], and [password].
   *
   * Sets [isLoading] to true during the request and captures any error via
   * [setError]. Returns `true` on success, `false` on failure.
   * @param {Object} params
   * @param {string} params.name - User's full name.
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<boolean>}
   */
  async register({ name, email, password }) {
    this.setBusy(true);
    try {
      await this._authRepository.register({ name, email, password });
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Logs in a user with the given [email] and [password].
   *
   * Sets [isLoading] to true during the request and captures any error via
   * [setError]. Returns `true` on success, `false` on failure.
   * @param {Object} params
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<boolean>}
   */
  async login({ email, password }) {
    this.setBusy(true);
    try {
      await this._authRepository.login({ email, password });
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Refreshes the user profile from the server.
   *
   * Sets [isLoading] to true during the request and captures any error via
   * [setError]. Returns `true` on success, `false` on failure.
   * @returns {Promise<boolean>}
   */
  async refreshProfile() {
    this.setBusy(true);
    try {
      await this._authRepository.getMe();
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Logs out: clears the stored session and notifies listeners.
   * @returns {Promise<void>}
   */
  async logout() {
    await this._authRepository.logout();
    this.clearError();
    this.notify();
  }

  /**
   * Updates the logged-in user's [name] and/or [email].
   *
   * Sets [isLoading] to true during the request and captures any error via
   * [setError]. Returns `true` on success, `false` on failure.
   * @param {Object} params
   * @param {string?} params.name - New name (optional).
   * @param {string?} params.email - New email (optional).
   * @returns {Promise<boolean>}
   */
  async updateProfile({ name, email }) {
    this.setBusy(true);
    try {
      await this._authRepository.updateProfile({ name, email });
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }
}

export default AuthViewModel;

