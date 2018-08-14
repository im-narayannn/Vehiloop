import { MaterialModule } from './../../modules/material.module';
import { LeafletCustomComponent } from './leaflet-map.component';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';


@NgModule({
  declarations: [
    LeafletCustomComponent
  ],
  imports: [
    CommonModule,
    MaterialModule
  ],
  exports: [LeafletCustomComponent],
  bootstrap: [LeafletCustomComponent]
})
export class CustomLeafletModule { }
