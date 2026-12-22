// הרכיב הראשי של האתר: מחבר את מערכת הניתוב שקובעת איזה עמוד יוצג בכל כתובת
import { RouterProvider } from 'react-router-dom';
import { router } from './routes/router';

export default function App() {
  return <RouterProvider router={router} />;
}