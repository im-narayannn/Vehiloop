import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { SharedModule } from '../../../../core/modules/shared.module';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';
import { OutletsComponent } from './outlets/outlets.component';
import { OutletsService } from './outlets/outlets.service';
import { OutletComponent } from './outlet/outlet.component';
import { OutletService } from './outlet/outlet.service';
import { AgmCoreModule } from '@agm/core';
import {OutletAddressModule} from '../pages/authentication/outlet-address-dialog/account-address.module';

const routes: Routes = [
    {
        path     : 'xyloop/outlets',
        component: OutletsComponent,
        resolve  : {
            data: OutletsService
        }
    },
    {
        path     : 'xyloop/outlets/:id',
        component: OutletComponent,
        resolve  : {
            data: OutletService
        }
    },
    {
        path     : 'xyloop/outlets/:new',
        component: OutletComponent,
        resolve  : {
            data: OutletService
        }
    },
    {
        path     : 'xyloop/outlets/:id/:handle',
        component: OutletComponent,
        resolve  : {
            data: OutletService
        }
    }
];
@NgModule({
    imports : [
        SharedModule,
        RouterModule.forChild(routes),
        FuseWidgetModule,
        NgxChartsModule,
        OutletAddressModule
    ],
    declarations: [
        OutletsComponent,
        OutletComponent
    ],
    // entryComponents:[
    //   OutletAddressComponent
    // ],
    providers   : [
        OutletsService,
        OutletService
    ]
})
export class OutletsModule
{
}
