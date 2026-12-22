// שומר על עמודי הניהול: מנהל מערכת יכול להיכנס, וכל השאר מקבלים הודעה שאין גישה
import { Alert } from '@mui/material';
import { useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { SystemRole } from '@simotion/shared';
import type { RootState } from '../store/store';

export default function AdminRoute() {
  const user = useSelector((state: RootState) => state.auth.user);

  if (user?.systemRole !== SystemRole.ADMIN) {
    return <Alert severity="error">Access denied.</Alert>;
  }

  return <Outlet />;
}
