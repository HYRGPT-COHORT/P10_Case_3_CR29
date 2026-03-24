/**
 * Sidebar Component
 * 
 * Main navigation sidebar displayed on all dashboard pages. Shows user profile info,
 * role-specific statistics (projects created or issues assigned), navigation links,
 * and logout functionality.
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { handleProfileImageError, resolveProfileImage } from '../../utils/profileImage';

const Sidebar = ({ user, issuesAssigned = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Helper to check if current route is active for styling
  const isActive = (path) => location.pathname === path;
  
  // Determine user role and render role-specific content
  const role = String(user?.role || '').toUpperCase();
  const isAssignee = role === 'ASSIGNEE';
  
  const profileImageUrl = resolveProfileImage(user?.profile);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const activeLinkClass = 'bg-warning text-dark';
  const inactiveLinkClass = 'text-white';
    
  return (
    <div
      className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark border-end border-secondary-subtle"
      style={{ width: '280px', minHeight: '100vh' }}
    >
      <div className="text-center mb-3">
        <img 
          src={profileImageUrl}
          alt="profile" 
          className="rounded-circle mb-2" 
          style={{ width: '82px', height: '82px', border: '2px solid #f4b400', objectFit: 'cover' }} 
          onError={handleProfileImageError}
        />
        <h5 className="mb-0 fw-bold">{user?.name}</h5>
        <small className="text-white-50 d-block">{user?.email}</small>

        {isAssignee ? (
          <div className="mt-3 px-2">
            <div className="bg-secondary bg-opacity-25 rounded py-2">
              <div className="fw-bold fs-4 lh-1">{issuesAssigned}</div>
              <div className="small text-white-50 mt-1">Issues Assigned</div>
            </div>
          </div>
        ) : (
          <div className="row g-2 mt-3 px-2 text-center">
            <div className="col-6">
              <div className="bg-secondary bg-opacity-25 rounded py-2">
                <div className="fw-bold">{user?.projectsCreated ?? 0}</div>
                <div className="small text-white-50">Projects</div>
              </div>
            </div>
            <div className="col-6">
              <div className="bg-secondary bg-opacity-25 rounded py-2">
                <div className="fw-bold">{user?.issuesCreated ?? 0}</div>
                <div className="small text-white-50">Issues</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <hr className="my-3 border-secondary" />

      {!isAssignee && (
        <>
          <ul className="nav nav-pills flex-column mb-auto">
            <li className="nav-item">
              <Link 
                to="/owner-dashboard" 
                className={`nav-link fw-bold mb-2 ${isActive('/owner-dashboard')? activeLinkClass : inactiveLinkClass}`}
              >
                📊 Project Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to="/create-project" 
                className={`nav-link fw-bold mb-2 ${isActive('/create-project') ? activeLinkClass : inactiveLinkClass}`}
              >
                ➕ Create Project
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to="/create-issue" 
                className={`nav-link fw-bold mb-2 ${isActive('/create-issue') ? activeLinkClass : inactiveLinkClass}`}
              >
                🐞 Create Issue
              </Link>
            </li>
          </ul>
        </>
      )}

      {isAssignee && <div className="flex-grow-1" />}

      <button className="btn btn-warning btn-sm fw-semibold text-dark w-100 mt-2" onClick={handleLogout}>
        🔓 Logout
      </button>
    </div>
  );
};

export default Sidebar;