// עמוד הניהול, מיועד למנהלי מערכת בלבד: לשונית משתמשים ולשונית של כל התרחישים במערכת
import { Box, Container, Tab, Tabs, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import UserManagement from '../components/admin/UserManagement';
import ScenariosPage from './ScenariosPage';

export default function AdminPage() {
  // הלשונית הפתוחה נשמרת בכתובת העמוד
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'scenarios' ? 'scenarios' : 'users';

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1">
        Admin Dashboard
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, value: string) =>
          setSearchParams(value === 'scenarios' ? { tab: value } : {}, { replace: true })
        }
        sx={{ my: 2 }}
      >
        <Tab value="users" label="Users" />
        <Tab value="scenarios" label="Scenarios" />
      </Tabs>

      {tab === 'users' ? (
        <Box sx={{ p: 3 }}>
          <UserManagement />
        </Box>
      ) : (
        <ScenariosPage isAdminView />
      )}
    </Container>
  );
}
