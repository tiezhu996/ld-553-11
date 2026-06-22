import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { MapService } from '../../services/map.service';

export interface MapMarker { lng: number; lat: number; label: string; status?: string; kind?: 'vehicle' | 'pile'; outOfGeofence?: boolean; }
export interface GeofencePolygon { id?: number; name?: string; coordinates: Array<[number, number]>; color?: string; }

@Component({ standalone: false,
  selector: 'app-map-container',
  template: `<div class="map-host" #host><div *ngIf="fallback" class="fallback"><strong>TransitHub 地图</strong><span>高德地图 Key 未配置或网络不可用，显示坐标清单。</span><p *ngFor="let marker of markers">{{ marker.label }} · {{ marker.lng }}, {{ marker.lat }}<span *ngIf="marker.outOfGeofence" class="warn"> [越界]</span></p><p *ngFor="let poly of polygons" class="poly">围栏：{{ poly.name || '未命名' }} · 顶点数：{{ poly.coordinates.length }}</p></div></div>`,
  styles: [`.map-host{height:100%;min-height:420px;border:1px solid #d8e0d6;border-radius:8px;overflow:hidden;background:#eaf0e7}.fallback{padding:22px;color:#12201b}.fallback span{display:block;margin:8px 0 14px;color:#5f6f67}.fallback .warn{color:#b33b2e;font-weight:700}.fallback .poly{color:#275d9f}`]
})
export class MapContainerComponent implements AfterViewInit, OnChanges {
  @Input() markers: MapMarker[] = [];
  @Input() polygons: GeofencePolygon[] = [];
  @Input() path: Array<[number, number]> = [];
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;
  fallback = false;
  private mapInstance: any = null;
  private drawnMarkers: any[] = [];
  private drawnPolygons: any[] = [];
  constructor(private mapService: MapService) {}
  async ngAfterViewInit(): Promise<void> {
    try {
      await this.mapService.load();
      this.mapInstance = this.mapService.createMap(this.host.nativeElement);
      this.render();
    } catch {
      this.fallback = true;
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['markers'] || changes['polygons']) && this.mapInstance) {
      this.render();
    }
  }
  private render(): void {
    const AMapRef = (window as any).AMap;
    if (!AMapRef || !this.mapInstance) return;
    this.drawnMarkers.forEach(m => m.setMap(null));
    this.drawnPolygons.forEach(p => p.setMap(null));
    this.drawnMarkers = [];
    this.drawnPolygons = [];
    this.polygons.forEach(poly => {
      const polygon = new AMapRef.Polygon({
        map: this.mapInstance,
        path: poly.coordinates,
        strokeColor: poly.color || '#275d9f',
        strokeWeight: 3,
        strokeOpacity: 0.8,
        fillColor: poly.color || '#5b9bd5',
        fillOpacity: 0.18
      });
      this.drawnPolygons.push(polygon);
    });
    this.markers.forEach(marker => {
      const outOf = marker.outOfGeofence;
      const content = `<div style="padding:2px 6px;border-radius:4px;background:${outOf ? '#b33b2e' : (marker.kind === 'pile' ? '#275d9f' : '#0e7c59')};color:#fff;font-size:12px;font-weight:700;border:2px solid ${outOf ? '#7a1e14' : '#fff'};box-shadow:0 1px 3px rgba(0,0,0,.2)">${marker.label}${outOf ? ' ⚠' : ''}</div>`;
      const m = new AMapRef.Marker({ map: this.mapInstance, position: [marker.lng, marker.lat], content, offset: new AMapRef.Pixel(-20, -14) });
      this.drawnMarkers.push(m);
    });
    if (this.path.length) new AMapRef.Polyline({ map: this.mapInstance, path: this.path, strokeColor: '#0e7c59', strokeWeight: 5 });
  }
}
