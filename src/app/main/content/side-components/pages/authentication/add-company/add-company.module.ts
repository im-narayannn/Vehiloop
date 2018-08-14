import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';
import {AddCompany} from './add-company.component';

const routes = [
    {
        path     : 'pages/auth/add-company',
        component: AddCompany
    }
];

@NgModule({
    declarations: [
        AddCompany
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class AddCompanyModule
{

}
