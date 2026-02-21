import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { UserCircleIcon, TrashIcon, NoSymbolIcon, ArrowPathIcon, ChatBubbleLeftEllipsisIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from '../ConfirmationModal';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const navigate = useNavigate();

  // Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: '',
    cancelText: 'Cancel',
    isDanger: false,
    action: null, // 'BLOCK', 'RESTORE', 'DELETE'
    targetId: null
  });

  // --- 1. FETCH REAL USERS FROM DB ---
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/users');
        const mappedUsers = response.data.map(u => ({
          userId: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: u.status
        })).filter(u => u.role !== 'Admin'); // Filter out Admins
        setUsers(mappedUsers);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching users:", error);
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // --- 2. MODAL EXECUTION LOGIC ---
  const executeAction = async () => {
    const { action, targetId } = modalConfig;
    if (!action || !targetId) return;

    try {
      if (action === 'BLOCK') {
        await axios.put(`http://localhost:5000/api/admin/user/${targetId}/block`);
        setUsers(users.map(u => u.userId === targetId ? { ...u, status: 'Blocked' } : u));
      } else if (action === 'RESTORE') {
        await axios.put(`http://localhost:5000/api/admin/user/${targetId}/restore`);
        setUsers(users.map(u => u.userId === targetId ? { ...u, status: 'Active' } : u));
      } else if (action === 'DELETE') {
        await axios.delete(`http://localhost:5000/api/admin/user/${targetId}`);
        setUsers(users.filter(user => user.userId !== targetId));
      }
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
      alert(`Failed to ${action.toLowerCase()} user`); // Fallback for API error
    }
  };

  // --- 3. ACTION TRIGGERS (Open Modal) ---
  const handleBlockClick = (userId) => {
    setModalConfig({
      isOpen: true,
      title: 'Block User Access',
      message: 'Are you sure you want to BLOCK this user? They will immediately lose access to the platform and will not be able to log in.',
      confirmText: 'Block User',
      isDanger: true,
      action: 'BLOCK',
      targetId: userId
    });
  };

  const handleRestoreClick = (userId) => {
    setModalConfig({
      isOpen: true,
      title: 'Restore User Access',
      message: 'Are you sure you want to restore this user account? They will regain full access to the platform.',
      confirmText: 'Restore Access',
      isDanger: false,
      action: 'RESTORE',
      targetId: userId
    });
  };

  const handleDeleteClick = (userId) => {
    setModalConfig({
      isOpen: true,
      title: 'Permanently Delete User',
      message: 'Are you sure you want to PERMANENTLY DELETE this user? This action cannot be undone and all their data will be lost.',
      confirmText: 'Delete Permanently',
      isDanger: true,
      action: 'DELETE',
      targetId: userId
    });
  };

  const handleMessageClick = (user) => {
    navigate('/messages', {
      state: {
        initialContact: {
          id: user.userId,
          name: user.name
        }
      }
    });
  };

  // --- 4. FILTER LOGIC ---
  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter
      ? user.role.toLowerCase() === roleFilter.toLowerCase()
      : true;

    // Check name only
    const matchesSearch = searchTerm
      ? user.name.toLowerCase().includes(searchTerm.toLowerCase())
      : true;

    return matchesRole && matchesSearch;
  });

  if (loading) return <div className="p-6 text-center">Loading users...</div>;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-800">
            User Management
          </h2>

          {/* --- SEARCH & FILTER CONTROLS --- */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-slate-50"
            >
              <option value="">Select Role</option>
              <option value="Candidate">Candidate</option>
              <option value="Employer">Employer</option>
            </select>

            {/* Name Search */}
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm w-full sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map(user => (
                <tr key={user.userId}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UserCircleIcon className="w-10 h-10 text-slate-300" />
                      <div className="ml-3">
                        <div className="text-sm font-medium text-slate-900">{user.name}</div>
                        <div className="text-sm text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'Admin' ? 'bg-blue-100 text-blue-800' :
                      user.role === 'Employer' ? 'bg-green-100 text-green-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'Active' ? 'bg-green-100 text-green-800' :
                      user.status === 'Blocked' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'
                      }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      {user.status !== 'Blocked' && (
                        <>
                          <button
                            onClick={() => handleMessageClick(user)}
                            className="text-blue-600 hover:text-blue-900 flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-md border border-blue-200"
                            title="Message User"
                          >
                            <ChatBubbleLeftEllipsisIcon className="w-4 h-4" />
                            Message
                          </button>
                          <button
                            onClick={() => handleBlockClick(user.userId)}
                            className="text-amber-600 hover:text-amber-900 flex items-center gap-1 bg-amber-50 px-3 py-1 rounded-md border border-amber-200"
                            title="Block User"
                          >
                            <NoSymbolIcon className="w-4 h-4" />
                            Block
                          </button>
                        </>
                      )}

                      {user.status === 'Blocked' && (
                        <>
                          <button
                            onClick={() => handleRestoreClick(user.userId)}
                            className="text-green-600 hover:text-green-900 flex items-center gap-1 bg-green-50 px-3 py-1 rounded-md border border-green-200"
                            title="Restore User"
                          >
                            <ArrowPathIcon className="w-4 h-4" />
                            Restore
                          </button>

                          <button
                            onClick={() => handleDeleteClick(user.userId)}
                            className="text-red-600 hover:text-red-900 flex items-center gap-1 bg-red-50 px-3 py-1 rounded-md border border-red-200"
                            title="Permanently Delete"
                          >
                            <TrashIcon className="w-4 h-4" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && <div className="p-6 text-center text-slate-500">No users found matching your search.</div>}
      </motion.div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onConfirm={executeAction}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        isDanger={modalConfig.isDanger}
      />
    </>
  );
};

export default UserList;