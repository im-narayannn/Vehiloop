import { NgModule } from '@angular/core';

import { LoginModule } from './authentication/login/login.module';
import { RegisterModule } from './authentication/register/register.module';
import { ForgotPasswordModule } from './authentication/forgot-password/forgot-password.module';
import { ResetPasswordModule } from './authentication/reset-password/reset-password.module';
import { LockModule } from './authentication/lock/lock.module';
import { MailConfirmModule } from './authentication/mail-confirm/mail-confirm.module';
import { Error404Module } from './errors/404/error-404.module';
import { Error500Module } from './errors/500/error-500.module';
import { MaintenanceModule } from './maintenance/maintenence.module';
import { SearchModule } from './search/search.module';
import {OTPModule} from './authentication/otp/otp.module';
import {SessionHelperService} from '../../../../core/security/session-helper.service';
import {AccountModule} from './authentication/account/account.module';
import {AddParentModule} from './authentication/add-parent/add-parent.module';
import {AccountAddressModule} from './authentication/account-address/account-address.module';
import {AddCompanyModule} from './authentication/add-company/add-company.module'
import {CompanyAddressModule} from './authentication/company-address/company-address.module';
// import {CompanySearchModule} from './authentication/company-search/company-search.module';
import {CompanyDetailModule} from './authentication/company-detail/company-detail.module';
import {CustomImageUploadModule} from './authentication/custom-image-upload/custom-image-upload.module';
import {PlanAndModulesModule} from './authentication/plan-and-module/plan-and-modules.module';
import {CreatePlanModule} from './authentication/create-plan/create-plan.module';
import {RegisterDialogModule} from './authentication/register-dialog/register.module';
import {OutletAddressModule} from './authentication/outlet-address-dialog/account-address.module';
import {AccountFormModule} from './authentication/account-form/account-form.module';

@NgModule({
    imports: [
        // Auth
        CreatePlanModule,
        PlanAndModulesModule,
        CustomImageUploadModule,
        LoginModule,
        RegisterModule,
        ForgotPasswordModule,
        ResetPasswordModule,
        LockModule,
        MailConfirmModule,
        // Coming-soon
        RegisterDialogModule,
        // Errors
        Error404Module,
        Error500Module,
        OutletAddressModule,
        AccountFormModule,
        // Invoices

        // Maintenance
        MaintenanceModule,

        // Search
        SearchModule,

        //otp module
        OTPModule,

        AccountModule,

        AddParentModule,

        AccountAddressModule,

        AddCompanyModule,

        CompanyAddressModule,

        CompanyDetailModule
    ],
    providers:[SessionHelperService]
})
export class PagesModule
{
}
