// עמוד ההמתנה: מסביר למשתמש שהחשבון שלו ממתין לאישור של מנהל המערכת
import { Alert, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import AuthCard from '../components/layout/AuthCard';

export default function PendingApprovalPage() {
  return (
    <AuthCard title="Waiting for approval">
      <Alert severity="info">
        Your account is awaiting administrator approval. Please try again later.
      </Alert>

      <Button component={Link} to="/login" variant="contained">
        Back to sign in
      </Button>
    </AuthCard>
  );
}
