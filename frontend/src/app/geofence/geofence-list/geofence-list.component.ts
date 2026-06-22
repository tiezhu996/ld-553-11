import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Geofence } from '../../shared/models/geofence.model';
import { ApiService } from '../../shared/services/api.service';

@Component({ standalone: false,
  template: `<section class="page"><h1>电子围栏</h1><div class="toolbar"><mat-form-field><mat-label>状态</mat-label><mat-select [(ngModel)]="activeFilter" (selectionChange)="load()"><mat-option value="">全部</mat-option><mat-option value="true">启用</mat-option><mat-option value="false">停用</mat-option></mat-select></mat-form-field><button mat-flat-button color="primary" [routerLink]="['/geofences', 'new']">新建围栏</button></div><div class="table-wrap"><table><thead><tr><th>名称</th><th>描述</th><th>绑定车辆</th><th>越界车辆</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody><tr *ngFor="let g of geofences"><td><a [routerLink]="['/geofences', g.id]">{{ g.name }}</a></td><td>{{ g.description || '-' }}</td><td>{{ g.vehicle_details?.length || 0 }}</td><td><span class="warn" *ngIf="g.is_outside_count">{{ g.is_outside_count }}</span><span *ngIf="!g.is_outside_count">0</span></td><td><span class="tag" [class.on]="g.is_active">{{ g.is_active ? '启用' : '停用' }}</span></td><td>{{ g.created_at | slice:0:10 }}</td><td><button mat-button (click)="toggle(g)">启停</button><button mat-button color="warn" (click)="remove(g)">删除</button></td></tr></tbody></table></div></section>`,
  styles: [`.tag{display:inline-flex;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:#ecefec;color:#5f6f67}.tag.on{background:#e4f4eb;color:#0e7c59}.warn{color:#b33b2e;font-weight:700}`]
})
export class GeofenceListComponent implements OnInit {
  geofences: Geofence[] = [];
  activeFilter = '';
  constructor(private api: ApiService, private snack: MatSnackBar) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    const f: any = {};
    if (this.activeFilter) f.is_active = this.activeFilter;
    this.api.listGeofences(f).subscribe(v => this.geofences = v);
  }
  toggle(g: Geofence): void { this.api.toggleGeofenceActive(g.id).subscribe({ next: () => this.load(), error: e => this.snack.open(e.error?.detail || '操作失败', '关闭') }); }
  remove(g: Geofence): void {
    if (!confirm(`确认删除围栏「${g.name}」？`)) return;
    this.api.deleteGeofence(g.id).subscribe({ next: () => { this.load(); this.snack.open('已删除', '关闭'); }, error: e => this.snack.open(e.error?.detail || '删除失败', '关闭') });
  }
}
