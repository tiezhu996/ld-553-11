import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChargingPile } from '../models/charging-pile.model';
import { DashboardOverview } from '../models/dashboard.model';
import { Geofence } from '../models/geofence.model';
import { MaintenanceRecord } from '../models/maintenance-record.model';
import { TripOrder } from '../models/trip-order.model';
import { Vehicle } from '../models/vehicle.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}
  listVehicles(filters: Record<string, string> = {}): Observable<Vehicle[]> { return this.http.get<Vehicle[]>(`${environment.apiBaseUrl}/vehicles/`, { params: new HttpParams({ fromObject: filters }) }); }
  vehicleLocations(): Observable<Vehicle[]> { return this.http.get<Vehicle[]>(`${environment.apiBaseUrl}/vehicles/locations/`); }
  vehicleMaintenance(id: number): Observable<MaintenanceRecord[]> { return this.http.get<MaintenanceRecord[]>(`${environment.apiBaseUrl}/vehicles/${id}/maintenance-records/`); }
  createVehicle(data: Partial<Vehicle>): Observable<Vehicle> { return this.http.post<Vehicle>(`${environment.apiBaseUrl}/vehicles/`, data); }
  patchVehicle(id: number, data: Partial<Vehicle>): Observable<Vehicle> { return this.http.patch<Vehicle>(`${environment.apiBaseUrl}/vehicles/${id}/`, data); }
  listPiles(filters: Record<string, string> = {}): Observable<ChargingPile[]> { return this.http.get<ChargingPile[]>(`${environment.apiBaseUrl}/charging-piles/`, { params: new HttpParams({ fromObject: filters }) }); }
  pileLocations(): Observable<ChargingPile[]> { return this.http.get<ChargingPile[]>(`${environment.apiBaseUrl}/charging-piles/locations/`); }
  patchPileStatus(id: number, status: string): Observable<ChargingPile> { return this.http.patch<ChargingPile>(`${environment.apiBaseUrl}/charging-piles/${id}/status/`, { status }); }
  listOrders(filters: Record<string, string> = {}): Observable<TripOrder[]> { return this.http.get<TripOrder[]>(`${environment.apiBaseUrl}/orders/`, { params: new HttpParams({ fromObject: filters }) }); }
  patchOrderStatus(id: number, status: string, vehicleId?: number): Observable<TripOrder> {
    const body: any = { status };
    if (vehicleId) body.vehicle_id = vehicleId;
    return this.http.patch<TripOrder>(`${environment.apiBaseUrl}/orders/${id}/status/`, body);
  }
  dashboardOverview(): Observable<DashboardOverview> { return this.http.get<DashboardOverview>(`${environment.apiBaseUrl}/dashboard/overview/`); }
  orderTrend(): Observable<Array<{ day: string; count: number }>> { return this.http.get<Array<{ day: string; count: number }>>(`${environment.apiBaseUrl}/dashboard/order-trend/`); }
  revenueStats(): Observable<any> { return this.http.get(`${environment.apiBaseUrl}/dashboard/revenue-stats/`); }
  listGeofences(filters: Record<string, string> = {}): Observable<Geofence[]> { return this.http.get<Geofence[]>(`${environment.apiBaseUrl}/geofences/`, { params: new HttpParams({ fromObject: filters }) }); }
  getGeofence(id: number): Observable<Geofence> { return this.http.get<Geofence>(`${environment.apiBaseUrl}/geofences/${id}/`); }
  createGeofence(data: Partial<Geofence>): Observable<Geofence> { return this.http.post<Geofence>(`${environment.apiBaseUrl}/geofences/`, data); }
  updateGeofence(id: number, data: Partial<Geofence>): Observable<Geofence> { return this.http.patch<Geofence>(`${environment.apiBaseUrl}/geofences/${id}/`, data); }
  deleteGeofence(id: number): Observable<void> { return this.http.delete<void>(`${environment.apiBaseUrl}/geofences/${id}/`); }
  toggleGeofenceActive(id: number): Observable<Geofence> { return this.http.patch<Geofence>(`${environment.apiBaseUrl}/geofences/${id}/toggle-active/`, {}); }
  bindVehiclesToGeofence(id: number, vehicleIds: number[]): Observable<Geofence> { return this.http.post<Geofence>(`${environment.apiBaseUrl}/geofences/${id}/bind-vehicles/`, { vehicle_ids: vehicleIds }); }
  outsideVehicles(): Observable<Vehicle[]> { return this.http.get<Vehicle[]>(`${environment.apiBaseUrl}/geofences/outside-vehicles/`); }
}
