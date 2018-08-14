import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import {CompanyDetailComponent} from './company-detail.component';
import {CompanySearchComponent} from './company-search-dialog/company-search.component';

const routes = [
    {
        path     : 'pages/auth/company-detail',
        component: CompanyDetailComponent
    }
];

@NgModule({
    declarations: [
        CompanyDetailComponent,
        CompanySearchComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ],
    entryComponents:[
      CompanySearchComponent
    ]
})

export class CompanyDetailModule
{

}
