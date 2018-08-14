import { BinosReportsComponents } from './binos/binos-reports.component';
import { DashboardModule } from '../dashboard/dashboard.module';
import { BinosReportsService } from './binos/binos-reports.service';


import { CdkTableModule } from '@angular/cdk/table';

import { MatButtonModule, MatCheckboxModule, MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatMenuModule, MatRippleModule, MatSidenavModule, MatTableModule, MatToolbarModule } from '@angular/material';

import { MaterialModule } from '../../../../core/modules/material.module';
import { FuseConfirmDialogComponent } from '../../../../core/components/confirm-dialog/confirm-dialog.component';

// import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';

import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../core/modules/shared.module';
import { RouterModule, Routes } from '@angular/router';

import { ScrollToModule } from 'ng2-scroll-to-el';
//import { ChartsModule } from 'ng2-charts';
import { ChartsModule } from 'ng2-charts/ng2-charts';
import { TaskReportsComponents } from './task/task-reports.component';
import { TaskReportsService } from './task/task-reports.service';

const routes: Routes = [
    {
        path     : 'binos',
        component: BinosReportsComponents,
        resolve  : {
            data: BinosReportsService
        }
    },
    {
        path     : 'task',
        component: TaskReportsComponents,
        resolve  : {
            data: TaskReportsService
        }
    }

];
@NgModule({
    imports        : [
        SharedModule,
        RouterModule.forChild(routes),
        FuseWidgetModule,
      //  NgxChartsModule,
        ScrollToModule.forRoot(),
        ChartsModule
        // AccountFormModule
    ],
    declarations   : [
        BinosReportsComponents,
        TaskReportsComponents
    ],
    providers      : [
        BinosReportsService,
        TaskReportsService
    ]
})
export class ReportsModule
{
    
}
