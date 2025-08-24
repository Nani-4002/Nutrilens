'use client';

import { mockUsers, userActivity } from '@/lib/mock-data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export function UserTable() {
    const usersWithActivity = mockUsers.filter(u => u.role !== 'admin').map(user => {
        const activity = userActivity.find(act => act.id === user.id);
        return {
            ...user,
            ...activity
        };
    });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Logins</TableHead>
          <TableHead>Uploads</TableHead>
          <TableHead>Last Login</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {usersWithActivity.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>{user.logins || 0}</TableCell>
            <TableCell>{user.uploads || 0}</TableCell>
            <TableCell>
              {user.lastLogin ? `${formatDistanceToNow(new Date(user.lastLogin))} ago` : 'N/A'}
            </TableCell>
            <TableCell>
              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                {user.role}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
