import { OrderHistoryComponent } from './orders/order-history/order-history.component';
import { XyAngularImageUploaderModule } from '../../xy-angular-image-uploader/xy-angular-image-uploader.module';
import { XyFileUploadModule } from '../../file-uploader/file-uloader.module';
import { FileUploadModule } from 'ng2-file-upload';
import { ProductService } from './product-screen/product/product.service';
import { MaterialModule } from '../../../../core/modules/material.module';
import { OrderItems } from './orders/order-produts/order-item.component';
import { OrderTakingService } from './orders/order-taking.service';
import { OrderTakingDashboardComponent } from './dashboard/ordertaking-dashboard.component';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { SharedModule } from '../../../../core/modules/shared.module';
import { FuseWidgetModule } from '../../../../core/components/widget/widget.module';
import { AgmCoreModule } from '@agm/core';

import {CategoriesComponent} from './category-component/categories/categories.component';
import {CategoriesService} from './category-component/categories/categories.service';

import {CategoryComponent} from './category-component/category/category.component';
import {CategoryService} from './category-component/category/category.service';

import { TreeModule } from 'ng2-tree';

import { AngularMultiSelectModule } from 'angular2-multiselect-dropdown/angular2-multiselect-dropdown';
import { OrderTakingDashboardService } from './dashboard/ordertaking-dashboard.service';
import { OrderTakingComponent } from './orders/order-taking.component';
import { ProductsComponent } from './product-screen/products/products.component';
import { ProductsService } from './product-screen/products/products.service';
import { ProductComponent } from './product-screen/product/product.component';
import { CustomImageUploadModule } from '../pages/authentication/custom-image-upload/custom-image-upload.module';

const routes: Routes = [
    {
        path     : 'categories',
        component: CategoriesComponent,
        resolve  : {
            data: CategoriesService
        }
    },
    {
        path     : 'categories/:id',
        component: CategoryComponent,
        resolve  : {
            data: CategoryService
        }
    },
    {
        path     : 'dashboard',
        component: OrderTakingDashboardComponent,
        resolve  : {
            data: OrderTakingDashboardService
        }
    },
    {
        path     : 'orders',
        component: OrderTakingComponent,
        resolve  : {
            data: OrderTakingService
        }
    },
    {
        path     : 'products',
        component: ProductsComponent,
        resolve  : {
            data: ProductsService
        }
    },
    {
        path     : 'products/:id',
        component: ProductComponent,
        resolve  : {
            data: ProductService
        }
    }


];

@NgModule({
    imports     : [
        SharedModule,
        MaterialModule,
        RouterModule.forChild(routes),
        FuseWidgetModule,
        NgxChartsModule,
        TreeModule,
        AngularMultiSelectModule,
        CustomImageUploadModule,
        XyAngularImageUploaderModule
    ],
    declarations: [
        CategoriesComponent,
        CategoryComponent,
        OrderTakingDashboardComponent,
        OrderTakingComponent,
        OrderItems,
        ProductsComponent,
        ProductComponent,
        OrderHistoryComponent
    ],
    providers   : [
        CategoriesService,
        CategoryService,
        OrderTakingDashboardService,
        OrderTakingService,
        ProductsService,
        ProductService
    ],
    entryComponents:[OrderItems, OrderHistoryComponent],
    schemas:[CUSTOM_ELEMENTS_SCHEMA]
})
export class OrderTakingModule
{
}
