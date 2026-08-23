import { request } from './httpClient';

export function getAmenities() {
  return request('/Amenities');
}
