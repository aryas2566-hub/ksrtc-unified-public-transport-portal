import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComplaintRoutingModule } from './complaint-routing.module';
import { ComplaintBoxComponent } from './complaint-box/complaint-box.component';

@NgModule({
    declarations: [
        ComplaintBoxComponent
    ],
    imports: [
        CommonModule,
        ComplaintRoutingModule,
        FormsModule
    ]
})
export class ComplaintModule { }
