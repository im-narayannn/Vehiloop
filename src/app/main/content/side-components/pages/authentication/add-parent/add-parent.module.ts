import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import {AddParentComponent} from './add-parent.component';

const routes = [
    {
        path     : 'pages/auth/add-parent',
        component: AddParentComponent
    }
];

@NgModule({
    declarations: [
        AddParentComponent
    ],
    imports     : [
        SharedModule,
        RouterModule.forChild(routes)
    ]
})

export class AddParentModule
{

}
