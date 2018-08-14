import { ChatViewComponent } from './todo-details/chat-view/chat-view.component';
import { MultiTaskUploadComponent } from './sidenavs/main/multiple-task-upload/mutil-task-upload.component';
import { NgModule , CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedModule } from '../../../../core/modules/shared.module';
import { RouterModule, Routes } from '@angular/router';
import { FuseTodoComponent } from './todo.component';
import { TodoService } from './todo.service';
import { FuseTodoMainSidenavComponent } from './sidenavs/main/main-sidenav.component';
import { FuseTodoListItemComponent } from './todo-list/todo-list-item/todo-list-item.component';
import { FuseTodoListComponent } from './todo-list/todo-list.component';
import { FuseTodoDetailsComponent } from './todo-details/todo-details.component';
import {HttpRestClientService} from '../../../../core/security/http-client.service';
import {SessionHelperService} from '../../../../core/security/session-helper.service';
import {InnerTaskComponent} from './todo-details/inner-task/inner-task.component';
import {InnerTaskService} from './todo-details/inner-task/inner-task.service';
import {DpDatePickerModule} from 'ng2-date-picker';
import { MaterialModule } from '../../../../core/modules/material.module';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from 'ng-pick-datetime';
import {AutoCompleteModule} from 'primeng/autocomplete';
import {GalleriaModule} from 'primeng/galleria';


const routes: Routes = [
    {
        path     : '',
        component: FuseTodoComponent,
        resolve  : {
            data: TodoService
        }
    }
];
@NgModule({
    imports     : [
        SharedModule,
        RouterModule.forChild(routes),
        DpDatePickerModule,
        OwlDateTimeModule,
        OwlNativeDateTimeModule,
        MaterialModule,
        AutoCompleteModule,
        GalleriaModule
    ],
    declarations: [
        FuseTodoComponent,
        FuseTodoMainSidenavComponent,
        FuseTodoListItemComponent,
        FuseTodoListComponent,
        FuseTodoDetailsComponent,
        InnerTaskComponent,
        MultiTaskUploadComponent,
        ChatViewComponent
    ],

    schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
    providers   : [
        TodoService,InnerTaskService
    ],
    entryComponents : [MultiTaskUploadComponent]
})
export class FuseTodoModule
{
}
