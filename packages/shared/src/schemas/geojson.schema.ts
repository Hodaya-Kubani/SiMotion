import { z } from 'zod';

export const geoJsonPositionSchema = z.tuple([
  z.number().min(-180).max(180),
  z.number().min(-90).max(90),
]);

export const geoJsonPointSchema = z.object({
  type: z.literal('Point'),
  coordinates: geoJsonPositionSchema,
});

export const geoJsonLineStringSchema = z.object({
  type: z.literal('LineString'),
  coordinates: z.array(geoJsonPositionSchema).min(2),
});

export const geoJsonLinearRingSchema = z
  .array(geoJsonPositionSchema)
  .min(4)
  .refine((coordinates) => {
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];

    return (
      first !== undefined &&
      last !== undefined &&
      first[0] === last[0] &&
      first[1] === last[1]
    );
  }, {
    message: 'Linear ring must be closed',
  });

export const geoJsonPolygonSchema = z.object({
  type: z.literal('Polygon'),
  coordinates: z.array(geoJsonLinearRingSchema).min(1),
});

export const geoJsonGeometrySchema = z.discriminatedUnion('type', [
  geoJsonPointSchema,
  geoJsonLineStringSchema,
  geoJsonPolygonSchema,
]);

export type GeoJsonPosition = z.infer<typeof geoJsonPositionSchema>;
export type GeoJsonPoint = z.infer<typeof geoJsonPointSchema>;
export type GeoJsonLineString = z.infer<typeof geoJsonLineStringSchema>;
export type GeoJsonPolygon = z.infer<typeof geoJsonPolygonSchema>;
export type GeoJsonGeometry = z.infer<typeof geoJsonGeometrySchema>;