/**
 * A single task belonging to a user.
 *
 * Tasks are created, listed, updated, and deleted through the
 * `/api/tasks` endpoints on the Express backend.
 */
class TaskModel {
  /**
   * Unique identifier of the task.
   */
  id;

  /**
   * Identifier of the user who owns this task.
   */
  userId;

  /**
   * Short title of the task.
   */
  title;

  /**
   * Optional longer description of the task.
   */
  description;

  /**
   * Whether the task has been marked as completed.
   */
  isCompleted;

  /**
   * ISO-8601 timestamp indicating when the task was created.
   */
  createdAt;

  /**
   * Creates a [TaskModel] with all required fields.
   * @param {Object} params
   * @param {number} params.id - Unique identifier of the task.
   * @param {string} params.userId - Identifier of the user who owns this task.
   * @param {string} params.title - Short title of the task.
   * @param {string} params.description - Optional longer description.
   * @param {boolean} params.isCompleted - Whether the task is completed.
   * @param {string} params.createdAt - ISO-8601 creation timestamp.
   */
  constructor({ id, userId, title, description, isCompleted, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.title = title;
    this.description = description;
    this.isCompleted = isCompleted;
    this.createdAt = createdAt;
  }

  /**
   * Creates a [TaskModel] from a JSON map as returned by the API.
   *
   * Expects keys: `id`, `userId`, `title`, `description`, `isCompleted`,
   * `createdAt`.
   * @param {Object} json - The JSON map from the API.
   * @returns {TaskModel}
   */
  static fromJson(json) {
    return new TaskModel({
      id: typeof json.id === 'number' ? json.id : parseInt(json.id, 10),
      userId: json.userId,
      title: json.title,
      description: json.description ?? '',
      isCompleted: json.isCompleted ?? false,
      createdAt: json.createdAt,
    });
  }

  /**
   * Converts this [TaskModel] into a JSON map.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      title: this.title,
      description: this.description,
      isCompleted: this.isCompleted,
      createdAt: this.createdAt,
    };
  }

  /**
   * Returns a copy of this [TaskModel] with the given fields replaced.
   *
   * Any parameter left as `null` retains the existing value.
   * @param {Object} params
   * @param {number?} params.id
   * @param {string?} params.userId
   * @param {string?} params.title
   * @param {string?} params.description
   * @param {boolean?} params.isCompleted
   * @param {string?} params.createdAt
   * @returns {TaskModel}
   */
  copyWith({ id, userId, title, description, isCompleted, createdAt }) {
    return new TaskModel({
      id: id ?? this.id,
      userId: userId ?? this.userId,
      title: title ?? this.title,
      description: description ?? this.description,
      isCompleted: isCompleted ?? this.isCompleted,
      createdAt: createdAt ?? this.createdAt,
    });
  }
}

export default TaskModel;
