import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { AccountAddressComponent} from './account-address.component';

const routes = [
    {
        path     : 'pages/auth/account-address',
        component: AccountAddressComponent
    }
];

@NgModule({
    declarations: [
        AccountAddressComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class AccountAddressModule
{

}
