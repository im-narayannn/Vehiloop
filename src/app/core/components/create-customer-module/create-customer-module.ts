import { SharedModule } from './../../modules/shared.module';
import { MaterialModule } from './../../modules/material.module';
import { OutletComponent } from './../../../main/content/side-components/outlets-new/outlet-basic-info/outlet/outlet.component';
import { OutletFormDialogComponent } from './../../../main/content/side-components/outlets-new/outlet-form/outlet-form.component';

import { NgModule  } from '@angular/core';
import { CommonModule } from '../../../../../node_modules/@angular/common';
import { FormsModule, ReactiveFormsModule } from '../../../../../node_modules/@angular/forms';
@NgModule({
    imports:[SharedModule],
    declarations   : [
        OutletFormDialogComponent,
        OutletComponent
    ],
    exports:[
        OutletFormDialogComponent,
        OutletComponent
    ]
})
export class OutletCreateModule
{

}
