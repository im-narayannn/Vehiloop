import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { FuseOTPComponent } from './otp.component';
import { SimpleTimer } from 'ng2-simple-timer';

const routes = [
    {
        path     : 'pages/auth/otp-verification',
        component: FuseOTPComponent
    }
];

@NgModule({
    declarations: [
        FuseOTPComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ],
    providers:[SimpleTimer]
})

export class OTPModule
{

}
