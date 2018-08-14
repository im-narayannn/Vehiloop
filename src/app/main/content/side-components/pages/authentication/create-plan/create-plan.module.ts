import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import {CreatePlanComponent} from './create-plan.component';

const routes = [
    {
        path     : 'pages/auth/create-plan',
        component: CreatePlanComponent
    }
];

@NgModule({
    declarations: [
        CreatePlanComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class CreatePlanModule
{

}
