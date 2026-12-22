// עמוד ההרשמה: מציג את טופס ההרשמה וקישור למי שכבר יש לו חשבון
import { Button } from '@mui/material';
import { Link, Navigate } from 'react-router-dom';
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
    <AuthCard title="Create your account">
      <RegisterForm />

      <Button component={Link} to="/login">
        Already have an account? Sign in
      </Button>
    </AuthCard>
  );
}
