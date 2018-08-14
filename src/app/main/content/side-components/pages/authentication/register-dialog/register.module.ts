import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';
import { FuseRegisterComponent } from './register.component';
import {MatDialogModule,MatDialog,MatDialogRef} from '@angular/material/dialog'

@NgModule({
    declarations: [
        FuseRegisterComponent
    ],
    exports:[
      FuseRegisterComponent
    ],
    imports     : [
        MatDialogModule,
        SharedModule
    ]
})

export class RegisterDialogModule
{

}
