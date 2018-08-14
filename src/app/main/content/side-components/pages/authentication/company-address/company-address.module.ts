import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { CompanyAddressComponent} from './company-address.component';

const routes = [
    {
        path     : 'pages/auth/company-address',
        component: CompanyAddressComponent
    }
];

@NgModule({
    declarations: [
        CompanyAddressComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class CompanyAddressModule
{

}
