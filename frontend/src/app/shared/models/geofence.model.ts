import { Vehicle } from './vehicle.model';

export interface Geofence {
  id: number;
  name: string;
  description: string;
  coordinates: Array<[number, number]>;
  is_active: boolean;
  vehicle_ids?: number[];
  vehicle_details?: Vehicle[];
  is_outside_count?: number;
  created_at: string;
  updated_at: string;
}
