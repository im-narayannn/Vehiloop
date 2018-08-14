import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { CustomImageUploadComponent } from './custom-image-upload.component';
import {ImageUploadModule} from 'angular2-image-upload';



@NgModule({
    declarations: [
        CustomImageUploadComponent
    ],
    imports     : [
        ImageUploadModule.forRoot(),
        SharedModule
    ],
    exports:[CustomImageUploadComponent]
})

export class CustomImageUploadModule
{

}
