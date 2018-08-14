import {Routes,RouterModule} from '@angular/router';

const appRoutes: Routes = [
    // {
    //     path      : 'xyloop/home',
    //     loadChildren : './main/content/side-components/dashboard/dashboard.module#DashboardModule'
    // },
    //users_previous
    // {
    //     path         : 'xyloop/users_previous',
    //     loadChildren : './main/content/side-components/users/users-previous.module#UsersPreviousModule'
    // },
    {
        path         : 'xyloop/users',
        loadChildren : './main/content/side-components/users-new/users.module#UsersNewModule'
    },
    // {
    //     path         : 'xyloop/outlets',
    //     loadChildren : './main/content/side-components/outlets/outlets.module#OutletsModule'
    // },
    {
      path         : 'xyloop/outlet-new',
      loadChildren : './main/content/side-components/outlets-new/outlet-new.module#OutletsNewModule'
    },
    // {
    //     path         : 'xyloop/tasks',
    //     loadChildren : './main/content/side-components/task/tasks.module#TasksModule'
    // },
    {
        path         : 'xyloop/otak',
        loadChildren : './main/content/side-components/order-taking/ordertaking.module#OrderTakingModule'
    },
    {
        path         : 'xyloop/task-new',
        loadChildren : './main/content/side-components/todo/todo.module#FuseTodoModule'
    },
    {
        path         : 'xyloop/reports',
        loadChildren : './main/content/side-components/reports/reports.module#ReportsModule'
    },
    {
        path         : '**',
        redirectTo   : 'pages/auth/login',
        pathMatch: 'full'
    }
];
export const APP_ROUTE_PROVIDER = RouterModule.forRoot(appRoutes);
