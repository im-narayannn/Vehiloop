import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import {CompanySearchComponent} from './company-search.component';

const routes = [
    {
        path     : 'pages/auth/company-search',
        component: CompanySearchComponent
    }
];

@NgModule({
    declarations: [
        CompanySearchComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class CompanySearchModule
{

}
