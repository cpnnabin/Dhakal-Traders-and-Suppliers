import AppConstants from '../../core/constants/appConstants.jsx';
import ApiClient from '../../core/network/apiClient.jsx';
import { UserModel, AuthResponse } from '../models/userModel.jsx';
import AuthRepository from './authRepository.jsx';

/**
 * Concrete implementation of [AuthRepository] backed by the Express API.
 *
 * Persists the JWT token and user profile in localStorage so the session
 * survives app restarts.
 */
class AuthRepositoryImpl extends AuthRepository {
  /**
   * Creates an [AuthRepositoryImpl] with the given [apiClient] and [storage].
   * @param {ApiClient} apiClient - API client used to make authenticated HTTP requests.
   * @param {Storage} storage - Storage used to persist the auth token and user.
   */
  constructor(apiClient, storage) {
    super();
    this.__apiClient = apiClient;
    this.__storage = storage;
    this.__cachedUser = null;
  }

  /**
   * API client used to make authenticated HTTP requests.
   */
  get _apiClient() {
    return this.__apiClient;
  }

  set _apiClient(value) {
    this.__apiClient = value;
  }

  /**
   * Storage instance used to persist the auth token and user.
   */
  get _storage() {
    return this.__storage;
  }

  set _storage(value) {
    this.__storage = value;
  }

  /**
   * In-memory cache of the currently logged-in user, if loaded.
   */
  get _cachedUser() {
    return this.__cachedUser;
  }

  set _cachedUser(value) {
    this.__cachedUser = value;
  }

  /**
   * Registers a new user with the given [name], [email], and [password].
   * @param {Object} params
   * @param {string} params.name - User's full name.
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<AuthResponse>}
   */
  async register({ name, email, password }) {
    const response = await this._apiClient.post(AppConstants.registerEndpoint, {
      name,
      email,
      password,
    });
    const json = await response.json();
    const authResponse = AuthResponse.fromJson(json);

    this._cachedUser = authResponse.user;
    await this._storage.setItem(AppConstants.tokenKey, authResponse.token);
    await this._storage.setItem(
      AppConstants.userKey,
      JSON.stringify(authResponse.user.toJson()),
    );

    return authResponse;
  }

  /**
   * Logs in a user with the given [email] and [password].
   * @param {Object} params
   * @param {string} params.email - User's email address.
   * @param {string} params.password - User's password.
   * @returns {Promise<AuthResponse>}
   */
  async login({ email, password }) {
    const response = await this._apiClient.post(AppConstants.loginEndpoint, {
      email,
      password,
    });
    const json = await response.json();
    const authResponse = AuthResponse.fromJson(json);

    this._cachedUser = authResponse.user;
    await this._storage.setItem(AppConstants.tokenKey, authResponse.token);
    await this._storage.setItem(
      AppConstants.userKey,
      JSON.stringify(authResponse.user.toJson()),
    );

    return authResponse;
  }

  /**
   * Fetches the logged-in user's profile from the server.
   * @returns {Promise<UserModel>}
   */
  async getMe() {
    const response = await this._apiClient.get(AppConstants.meEndpoint);
    const json = await response.json();
    const user = UserModel.fromJson(json.user);

    this._cachedUser = user;
    await this._storage.setItem(
      AppConstants.userKey,
      JSON.stringify(user.toJson()),
    );
    return user;
  }

  /**
   * Returns the currently cached [UserModel], if one exists locally.
   * @returns {UserModel?}
   */
  get currentUser() {
    if (this._cachedUser != null) return this._cachedUser;
    const raw = this._storage.getItem(AppConstants.userKey);
    if (raw == null) return null;
    try {
      this._cachedUser = UserModel.fromJson(JSON.parse(raw));
      return this._cachedUser;
    } catch (_) {
      return null;
    }
  }

  /**
   * Returns the stored JWT token, if any.
   * @returns {string?}
   */
  get token() {
    return this._storage.getItem(AppConstants.tokenKey);
  }

  /**
   * Clears all stored session data (token and user profile).
   * @returns {Promise<void>}
   */
  async logout() {
    this._cachedUser = null;
    await this._storage.removeItem(AppConstants.tokenKey);
    await this._storage.removeItem(AppConstants.userKey);
  }

  /**
   * Returns `true` if a valid session token is currently stored.
   * @returns {boolean}
   */
  get isLoggedIn() {
    const token = this._storage.getItem(AppConstants.tokenKey);
    return token != null && token !== '';
  }

  /**
   * Updates the logged-in user's [name] and/or [email].
   * @param {Object} params
   * @param {string?} params.name - New name (optional).
   * @param {string?} params.email - New email (optional).
   * @returns {Promise<UserModel>}
   */
  async updateProfile({ name, email }) {
    const body = {};
    if (name != null) body.name = name;
    if (email != null) body.email = email;

    const response = await this._apiClient.patch(AppConstants.meEndpoint, body);
    const json = await response.json();
    const updatedUser = UserModel.fromJson(json.user);

    this._cachedUser = updatedUser;
    await this._storage.setItem(
      AppConstants.userKey,
      JSON.stringify(updatedUser.toJson()),
    );

    return updatedUser;
  }
}

export default AuthRepositoryImpl;

