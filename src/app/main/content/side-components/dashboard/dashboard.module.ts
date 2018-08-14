import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../core/modules/shared.module';
import { FuseDemoModule } from '../../../../core/components/demo/demo.module';
import {BinosComponent} from './binos/binos.component';
import {BinosService} from './binos/binos.service';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { MaterialModule } from '../../../../core/modules/material.module';
const routes: Routes = [
    {
        path     : 'xyloop/home',
        component: BinosComponent,
        resolve  : {
            data : BinosService
        }
    }
];
@NgModule({
    imports     : [
        MaterialModule,
        SharedModule,
        RouterModule.forChild(routes),
        FuseDemoModule,
        FuseWidgetModule,
        NgxChartsModule
    ],
    declarations: [
        BinosComponent
    ],
    providers:[
      BinosService
    ]
})
export class DashboardModule
{
}
