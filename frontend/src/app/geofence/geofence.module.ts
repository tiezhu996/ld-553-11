import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../shared/shared.module';
import { GeofenceListComponent } from './geofence-list/geofence-list.component';
import { GeofenceFormComponent } from './geofence-form/geofence-form.component';
import { GeofenceDetailComponent } from './geofence-detail/geofence-detail.component';

@NgModule({
  declarations: [GeofenceListComponent, GeofenceFormComponent, GeofenceDetailComponent],
  imports: [SharedModule, MatCheckboxModule, MatIconModule, RouterModule.forChild([
    { path: '', component: GeofenceListComponent },
    { path: 'new', component: GeofenceFormComponent },
    { path: ':id/edit', component: GeofenceFormComponent },
    { path: ':id', component: GeofenceDetailComponent }
  ])]
})
export class GeofenceModule {}
