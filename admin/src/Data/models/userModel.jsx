/**
 * User model returned by the authentication endpoints.
 *
 * Represents a registered user account with an identifier, display name, and
 * email address.
 */
class UserModel {
  /**
   * Unique identifier of the user.
   */
  id;

  /**
   * Display name of the user.
   */
  name;

  /**
   * Email address of the user.
   */
  email;

  /**
   * Role of the user (`admin` or `staff`).
   */
  role;

  /**
   * Creates a [UserModel] with the given [id], [name], [email], and [role].
   * @param {Object} params
   * @param {string} params.id - Unique identifier of the user.
   * @param {string} params.name - Display name of the user.
   * @param {string} params.email - Email address of the user.
   * @param {string} [params.role] - Role of the user (`admin` | `staff`).
   */
  constructor({ id, name, email, role }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role || '';
  }

  /**
   * Creates a [UserModel] from a JSON map as returned by the API.
   *
   * Expects keys: `id`, `name`, `email`, `role`.
   * @param {Object} json - The JSON map from the API.
   * @returns {UserModel}
   */
  static fromJson(json) {
    return new UserModel({
      id: json.id,
      name: json.name,
      email: json.email,
      role: json.role || '',
    });
  }

  /**
   * Converts this [UserModel] into a JSON map suitable for storage or sending.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role || '',
    };
  }
}

/**
 * Authentication response returned by register and login endpoints.
 *
 * Bundles the JWT [token] with the authenticated [user].
 */
class AuthResponse {
  /**
   * JWT access token used to authenticate subsequent API requests.
   */
  token;

  /**
   * The authenticated user profile.
   */
  user;

  /**
   * Creates an [AuthResponse] with the given [token] and [user].
   * @param {Object} params
   * @param {string} params.token - JWT access token.
   * @param {UserModel} params.user - The authenticated user profile.
   */
  constructor({ token, user }) {
    this.token = token;
    this.user = user;
  }

  /**
   * Creates an [AuthResponse] from a JSON map as returned by the API.
   *
   * Expects keys: `token` (String) and `user` (Map).
   * @param {Object} json - The JSON map from the API.
   * @returns {AuthResponse}
   */
  static fromJson(json) {
    return new AuthResponse({
      token: json.token,
      user: UserModel.fromJson(json.user),
    });
  }
}

export { UserModel, AuthResponse };
