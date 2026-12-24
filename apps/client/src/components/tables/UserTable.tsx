// טבלה שמציגה את המשתמשים במערכת, עם כפתורים לאישור או לדחייה של חשבון
import {
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { AccountStatus, SystemRole, type User } from '@simotion/shared';

interface UserTableProps {
  users: User[];
  disabled: boolean;
  onStatusChange: (
    user: User,
    accountStatus: AccountStatus.APPROVED | AccountStatus.REJECTED,
  ) => void;
}

// הצבע של כל סטטוס בטבלה
const statusColors = {
  [AccountStatus.PENDING]: 'warning',
  [AccountStatus.APPROVED]: 'success',
  [AccountStatus.REJECTED]: 'error',
} as const;

export default function UserTable({ users, disabled, onStatusChange }: UserTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Users">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Username</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>System role</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Last login</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} hover>
              <TableCell sx={{ fontWeight: 600 }}>
                {user.firstName} {user.lastName}
              </TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.systemRole}</TableCell>

              <TableCell>
                <Chip
                  label={user.accountStatus}
                  color={statusColors[user.accountStatus]}
                  size="small"
                  variant="outlined"
                />
              </TableCell>

              <TableCell>
                {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('en-GB') : 'Never'}
              </TableCell>

              <TableCell align="right">
                {/* אי אפשר לשנות סטטוס של מנהל, כדי שמנהל לא יחסום את עצמו בטעות */}
                {user.systemRole !== SystemRole.ADMIN && (
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                    {user.accountStatus !== AccountStatus.APPROVED && (
                      <Button
                        variant="contained"
                        size="small"
                        disabled={disabled}
                        onClick={() => onStatusChange(user, AccountStatus.APPROVED)}
                      >
                        Approve
                      </Button>
                    )}

                    {user.accountStatus !== AccountStatus.REJECTED && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        disabled={disabled}
                        onClick={() => onStatusChange(user, AccountStatus.REJECTED)}
                      >
                        Reject
                      </Button>
                    )}
                  </Stack>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
