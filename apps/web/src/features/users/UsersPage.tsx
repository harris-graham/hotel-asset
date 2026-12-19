import type { User } from '@hotel-asset/contracts';
import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { RowActions } from '../../components/RowActions';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useDeleteUser, useUsers } from './api';
import { UserFormDialog } from './UserFormDialog';

export function UsersPage() {
  const { data, isLoading, error } = useUsers();
  const remove = useDeleteUser();
  const [editing, setEditing] = useState<User | 'new' | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  return (
    <>
      <PageHeader title="Users" action={<Button onClick={() => setEditing('new')}>New user</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(user) => user.id}
        columns={[
          { header: 'Username', cell: (user) => user.username },
          { header: 'Role', cell: (user) => user.role },
          { header: 'Transfers', cell: (user) => user.transferCount },
          { header: 'Write-offs', cell: (user) => user.writeOffCount },
          {
            header: '',
            cell: (user) => <RowActions onEdit={() => setEditing(user)} onDelete={() => setDeleting(user)} />,
          },
        ]}
      />
      {editing && <UserFormDialog user={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          message={`Delete user "${deleting.username}"?`}
          busy={remove.isPending}
          error={remove.error ? errorMessage(remove.error) : null}
          onCancel={() => {
            remove.reset();
            setDeleting(null);
          }}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        />
      )}
    </>
  );
}
