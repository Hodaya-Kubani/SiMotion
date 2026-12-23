// עמוד ההרשמה: מציג את טופס ההרשמה וקישור למי שכבר יש לו חשבון
import { Link, Typography } from '@mui/material';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import RegisterForm from '../components/forms/RegisterForm';
import AuthCard from '../components/layout/AuthCard';
import { useAppSelector } from '../hooks/reduxHooks';

export default function RegisterPage() {
  const status = useAppSelector((state) => state.auth.status);

  // משתמש שכבר מחובר לא צריך להירשם, ועמוד ההתחברות יעביר אותו למסך המתאים
  if (status === 'authenticated') {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Enter your details to join the simulation platform"
      layout="split"
    >
      <RegisterForm />

      <Typography variant="body2" color="textSecondary" align="center">
        Already have an account?{' '}
        <Link component={RouterLink} to="/login">
          Sign in
        </Link>
      </Typography>
    </AuthCard>
  );
}
