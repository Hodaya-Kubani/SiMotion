// הקריאות לשרת שקשורות לתרחישים: הצגה, יצירה, עדכון ומחיקה
// אחרי כל שינוי שהצליח, הנתונים המוצגים מתעדכנים אוטומטית
import type {
  ApiResponse,
  ScenarioResponse,
  CreateScenarioData,
  UpdateScenarioInput,
} from '@simotion/shared';

import { baseApi } from './baseApi';

interface GetScenariosQuery {
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

interface ScenariosResponse extends ApiResponse<ScenarioResponse[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

interface VersionedScenario extends ScenarioResponse {
  version?: number;
}

interface UpdateScenarioRequest {
  id: string;
  version: number;
  data: UpdateScenarioInput;
}

export const scenariosApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // קבלת רשימת התרחישים, עם אפשרות לחיפוש ולחלוקה לדפים
    getScenarios: builder.query<ScenariosResponse, GetScenariosQuery | void>({
      query: (params) => ({
        url: '/scenarios',
        params: params ?? {},
      }),

      providesTags: (result) => [
        { type: 'Scenario', id: 'LIST' },
        ...(result?.data.map(({ id }) => ({
          type: 'Scenario' as const,
          id,
        })) ?? []),
      ],
    }),

    // קבלת תרחיש אחד לפי המזהה שלו
    getScenarioById: builder.query<ApiResponse<VersionedScenario>, string>({
      query: (id) => `/scenarios/${id}`,

      providesTags: (_result, _error, id) => [
        { type: 'Scenario', id },
      ],
    }),

    // יצירת תרחיש חדש
    createScenario: builder.mutation<
      ApiResponse<VersionedScenario>,
      CreateScenarioData
    >({
      query: (data) => ({
        url: '/scenarios',
        method: 'POST',
        body: data,
      }),

      invalidatesTags: (result) =>
        result ? [{ type: 'Scenario', id: 'LIST' }] : [],
    }),

    // עדכון תרחיש, כולל מספר גרסה כדי לא לדרוס שינויים של אחרים
    updateScenario: builder.mutation<
      ApiResponse<VersionedScenario>,
      UpdateScenarioRequest
    >({
      query: ({ id, version, data }) => ({
        url: `/scenarios/${id}`,
        method: 'PUT',
        body: {
          ...data,
          version,
        },
      }),

      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: 'Scenario', id },
              { type: 'Scenario', id: 'LIST' },
            ]
          : [],
    }),

    // מחיקת תרחיש
    deleteScenario: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/scenarios/${id}`,
        method: 'DELETE',
      }),

      invalidatesTags: (result, _error, id) =>
        result
          ? [
              { type: 'Scenario', id },
              { type: 'Scenario', id: 'LIST' },
            ]
          : [],
    }),
  }),
});

export const {
  useGetScenariosQuery,
  useGetScenarioByIdQuery,
  useCreateScenarioMutation,
  useUpdateScenarioMutation,
  useDeleteScenarioMutation,
} = scenariosApi;