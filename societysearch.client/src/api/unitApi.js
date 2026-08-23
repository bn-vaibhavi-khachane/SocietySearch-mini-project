import { request } from './httpClient';

export function getUnits(societyId) {
  return request(`/Units${societyId ? `?societyId=${encodeURIComponent(societyId)}` : ''}`);
}

export function createUnit(unit) {
  return request('/Units', {
    method: 'POST',
    body: {
      SocietyId: unit.societyId,
      Type: unit.type,
      AvailableUnits: Number(unit.availableUnits) || 0,
      AvailabilityStatus: Boolean(unit.availabilityStatus),
    },
  });
}

export function updateUnit(unitId, unit) {
  return request(`/Units/${unitId}`, {
    method: 'PUT',
    body: {
      Type: unit.type,
      AvailableUnits: Number(unit.availableUnits) || 0,
      AvailabilityStatus: Boolean(unit.availabilityStatus),
    },
  });
}

export function deleteUnit(unitId) {
  return request(`/Units/${unitId}`, { method: 'DELETE' });
}
