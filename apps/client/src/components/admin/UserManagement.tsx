// ניהול המשתמשים בעמוד הניהול: סינון לפי סטטוס, טבלה, ואישור או דחייה של חשבונות
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  MenuItem,
  Stack,
  TablePagination,
  TextField,
} from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { AccountStatus, type User } from '@simotion/shared';

import UserTable from '../tables/UserTable';
import { useGetUsersQuery, useUpdateUserStatusMutation } from '../../services/api/adminApi';

export default function UserManagement() {
  // הסינון נשמר בכתובת העמוד, כך שהוא לא הולך לאיבוד ברענון
  const [searchParams, setSearchParams] = useSearchParams();
  const status = Object.values(AccountStatus).find((value) => value === searchParams.get('status'));

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const { currentData, isFetching, isError, refetch } = useGetUsersQuery(
    { page, limit, ...(status ? { status } : {}) },
    { refetchOnMountOrArgChange: true },
  );

  const [updateUserStatus, { isLoading: isUpdating, isError: isUpdateError }] =
    useUpdateUserStatusMutation();

  const users = currentData?.data ?? [];
  const total = currentData?.meta.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / limit));

  // אם הדף הנוכחי התרוקן אחרי אישור או דחייה, חוזר לדף האחרון שקיים
  useEffect(() => {
    if (currentData && page > lastPage) setPage(lastPage);
  }, [currentData, page, lastPage]);

  // מסנן את הרשימה לפי הסטטוס שנבחר וחוזר לדף הראשון
  const handleFilterChange = (value: string) => {
    setPage(1);
    setSearchParams(value ? { status: value } : {}, { replace: true });
  };

  // שולח לשרת את ההחלטה על החשבון, והרשימה מתעדכנת אחריה
  const handleStatusChange = (
    user: User,
    accountStatus: AccountStatus.APPROVED | AccountStatus.REJECTED,
  ) => {
    void updateUserStatus({ id: user.id, accountStatus });
  };

  return (
    <Stack spacing={3}>
      <TextField
        select
        label="Account status"
        value={status ?? ''}
        onChange={(event) => handleFilterChange(event.target.value)}
        size="small"
        sx={{ width: 220 }}
        slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
      >
        <MenuItem value="">All</MenuItem>
        <MenuItem value={AccountStatus.PENDING}>Pending approval</MenuItem>
        <MenuItem value={AccountStatus.APPROVED}>Approved</MenuItem>
        <MenuItem value={AccountStatus.REJECTED}>Rejected</MenuItem>
      </TextField>

      {isUpdateError && (
        <Alert severity="error">Failed to update the user. Please try again.</Alert>
      )}

      {isFetching && !currentData && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {isFetching && currentData && <LinearProgress />}

      {isError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          Failed to load users.
        </Alert>
      )}

      {!isFetching && !isError && users.length === 0 && (
        <Alert severity="info">No users found.</Alert>
      )}

      {users.length > 0 && (
        <UserTable
          users={users}
          disabled={isUpdating || isFetching}
          onStatusChange={handleStatusChange}
        />
      )}

      {currentData && total > 0 && (
        <TablePagination
          component="div"
          count={total}
          page={Math.min(page, lastPage) - 1}
          rowsPerPage={limit}
          rowsPerPageOptions={[10, 20, 50, 100]}
          onPageChange={(_, newPage) => setPage(newPage + 1)}
          onRowsPerPageChange={(event) => {
            setLimit(Number(event.target.value));
            setPage(1);
          }}
        />
      )}
    </Stack>
  );
}
