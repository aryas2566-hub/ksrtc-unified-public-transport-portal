import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FoodRoutingModule } from './food-routing.module';
import { FoodMenuComponent } from './food-menu/food-menu.component';
import { FormsModule } from '@angular/forms';

@NgModule({
    declarations: [
        FoodMenuComponent
    ],
    imports: [
        CommonModule,
        FoodRoutingModule,
        FormsModule
    ]
})
export class FoodModule { }
