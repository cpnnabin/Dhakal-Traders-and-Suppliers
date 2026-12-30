import React, { useState, useEffect } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import CustomButton from '../widgets/customButton.jsx';
import TaskItem from '../widgets/taskItem.jsx';

/**
 * Home screen displaying the authenticated user's task list.
 *
 * Responsibilities:
 * - Guards the route: redirects to login if no session exists.
 * - Observes [TaskViewModel] to show loading, error, and task-list states.
 * - Provides UI for adding, editing, toggling, and deleting tasks.
 * - Displays summary statistics (total / done / pending).
 */
export default function HomeScreen({
  taskViewModel,
  authViewModel,
  navigateTo,
}) {
  const tvm = useViewModel(taskViewModel);
  const avm = useViewModel(authViewModel);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (!avm.isLoggedIn) {
      navigateTo('/login');
      return;
    }
    tvm.loadTasks();
  }, [avm.isLoggedIn, tvm, navigateTo]);

  // Auto-clear stale JWT sessions (e.g. "User not found" 401) and send back to login
  useEffect(() => {
    if (tvm.error && (tvm.error.includes('401') || tvm.error.toLowerCase().includes('user not found') || tvm.error.toLowerCase().includes('not authorized'))) {
      avm.logout();
      navigateTo('/login');
    }
  }, [tvm.error, avm, navigateTo]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const success = await tvm.createTask({
      title: trimmedTitle,
      description: description.trim(),
    });
    if (success) {
      setTitle('');
      setDescription('');
      setShowAddForm(false);
    }
  };

  const handleLogout = async () => {
    await avm.logout();
    navigateTo('/login');
  };

  const handleEditTask = (task) => {
    const newTitle = window.prompt('Edit title:', task.title);
    if (newTitle === null) return;
    const newDesc = window.prompt('Edit description:', task.description);
    if (newDesc === null) return;
    tvm.updateTask({
      task,
      title: newTitle.trim() || undefined,
      description: newDesc.trim(),
    });
  };

  return (
    <div style={{ padding: 16, minHeight: '100vh' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 'bold', margin: 0 }}>
          My Tasks
        </h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            onClick={() => navigateTo('/')}
            style={{
              backgroundColor: '#003087',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              padding: '7px 12px',
              borderRadius: 8,
            }}
          >
            🌿 Dhakal Traders
          </button>
          <button
            onClick={() => navigateTo('/profile')}
            style={{
              background: 'none',
              border: 'none',
              color: '#3f51b5',
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            👤
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'none',
              border: 'none',
              color: '#3f51b5',
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            🚪
          </button>
        </div>
      </div>

      {tvm.isLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: 40,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              border: '3px solid #e0e0e0',
              borderTopColor: '#3f51b5',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
          <style>
            {`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}
          </style>
        </div>
      ) : tvm.error ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 40,
            textAlign: 'center',
          }}
        >
          <p style={{ color: '#c62828', marginBottom: 12 }}>{tvm.error}</p>
          <CustomButton
            text="Retry"
            onPressed={() => tvm.loadTasks()}
          />
        </div>
      ) : (
        <>
          <div
            style={{
              width: '100%',
              padding: 16,
              backgroundColor: '#e8eaf6',
              borderRadius: 8,
              display: 'flex',
              justifyContent: 'space-around',
              marginBottom: 24,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 'bold',
                  color: '#3f51b5',
                }}
              >
                {tvm.taskCount}
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>Total</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 'bold',
                  color: '#4caf50',
                }}
              >
                {tvm.completedCount}
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>Done</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 'bold',
                  color: '#ff9800',
                }}
              >
                {tvm.incompleteTasks.length}
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>Pending</div>
            </div>
          </div>

          <form onSubmit={handleAddTask} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  fontSize: 14,
                  borderRadius: 8,
                  border: '1px solid #e0e0e0',
                  outline: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  fontSize: 14,
                  borderRadius: 8,
                  border: '1px solid #e0e0e0',
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#3f51b5',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  cursor: tvm.isLoading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  opacity: tvm.isLoading ? 0.6 : 1,
                }}
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: 'transparent',
                  color: '#666',
                  border: '1px solid #e0e0e0',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </form>

          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              style={{
                backgroundColor: '#3f51b5',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '10px 16px',
                cursor: 'pointer',
                fontWeight: 'bold',
                float: 'right',
              }}
            >
              + Add Task
            </button>
          )}

          <div style={{ marginTop: 16 }}>
            {tvm.tasks.length === 0 ? (
              <p style={{ color: '#9e9e9e', textAlign: 'center' }}>
                No tasks yet. Add one above!
              </p>
            ) : (
              tvm.tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={() => tvm.toggleTask(task)}
                  onDelete={() => tvm.deleteTask(task.id)}
                  onTap={() => handleEditTask(task)}
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

