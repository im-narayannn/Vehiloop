import { HttpClientModule } from '@angular/common/http';
import { MaterialModule } from '../../../core/modules/material.module';
import { NgModule } from "@angular/core";

import {XyAngularImageUploaderComponent} from './xy-angular-image-uploader.component';
import { CommonModule } from '@angular/common';

@NgModule({
    imports:[
        MaterialModule,
        HttpClientModule,
        CommonModule
    ],
    declarations:[XyAngularImageUploaderComponent],
    exports:[XyAngularImageUploaderComponent]
})
export class XyAngularImageUploaderModule{}