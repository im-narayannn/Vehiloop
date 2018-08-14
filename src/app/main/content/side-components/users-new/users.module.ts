import { XyFileUploadModule } from '../../file-uploader/file-uloader.module';
import { CdkTableModule } from '@angular/cdk/table';

import { MatButtonModule, MatCheckboxModule, MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatMenuModule, MatRippleModule, MatSidenavModule, MatTableModule, MatToolbarModule } from '@angular/material';

import { MaterialModule } from '../../../../core/modules/material.module';
import { FuseConfirmDialogComponent } from '../../../../core/components/confirm-dialog/confirm-dialog.component';

import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../core/modules/shared.module';
import { RouterModule, Routes } from '@angular/router';
import { FuseContactsMainSidenavComponent } from './sidenavs/main/main.component';
import { UsersComponent } from './users.component';
import { UsersService } from './users.service';
import { UserListComponent } from './user-list/user-list.component';
import { FuseContactsSelectedBarComponent } from './selected-bar/selected-bar.component';
import { UserCreateEditFormDialogComponent } from './user-form/user-form.component';
import {RegisterDialogModule } from '../pages/authentication/register-dialog/register.module';
import {AccountFormModule} from '../pages/authentication/account-form/account-form.module';
import { AngularMultiSelectModule } from 'angular2-multiselect-dropdown/angular2-multiselect-dropdown';
import {MultiSelectModule} from 'primeng/multiselect';
import {PickListModule} from 'primeng/picklist';


const routes: Routes = [
    {
        path     : '',
        component: UsersComponent,
        resolve  : {
            contacts: UsersService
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
        MultiSelectModule,
        PickListModule
    ],
    declarations   : [
        UsersComponent,
        UserListComponent,
        FuseContactsSelectedBarComponent,
        FuseContactsMainSidenavComponent,
        UserCreateEditFormDialogComponent
    ],
    providers      : [
        UsersService
    ],
    entryComponents: [UserCreateEditFormDialogComponent]
})
export class UsersNewModule
{
}
