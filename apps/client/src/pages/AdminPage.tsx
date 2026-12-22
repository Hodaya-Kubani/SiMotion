// עמוד הניהול, מיועד למנהלי מערכת בלבד. כרגע מוצגת בו רק כותרת
import { Container, Typography } from '@mui/material';

export default function AdminPage() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4">Admin Dashboard</Typography>
    </Container>
  );
}
