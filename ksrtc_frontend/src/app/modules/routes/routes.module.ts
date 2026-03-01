import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RoutesListComponent } from './routes-list/routes-list.component';
import { RoutesRoutingModule } from './routes-routing.module';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    RoutesListComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RoutesRoutingModule
  ]
})
export class RoutesModule { }
