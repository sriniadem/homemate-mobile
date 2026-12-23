/**
 * Query key conventions (architecture section 6): every property-scoped key starts with ['property', propertyId],
 * so switching property can never show another property's cached data, and one property's cache can be removed
 * as a whole. User-scoped data lives under ['me'].
 */
export const queryKeys = {
  me: () => ['me'] as const,
  meResource: (resource: string, params?: object) =>
    params ? (['me', resource, params] as const) : (['me', resource] as const),
  property: (propertyId: string) => ['property', propertyId] as const,
  propertyResource: (propertyId: string, resource: string, params?: object) =>
    params
      ? (['property', propertyId, resource, params] as const)
      : (['property', propertyId, resource] as const),
};
