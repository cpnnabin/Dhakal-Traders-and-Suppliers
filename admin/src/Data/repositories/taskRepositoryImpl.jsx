import AppConstants from '../../core/constants/appConstants.jsx';
import ApiClient from '../../core/network/apiClient.jsx';
import TaskModel from '../models/taskModel.jsx';
import TaskRepository from './taskRepository.jsx';

/**
 * Concrete implementation of [TaskRepository] backed by the Express API.
 *
 * All task endpoints require an authenticated session; the [ApiClient]
 * automatically attaches the stored JWT bearer token.
 */
class TaskRepositoryImpl extends TaskRepository {
  /**
   * Creates a [TaskRepositoryImpl] with the given [apiClient].
   * @param {ApiClient} apiClient - API client used to make authenticated HTTP requests.
   */
  constructor(apiClient) {
    super();
    this.__apiClient = apiClient;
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
   * Fetches all tasks belonging to the currently logged-in user.
   * @returns {Promise<TaskModel[]>}
   */
  async getTasks() {
    const response = await this._apiClient.get(AppConstants.tasksEndpoint);
    const json = await response.json();
    const data = json.data;
    return data.map((e) => TaskModel.fromJson(e));
  }

  /**
   * Creates a new task with the given [title] and optional [description].
   * @param {Object} params
   * @param {string} params.title - Task title.
   * @param {string} params.description - Task description.
   * @returns {Promise<TaskModel>}
   */
  async createTask({ title, description }) {
    const response = await this._apiClient.post(AppConstants.tasksEndpoint, {
      title,
      description,
    });
    const json = await response.json();
    return TaskModel.fromJson(json.data);
  }

  /**
   * Partially updates an existing task identified by [id].
   * @param {Object} params
   * @param {number} params.id - Task identifier.
   * @param {string?} params.title - New title (optional).
   * @param {string?} params.description - New description (optional).
   * @param {boolean?} params.isCompleted - New completion status (optional).
   * @returns {Promise<TaskModel>}
   */
  async updateTask({ id, title, description, isCompleted }) {
    const body = {};
    if (title != null) body.title = title;
    if (description != null) body.description = description;
    if (isCompleted != null) body.isCompleted = isCompleted;

    const response = await this._apiClient.patch(
      `${AppConstants.tasksEndpoint}/${id}`,
      body,
    );
    const json = await response.json();
    return TaskModel.fromJson(json.data);
  }

  /**
   * Deletes the task with the given [id].
   * @param {number} id - Task identifier.
   * @returns {Promise<void>}
   */
  async deleteTask(id) {
    await this._apiClient.delete(`${AppConstants.tasksEndpoint}/${id}`);
  }
}

export default TaskRepositoryImpl;

