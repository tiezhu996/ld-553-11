import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GeofencePolygon } from '../../shared/components/map-container/map-container.component';
import { Geofence } from '../../shared/models/geofence.model';
import { ApiService } from '../../shared/services/api.service';

@Component({ standalone: false,
  template: `<section class="page"><h1>{{ editingId ? '编辑围栏' : '新建围栏' }}</h1><div class="grid form-grid"><section class="panel"><mat-form-field appearance="outline"><mat-label>围栏名称</mat-label><input matInput [(ngModel)]="form.name" placeholder="如：内环运营区"></mat-form-field><mat-form-field appearance="outline"><mat-label>描述</mat-label><textarea matInput rows="3" [(ngModel)]="form.description" placeholder="选填"></textarea></mat-form-field><section class="hint"><h4>顶点坐标</h4><p>在右侧地图上依次点击添加多边形顶点，至少 3 个点。也可手动输入经纬度（lng, lat）。</p><div class="coords"><div *ngFor="let c of coords; let i = index" class="coord"><span>{{ i + 1 }}.</span><input type="number" step="0.0000001" [(ngModel)]="c[0]" (input)="sync()"><input type="number" step="0.0000001" [(ngModel)]="c[1]" (input)="sync()"><button mat-icon-button color="warn" (click)="removePoint(i)"><mat-icon>close</mat-icon></button></div></div><div class="row"><button mat-button (click)="addPoint()">新增顶点</button><button mat-button color="warn" (click)="clearPoints()">清空</button></div></section><section class="row"><mat-checkbox [(ngModel)]="form.is_active">启用该围栏</mat-checkbox></section><section class="row"><button mat-flat-button color="primary" (click)="save()" [disabled]="!canSave">保存</button><button mat-button [routerLink]="['/geofences']">取消</button></section></section><section class="panel map-panel"><h3>地图绘制</h3><p class="muted">点击地图添加顶点；至少 3 个顶点构成一个多边形围栏。</p><div class="draw-host" #host><div *ngIf="fallback" class="fallback"><strong>地图未加载</strong><p>请使用左侧表单手动输入顶点坐标。</p></div></div></section></div></section>`,
  styles: [`.form-grid{grid-template-columns:1fr 1fr}.map-panel .draw-host{height:540px;margin-top:10px;border:1px dashed #b9c6bc;border-radius:6px;background:#eaf0e7;position:relative;overflow:hidden}.coord{display:flex;gap:6px;align-items:center;margin:6px 0}.coord input{width:150px;padding:6px}.hint{border-top:1px solid #e5ece5;padding-top:12px;margin-top:6px}.hint h4{margin:0 0 6px}.row{display:flex;gap:10px;align-items:center;margin-top:12px}.muted{color:#5f6f67;margin:4px 0 10px}.fallback{padding:20px}`]
})
export class GeofenceFormComponent implements OnInit {
  editingId?: number;
  form: Partial<Geofence> = { name: '', description: '', is_active: true };
  coords: Array<[number, number]> = [];
  fallback = false;
  private map: any = null;
  private polygon: any = null;
  private markerListeners: any[] = [];
  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {}
  get canSave(): boolean { return !!this.form.name && this.coords.length >= 3; }
  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.editingId = Number(id);
      this.api.getGeofence(this.editingId).subscribe(g => {
        this.form = { name: g.name, description: g.description, is_active: g.is_active };
        this.coords = g.coordinates.map(c => [c[0], c[1]] as [number, number]);
        this.initMap();
      });
    } else {
      this.coords = [[121.47, 31.23], [121.50, 31.23], [121.50, 31.25], [121.47, 31.25]];
      this.initMap();
    }
  }
  addPoint(): void { this.coords.push([121.47, 31.23]); this.sync(); }
  removePoint(i: number): void { this.coords.splice(i, 1); this.sync(); }
  clearPoints(): void { this.coords = []; this.sync(); }
  sync(): void { this.renderPolygon(); }
  private async initMap(): Promise<void> {
    try {
      await (window as any).__mapLoader?.();
      const AMapRef = (window as any).AMap;
      if (!AMapRef) { this.fallback = true; return; }
      const host = document.querySelector('.draw-host') as HTMLElement;
      if (!host) { this.fallback = true; return; }
      this.map = new AMapRef.Map(host, { zoom: 12, center: [121.4737, 31.2304] });
      this.map.on('click', (e: any) => {
        this.coords.push([Number(e.lnglat.getLng().toFixed(6)), Number(e.lnglat.getLat().toFixed(6))]);
        this.sync();
      });
      this.renderPolygon();
    } catch {
      this.fallback = true;
    }
  }
  private renderPolygon(): void {
    const AMapRef = (window as any).AMap;
    if (!AMapRef || !this.map) return;
    if (this.polygon) { this.polygon.setMap(null); this.polygon = null; }
    this.markerListeners.forEach(m => m.setMap && m.setMap(null));
    this.markerListeners = [];
    if (this.coords.length > 0) {
      this.polygon = new AMapRef.Polygon({
        map: this.map,
        path: this.coords,
        strokeColor: '#275d9f', strokeWeight: 3, strokeOpacity: 0.8,
        fillColor: '#5b9bd5', fillOpacity: 0.22
      });
      this.coords.forEach((c, i) => {
        const marker = new AMapRef.Marker({
          map: this.map, position: c,
          content: `<div style="background:#b33b2e;color:#fff;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px">${i + 1}</div>`,
          draggable: true, offset: new AMapRef.Pixel(-10, -10)
        });
        marker.on('dragend', (e: any) => {
          this.coords[i] = [Number(e.lnglat.getLng().toFixed(6)), Number(e.lnglat.getLat().toFixed(6))];
          this.sync();
        });
        this.markerListeners.push(marker);
      });
    }
  }
  save(): void {
    if (!this.canSave) return;
    const payload: any = { name: this.form.name, description: this.form.description || '', is_active: !!this.form.is_active, coordinates: this.coords.map(c => [Number(c[0]), Number(c[1])]) };
    const req = this.editingId ? this.api.updateGeofence(this.editingId, payload) : this.api.createGeofence(payload);
    req.subscribe({ next: () => { this.snack.open('保存成功', '关闭'); this.router.navigate(['/geofences']); }, error: e => this.snack.open(e.error?.detail || '保存失败', '关闭') });
  }
}
