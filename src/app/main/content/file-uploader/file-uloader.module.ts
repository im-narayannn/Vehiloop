import { XyFileUploadComponent } from './file-uploader.component';
import { CdkTableModule } from '@angular/cdk/table';

import { MatButtonModule, MatCheckboxModule, MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatMenuModule, MatRippleModule, MatSidenavModule, MatTableModule, MatToolbarModule } from '@angular/material';

import { MaterialModule } from '../../../core/modules/material.module';
import { FuseConfirmDialogComponent } from '../../../core/components/confirm-dialog/confirm-dialog.component';

import { NgModule,CUSTOM_ELEMENTS_SCHEMA  } from '@angular/core';
import { SharedModule } from '../../../core/modules/shared.module';
import { FileUploadModule } from 'ng2-file-upload';

@NgModule({
    imports        : [
        SharedModule,
        MaterialModule,
        FileUploadModule
    ],
    declarations   : [
        XyFileUploadComponent
    ],
    exports:[XyFileUploadComponent]
})
export class XyFileUploadModule
{
}
