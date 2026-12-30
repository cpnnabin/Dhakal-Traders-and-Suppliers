import TaskModel from '../../Data/models/taskModel.jsx';
import TaskRepository from '../../Data/repositories/taskRepository.jsx';
import BaseViewModel from './baseViewModel.jsx';

/**
 * ViewModel for the task list / task management screen.
 *
 * Holds the list of [TaskModel] objects and derived collections (completed /
 * incomplete). Delegates all data operations to the [TaskRepository] and
 * exposes loading/error state via [BaseViewModel].
 */
class TaskViewModel extends BaseViewModel {
  /**
   * Creates a [TaskViewModel] backed by [taskRepository].
   * @param {TaskRepository} taskRepository - Repository used to perform task CRUD operations.
   */
  constructor(taskRepository) {
    super();
    this.__taskRepository = taskRepository;
    this._tasks = [];
  }

  /**
   * Repository used to perform task CRUD operations.
   */
  get _taskRepository() {
    return this.__taskRepository;
  }

  set _taskRepository(value) {
    this.__taskRepository = value;
  }

  /**
   * The full list of tasks for the current user.
   * @returns {TaskModel[]}
   */
  get tasks() {
    return this._tasks;
  }

  /**
   * Tasks that are not yet completed.
   * @returns {TaskModel[]}
   */
  get incompleteTasks() {
    return this._tasks.filter((t) => !t.isCompleted);
  }

  /**
   * Tasks that are marked as completed.
   * @returns {TaskModel[]}
   */
  get completedTasks() {
    return this._tasks.filter((t) => t.isCompleted);
  }

  /**
   * Total number of tasks.
   * @returns {number}
   */
  get taskCount() {
    return this._tasks.length;
  }

  /**
   * Number of completed tasks.
   * @returns {number}
   */
  get completedCount() {
    return this.completedTasks.length;
  }

  /**
   * Fetches all tasks for the current user from the server.
   *
   * Sets [isLoading] to true during the request and captures any error via
   * [setError]. Returns `true` on success, `false` on failure.
   * @returns {Promise<boolean>}
   */
  async loadTasks() {
    this.setBusy(true);
    try {
      this._tasks = await this._taskRepository.getTasks();
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Creates a new task with the given [title] and [description].
   *
   * On success the new task is inserted at the top of the local list.
   * Returns `true` on success, `false` on failure.
   * @param {Object} params
   * @param {string} params.title - Task title.
   * @param {string} params.description - Task description.
   * @returns {Promise<boolean>}
   */
  async createTask({ title, description }) {
    this.setBusy(true);
    try {
      const newTask = await this._taskRepository.createTask({
        title,
        description,
      });
      this._tasks = [newTask, ...this._tasks];
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Toggles the completion status of the given [task].
   *
   * Returns `true` on success, `false` on failure.
   * @param {TaskModel} task - The task to toggle.
   * @returns {Promise<boolean>}
   */
  async toggleTask(task) {
    try {
      const updated = await this._taskRepository.updateTask({
        id: task.id,
        isCompleted: !task.isCompleted,
      });
      this._tasks = this._tasks.map((t) =>
        t.id === updated.id ? updated : t,
      );
      this.notify();
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Updates a task's [title] and/or [description].
   *
   * Only non-null parameters are sent to the server (partial update).
   * Returns `true` on success, `false` on failure.
   * @param {Object} params
   * @param {TaskModel} params.task - The task to update.
   * @param {string?} params.title - New title (optional).
   * @param {string?} params.description - New description (optional).
   * @returns {Promise<boolean>}
   */
  async updateTask({ task, title, description }) {
    this.setBusy(true);
    try {
      const updated = await this._taskRepository.updateTask({
        id: task.id,
        title,
        description,
      });
      this._tasks = this._tasks.map((t) =>
        t.id === updated.id ? updated : t,
      );
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Deletes the task with the given [id] from the server and the local list.
   *
   * Returns `true` on success, `false` on failure.
   * @param {number} id - Task identifier.
   * @returns {Promise<boolean>}
   */
  async deleteTask(id) {
    this.setBusy(true);
    try {
      await this._taskRepository.deleteTask(id);
      this._tasks = this._tasks.filter((t) => t.id !== id);
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.toString());
      return false;
    }
  }

  /**
   * Clears any existing error message without changing loading state.
   */
  clearError() {
    super.clearError();
  }
}

export default TaskViewModel;

