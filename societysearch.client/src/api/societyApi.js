import { request } from './httpClient';

export function getAllSocieties(filters = {}) {
  const params = new URLSearchParams();
  if (filters.name) {
    params.set('name', filters.name);
  }
  if (filters.address) {
    params.set('address', filters.address);
  }
  const query = params.toString();
  return request(`/Society${query ? `?${query}` : ''}`);
}

export function getSocietyById(societyId) {
  return request(`/Society/${encodeURIComponent(societyId)}`);
}

export function createSociety(society) {
  return request('/Society', {
    method: 'POST',
    body: {
      Name: society.name,
      Address: society.address,
      Summary: society.summary,
      EstablishmentYear: society.establishmentYear,
      SocietyImageUrl: society.imageUrl,
      AmenityIds: society.amenityIds ?? [],
    },
  });
}

export function updateSociety(societyId, society) {
  return request(`/Society/${societyId}`, {
    method: 'PUT',
    body: {
      Name: society.name,
      Address: society.address,
      Summary: society.summary,
      EstablishmentYear: String(society.establishmentYear ?? ''),
      SocietyImageUrl: society.imageUrl,
      AmenityIds: society.amenityIds ?? [],
    },
  });
}

export function deleteSociety(societyId) {
  return request(`/Society/${encodeURIComponent(societyId)}`, { method: 'DELETE' });
}
