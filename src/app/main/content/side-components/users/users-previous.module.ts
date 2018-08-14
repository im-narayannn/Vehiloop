import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { SharedModule } from '../../../../core/modules/shared.module';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';
import { UsersComponent } from './users/users.component';
import { UsersService } from './users/users.service';
import { UserComponent } from './user/user.component';
import { UserService } from './user/user.service';
import { AgmCoreModule } from '@agm/core';
import {RegisterDialogModule} from '../pages/authentication/register-dialog/register.module';
import {FuseRegisterComponent} from '../pages/authentication/register-dialog/register.component';
import {AccountModule} from '../pages/authentication/account/account.module';
import {AccountDetailService} from '../pages/authentication/account/account.service';


const routes: Routes = [
    {
        path     : 'xyloop/users_previous',
        component: UsersComponent,
        resolve  : {
            data: UsersService
        }
    },
    {
        path     : 'xyloop/users_previous/:id',
        component: UserComponent,
        resolve  : {
            data: UserService
        }
    },
    {
        path     : 'xyloop/users_previous/:id/:handle',
        component: UserComponent,
        resolve  : {
            data: UserService
        }
    }

];

@NgModule({
    imports     : [
        SharedModule,
        RouterModule.forChild(routes),
        FuseWidgetModule,
        NgxChartsModule,
        RegisterDialogModule,
        AccountModule
    ],
    declarations: [
        UsersComponent,
        UserComponent
    ],
    providers   : [
        UsersService,
        UserService,
        AccountDetailService
    ],
    entryComponents :[
      FuseRegisterComponent
    ]
})
export class UsersPreviousModule
{
}
