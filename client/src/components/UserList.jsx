import React from "react";

export function UserList({ users, selectedUserId, onSelect }) {
  if (!users.length) {
    return <div className="empty-state">No customers yet.</div>;
  }

  return (
    <ul className="user-list">
      {users.map((user) => (
        <li
          key={user._id}
          className={
            "user-list-item" + (user._id === selectedUserId ? " user-list-item--active" : "")
          }
          onClick={() => onSelect(user)}
        >
          <div className="user-avatar">
            {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
          </div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-email">{user.email}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
