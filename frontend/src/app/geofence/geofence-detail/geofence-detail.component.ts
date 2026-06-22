import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GeofencePolygon, MapMarker } from '../../shared/components/map-container/map-container.component';
import { Geofence } from '../../shared/models/geofence.model';
import { Vehicle } from '../../shared/models/vehicle.model';
import { ApiService } from '../../shared/services/api.service';

@Component({ standalone: false,
  template: `<section class="page" *ngIf="fence"><div class="toolbar"><h1>围栏详情：{{ fence.name }}</h1><span class="tag" [class.on]="fence.is_active">{{ fence.is_active ? '启用' : '停用' }}</span><button mat-button [routerLink]="['/geofences', fence.id, 'edit']">编辑</button><button mat-button (click)="toggle()">启停</button><button mat-button [routerLink]="['/geofences']">返回列表</button></div><div class="grid detail-grid"><section class="panel"><h2>基础信息</h2><p><b>描述：</b>{{ fence.description || '-' }}</p><p><b>顶点数：</b>{{ fence.coordinates.length }}</p><p><b>越界车辆：</b><span class="warn">{{ fence.is_outside_count || 0 }}</span></p><p><b>创建时间：</b>{{ fence.created_at | slice:0:16 }}</p><h2 style="margin-top:18px">绑定车辆</h2><p class="muted">勾选需要纳入该围栏管控的车辆（超出此范围将禁止接单并标红预警）。</p><section class="vehicle-pick"><mat-form-field appearance="outline"><mat-label>搜索车牌</mat-label><input matInput [(ngModel)]="q" (input)="applyFilter()"></mat-form-field><div class="vlist"><div *ngFor="let v of filtered" class="vitem"><mat-checkbox [checked]="selectedIds.has(v.id)" (change)="toggleVehicle(v)"><b>{{ v.plate_number }}</b> · {{ v.brand }} {{ v.model }}<span class="vstatus" [class.out]="v.is_out_of_geofence">{{ v.is_out_of_geofence ? '越界' : v.status }}</span></mat-checkbox></div></div></section><div class="row"><button mat-flat-button color="primary" (click)="saveBindings()">保存绑定</button><span class="muted" style="margin-left:8px">已选 {{ selectedIds.size }} 辆</span></div></section><section class="panel"><h2>围栏范围 & 车辆位置</h2><app-map-container [markers]="markers" [polygons]="polygons"></app-map-container></section></div></section>`,
  styles: [`.detail-grid{grid-template-columns:1fr 1fr;gap:16px}.tag{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:#ecefec;color:#5f6f67;margin-right:auto}.tag.on{background:#e4f4eb;color:#0e7c59}.vlist{max-height:320px;overflow:auto;border:1px solid #e5ece5;border-radius:6px;padding:6px}.vitem{padding:8px 6px;border-bottom:1px dashed #eef3ee}.vitem:last-child{border-bottom:0}.vstatus{margin-left:10px;padding:2px 8px;border-radius:4px;font-size:11px;background:#ecefec;color:#5f6f67}.vstatus.out{background:#f8e6e1;color:#b33b2e;font-weight:700}.warn{color:#b33b2e;font-weight:700}.muted{color:#5f6f67}.row{margin-top:12px;display:flex;align-items:center}`]
})
export class GeofenceDetailComponent implements OnInit {
  fence?: Geofence;
  vehicles: Vehicle[] = [];
  selectedIds = new Set<number>();
  q = '';
  markers: MapMarker[] = [];
  polygons: GeofencePolygon[] = [];
  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {}
  get filtered(): Vehicle[] { return this.vehicles.filter(v => !this.q || v.plate_number.includes(this.q.toUpperCase())); }
  ngOnInit(): void {
    const id = Number(this.route.snapshot.params['id']);
    this.api.listVehicles().subscribe(vs => { this.vehicles = vs; this.refresh(); });
    this.api.getGeofence(id).subscribe(g => {
      this.fence = g;
      this.selectedIds = new Set(g.vehicle_details?.map(v => v.id) || []);
      this.refresh();
    });
  }
  private refresh(): void {
    if (!this.fence) return;
    this.polygons = [{ id: this.fence.id, name: this.fence.name, coordinates: this.fence.coordinates, color: '#275d9f' }];
    const bound = new Set(this.selectedIds);
    this.markers = this.vehicles.filter(v => bound.has(v.id)).map(v => ({
      lng: Number(v.lng), lat: Number(v.lat), label: v.plate_number, status: v.status, kind: 'vehicle' as const, outOfGeofence: v.is_out_of_geofence
    }));
  }
  applyFilter(): void {}
  toggleVehicle(v: Vehicle): void {
    if (this.selectedIds.has(v.id)) this.selectedIds.delete(v.id); else this.selectedIds.add(v.id);
    this.refresh();
  }
  toggle(): void {
    if (!this.fence) return;
    this.api.toggleGeofenceActive(this.fence.id).subscribe(g => { this.fence = g; });
  }
  saveBindings(): void {
    if (!this.fence) return;
    this.api.bindVehiclesToGeofence(this.fence.id, Array.from(this.selectedIds)).subscribe({
      next: () => this.snack.open('绑定已保存', '关闭'),
      error: e => this.snack.open(e.error?.detail || '保存失败', '关闭')
    });
  }
}
