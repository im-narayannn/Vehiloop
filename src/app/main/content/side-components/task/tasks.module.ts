import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { SharedModule } from '../../../../core/modules/shared.module';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';
import { TasksComponent } from './tasks/tasks.component';
import { TasksService } from './tasks/tasks.service';
import { TaskComponent } from './task/task.component';
import { TaskService } from './task/task.service';
import { AgmCoreModule } from '@agm/core';

const routes: Routes = [
    {
        path     : 'xyloop/tasks',
        component: TasksComponent,
        resolve  : {
            data: TasksService
        }
    },
    {
        path     : 'xyloop/tasks/:id',
        component: TaskComponent,
        resolve  : {
            data: TaskService
        }
    },
    {
        path     : 'xyloop/tasks/:new',
        component: TaskComponent,
        resolve  : {
            data: TaskService
        }
    },
    {
        path     : 'xyloop/tasks/getTaskByAssigner/:id',
        component: TasksComponent,
        resolve  : {
            data: TasksService
        }
    },
    {
        path     : 'xyloop/task/getTaskByUserId/:userId',
        component: TaskComponent,
        resolve  : {
            data: TaskService
        }
    }

];

@NgModule({
    imports     : [
        SharedModule,
        RouterModule.forChild(routes),
        FuseWidgetModule,
        NgxChartsModule
    ],
    declarations: [
        TasksComponent,
        TaskComponent
    ],
    providers   : [
        TasksService,
        TaskService
    ]
})
export class TasksModule
{
}
