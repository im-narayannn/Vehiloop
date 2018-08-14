import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { PlanAndModuleComponent} from './plan-and-modules.component';
import {PlanDialogComponent} from './plan-dialog/plan-dialog.component';
import {PlanAndModulesService} from './plan-and-modules.service';

const routes = [
    {
        path     : 'pages/auth/add-module',
        component: PlanAndModuleComponent,
        resolve  : {
            data: PlanAndModulesService
        }
    }
];
@NgModule({
    declarations: [
        PlanAndModuleComponent,
        PlanDialogComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ],
    providers :[
      PlanAndModulesService
    ],
    entryComponents:[
      PlanDialogComponent
    ]
})

export class PlanAndModulesModule
{

}
