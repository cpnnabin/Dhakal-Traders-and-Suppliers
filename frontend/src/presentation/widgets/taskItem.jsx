import React from 'react';

/**
 * A single task row displayed in the task list.
 *
 * Shows the task title, optional description, a checkbox for toggling
 * completion, and a delete button. Tapping the row opens the edit dialog.
 */
export default function TaskItem({ task, onToggle, onDelete, onTap }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#fff',
        border: '1px solid #e0e0e0',
        marginBottom: 8,
        cursor: 'pointer',
      }}
      onClick={onTap}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
        <input
          type="checkbox"
          checked={task.isCompleted}
          onClick={(e) => e.stopPropagation()}
          onChange={onToggle}
          style={{ accentColor: '#3f51b5' }}
        />
        <div style={{ flex: 1, marginLeft: 8 }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: task.isCompleted ? '#9e9e9e' : '#212121',
              textDecoration: task.isCompleted ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </div>
          {task.description && (
            <div
              style={{
                fontSize: 13,
                color: task.isCompleted ? '#9e9e9e' : '#757575',
                marginTop: 4,
              }}
            >
              {task.description}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        style={{
          background: 'none',
          border: 'none',
          color: '#d32f2f',
          cursor: 'pointer',
          padding: 4,
        }}
      >
        🗑️
      </button>
    </div>
  );
}
