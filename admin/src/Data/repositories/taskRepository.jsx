import TaskModel from '../models/taskModel.jsx';

/**
 * Abstract contract for task data access.
 *
 * The ViewModel depends on this interface so the data source can be swapped
 * (e.g. mocked for tests) without touching the presentation layer.
 */
class TaskRepository {
  /**
   * Fetches all tasks belonging to the currently logged-in user.
   *
   * Returns a list of [TaskModel] objects. Throws an [AppException] on
   * failure.
   * @returns {Promise<TaskModel[]>}
   */
  async getTasks() {
    throw new Error('getTasks() is not implemented.');
  }

  /**
   * Creates a new task with the given [title] and optional [description].
   *
   * Returns the newly created [TaskModel] as persisted by the server.
   * @param {Object} params
   * @param {string} params.title - Task title.
   * @param {string} params.description - Task description.
   * @returns {Promise<TaskModel>}
   */
  async createTask({ title, description }) {
    throw new Error('createTask() is not implemented.');
  }

  /**
   * Partially updates an existing task identified by [id].
   *
   * Only non-null parameters are sent to the server, allowing partial updates
   * such as toggling only `isCompleted`. Returns the updated [TaskModel].
   * @param {Object} params
   * @param {number} params.id - Task identifier.
   * @param {string?} params.title - New title (optional).
   * @param {string?} params.description - New description (optional).
   * @param {boolean?} params.isCompleted - New completion status (optional).
   * @returns {Promise<TaskModel>}
   */
  async updateTask({ id, title, description, isCompleted }) {
    throw new Error('updateTask() is not implemented.');
  }

  /**
   * Deletes the task with the given [id].
   *
   * Throws an [AppException] if the task does not exist or the request fails.
   * @param {number} id - Task identifier.
   * @returns {Promise<void>}
   */
  async deleteTask(id) {
    throw new Error('deleteTask() is not implemented.');
  }
}

export default TaskRepository;

