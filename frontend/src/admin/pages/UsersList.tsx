import React from 'react';
import { Trash2, ShieldCheck, ShieldOff } from 'lucide-react';
import {
  useDeleteUserMutation,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
} from '../redux/usersApi';
import LoadingSpinner from '../components/LoadingSpinner';
import DataTable from '../components/DataTable';
import { formatDate } from '../utils/format';

const UsersList: React.FC = () => {
  const { data: users, isLoading, refetch } = useGetAllUsersQuery();
  const [deleteUser] = useDeleteUserMutation();
  const [updateUserRole] = useUpdateUserRoleMutation();

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id).unwrap();
        refetch();
      } catch (error: any) {
        if (error.data?.message) {
          alert(error.data.message);
        } else {
          console.error('Failed to delete user:', error);
        }
      }
    }
  };

  const handleRoleToggle = async (email: string, currentRole: string) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    if (
      window.confirm(`Change this user's role from ${currentRole} to ${nextRole}?`)
    ) {
      try {
        await updateUserRole({ email, role: nextRole }).unwrap();
        refetch();
      } catch (error: any) {
        if (error.data?.message) {
          alert(error.data.message);
        } else {
          console.error('Failed to update user role:', error);
        }
      }
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'email', label: 'Email' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    {
      key: 'role',
      label: 'Role',
      render: (value: string) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            value === 'admin'
              ? 'bg-purple-100 text-purple-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (value: string) => formatDate(value),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <DataTable
        columns={columns}
        data={users || []}
        actions={(row) => (
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleRoleToggle(row.email, row.role)}
              className={
                row.role === 'admin'
                  ? 'text-amber-600 hover:text-amber-800'
                  : 'text-indigo-600 hover:text-indigo-800'
              }
              title={row.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
            >
              {row.role === 'admin' ? (
                <ShieldOff className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => handleDelete(row.id)}
              className="text-red-600 hover:text-red-800 disabled:opacity-40 disabled:cursor-not-allowed"
              disabled={row.role === 'admin'}
              title="Delete user"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default UsersList;