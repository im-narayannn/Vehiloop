import { CommonService } from './core/services/common.service';
import { BinosService } from './main/content/side-components/dashboard/binos/binos.service';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import 'hammerjs';
import { SharedModule } from './core/modules/shared.module';
import { AppComponent } from './app.component';
import { FuseMainModule } from './main/main.module';
import { FuseSplashScreenService } from './core/services/splash-screen.service';
import { FuseConfigService } from './core/services/config.service';
import { FuseNavigationService } from './core/components/navigation/navigation.service';
import { TranslateModule } from '@ngx-translate/core';



import {LocalStorageModule} from 'angular-2-local-storage';

import {AuthenticationGuard,AuthorizationGaurd } from './core/security/auth.guard';
import {HttpRestClientService} from './core/security/http-client.service';
import {HasAllPermissionsDirective,HasAnyPermissionsDirective} from './core/security/permission.directives';
import {APP_ROUTE_PROVIDER} from './app.routes';

import {PagesModule} from './main/content/side-components/pages/pages.module';

// import {OutletsNewModule} from '../app/main/content/side-components/outlets-new/outlet-new.module';
// import {FuseTodoModule} from '../app/main/content/side-components/todo/todo.module';

// import {OutletsModule} from '../app/main/content/side-components/outlets/outlets.module';
// import {TasksModule} from '../app/main/content/side-components/task/tasks.module';
// import {UsersNewModule} from '../app/main/content/side-components/users-new/users.module';
 import {DashboardModule} from './main/content/side-components/dashboard/dashboard.module'
// import {OrderTakingModule}     from '../app/main/content/side-components/order-taking/ordertaking.module';    
// import { ReportsModule } from './main/content/side-components/reports/reports.module';

import { HashLocationStrategy, LocationStrategy } from '@angular/common';



@NgModule({
    declarations: [
        AppComponent,
        HasAllPermissionsDirective,
        HasAnyPermissionsDirective,
    ],
    imports     : [

       // OrderTakingModule,
        //FuseTodoModule,
        // OutletsNewModule,
        // UsersNewModule,
        DashboardModule,
        // OutletsModule,
        // TasksModule,
        // ReportsModule,
        BrowserModule,
        HttpClientModule,
        BrowserAnimationsModule,
        APP_ROUTE_PROVIDER,
       
        SharedModule,
        TranslateModule.forRoot(),
        LocalStorageModule.withConfig({
            prefix: 'xyloop-app',
            storageType: 'localStorage'
        }),
       
        // FuseSampleModule,
        FuseMainModule,
        PagesModule
    ],
    providers   : [
        FuseSplashScreenService,
        FuseConfigService,
        FuseNavigationService,
        AuthorizationGaurd,
        AuthenticationGuard,
        HttpRestClientService,
        BinosService,
        CommonService,
        {provide: LocationStrategy, useClass: HashLocationStrategy}
    ],
    bootstrap   : [
        AppComponent
    ]
})
export class AppModule
{
}
