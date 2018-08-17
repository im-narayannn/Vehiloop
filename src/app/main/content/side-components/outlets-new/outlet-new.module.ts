import { OutletCreateModule } from './../../../../core/components/create-customer-module/create-customer-module';

import { CustomLeafletModule } from '../../../../core/components/leaflet-component/leaflet-map.module';
import { XyFileUploadModule } from '../../file-uploader/file-uloader.module';
import { CdkTableModule } from '@angular/cdk/table';

import { MatButtonModule, MatCheckboxModule, MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatMenuModule, MatRippleModule, MatSidenavModule, MatTableModule, MatToolbarModule } from '@angular/material';

import { MaterialModule } from '../../../../core/modules/material.module';
import { FuseConfirmDialogComponent } from '../../../../core/components/confirm-dialog/confirm-dialog.component';

import { NgModule,CUSTOM_ELEMENTS_SCHEMA  } from '@angular/core';
import { SharedModule } from '../../../../core/modules/shared.module';
import { RouterModule, Routes } from '@angular/router';
import { OutletMainSidenavComponent } from './sidenavs/main/outlet-sidenav.component';
import { OutletNewComponent } from './outlet-new.component';
import { OutletNewService } from './outlet-new.service';
import { OutletNewListComponent } from './outlet-list/outlet-list.component';
import { OutletsSelectedBarComponent } from './selected-bar/outlet-selected-bar.component';
import { OutletFormDialogComponent } from './outlet-form/outlet-form.component';
import {RegisterDialogModule } from '../pages/authentication/register-dialog/register.module';
import {AccountFormModule} from '../pages/authentication/account-form/account-form.module';
import { OutletComponent } from './outlet-basic-info/outlet/outlet.component';
import { AngularMultiSelectModule } from 'angular2-multiselect-dropdown/angular2-multiselect-dropdown';
import { OutletService } from './outlet-basic-info/outlet/outlet.service';
import {LeafletChooseLocationDialog} from '../../../../core/components/leaflet-choose-location-dialog/leaflet-outlet-dialog.component';


const routes: Routes = [
    {
        path     : '',
        component: OutletNewComponent,
        resolve  : {
            data: OutletNewService
        }
    }
];
@NgModule({
    imports        : [
        SharedModule,
        RouterModule.forChild(routes),
        RegisterDialogModule,
        AccountFormModule,
        AngularMultiSelectModule,
        XyFileUploadModule,
        CustomLeafletModule,
        OutletCreateModule
        // Location API AIzaSyBHKlw3xl89o47STmTgjk9-XYza9yAk-K0
    ],
    declarations   : [
        OutletNewComponent,
        OutletNewListComponent,
        OutletsSelectedBarComponent,
        OutletMainSidenavComponent,
        LeafletChooseLocationDialog
    ],
    providers      : [
        OutletNewService,OutletService
    ],
    schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
    entryComponents: [LeafletChooseLocationDialog,OutletFormDialogComponent]
})
export class OutletsNewModule
{
}
