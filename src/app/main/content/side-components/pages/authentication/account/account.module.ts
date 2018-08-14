import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { AccountDetailComponent} from './account.component';

const routes = [
    {
        path     : 'pages/auth/account-detail',
        component: AccountDetailComponent
    }
];

@NgModule({
    declarations: [
        AccountDetailComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class AccountModule
{

}
