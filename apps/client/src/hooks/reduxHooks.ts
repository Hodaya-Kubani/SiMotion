// פונקציות עזר לגישה נוחה למצב המשותף של האתר, עם טיפוסים מוכנים
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store/store';

// שליחת פעולות שמעדכנות את המצב המשותף
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

// קריאת מידע מתוך המצב המשותף
export const useAppSelector = useSelector.withTypes<RootState>();