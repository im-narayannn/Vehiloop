import { ScreenLoaderModule } from './../components/loader/screen-loader.module';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { MaterialModule } from './material.module';
import { FlexLayoutModule } from '@angular/flex-layout';
import { ColorPickerModule } from 'ngx-color-picker';
import { NgxDnDModule } from '@swimlane/ngx-dnd';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';

import { FuseMatSidenavHelperDirective, FuseMatSidenavTogglerDirective } from '../directives/fuse-mat-sidenav-helper/fuse-mat-sidenav-helper.directive';
import { FuseMatSidenavHelperService } from '../directives/fuse-mat-sidenav-helper/fuse-mat-sidenav-helper.service';
import { FusePipesModule } from '../pipes/pipes.module';
import { FuseConfirmDialogComponent } from '../components/confirm-dialog/confirm-dialog.component';
import { FuseCountdownComponent } from '../components/countdown/countdown.component';
import { FuseMatchMedia } from '../services/match-media.service';
import { FuseNavbarVerticalService } from '../../main/navbar/vertical/navbar-vertical.service';
import { FuseHljsComponent } from '../components/hljs/hljs.component';
import { FusePerfectScrollbarDirective } from '../directives/fuse-perfect-scrollbar/fuse-perfect-scrollbar.directive';
import { FuseIfOnDomDirective } from '../directives/fuse-if-on-dom/fuse-if-on-dom.directive';
import { FuseMaterialColorPickerComponent } from '../components/material-color-picker/material-color-picker.component';
import { FuseTranslationLoaderService } from '../services/translation-loader.service';
import { CookieService } from 'ngx-cookie-service';
import { TranslateModule } from '@ngx-translate/core';

import {NgxPaginationModule} from 'ngx-pagination';

import {HttpRestClientService} from '../security/http-client.service';
import {CommonSearchService} from '../services/commonsearch.service';
import {AppOnlyNumberDirective} from '../directives/number-only-field/appOnlyNumber.directives';
import {StringLength} from '../directives/only-number-of-digits/string-length';
import {SessionHelperService} from '../security/session-helper.service';

import {DpDatePickerModule} from 'ng2-date-picker';
import {Ng2SearchPipeModule} from 'ng2-search-filter';
import { CommonService } from '../services/common.service';
import { ExcelDownloadService } from '../services/excel-upload.service';




@NgModule({
    declarations   : [
        FuseMatSidenavHelperDirective,
        FuseMatSidenavTogglerDirective,
        FuseConfirmDialogComponent,
        FuseCountdownComponent,
        FuseHljsComponent,
        FuseIfOnDomDirective,
        FusePerfectScrollbarDirective,
        FuseMaterialColorPickerComponent,
        AppOnlyNumberDirective,
        StringLength
    ],
    imports        : [
        Ng2SearchPipeModule,
        FlexLayoutModule,
        MaterialModule,
        CommonModule,
        FormsModule,
        FusePipesModule,
        ReactiveFormsModule,
        ColorPickerModule,
        NgxDnDModule,
        NgxDatatableModule,
        NgxPaginationModule,
        DpDatePickerModule,
        ScreenLoaderModule
    ],
    exports        : [
        ScreenLoaderModule,
        Ng2SearchPipeModule,
        DpDatePickerModule,
        NgxPaginationModule,
        FlexLayoutModule,
        MaterialModule,
        CommonModule,
        FormsModule,
        FuseMatSidenavHelperDirective,
        FuseMatSidenavTogglerDirective,
        FusePipesModule,
        FuseCountdownComponent,
        FuseHljsComponent,
        FusePerfectScrollbarDirective,
        ReactiveFormsModule,
        ColorPickerModule,
        NgxDnDModule,
        NgxDatatableModule,
        FuseIfOnDomDirective,
        FuseMaterialColorPickerComponent,
        TranslateModule,
        AppOnlyNumberDirective,
        StringLength
    ],
    entryComponents: [
        FuseConfirmDialogComponent
    ],
    providers      : [
        SessionHelperService,
        CookieService,
        FuseMatchMedia,
        FuseNavbarVerticalService,
        FuseMatSidenavHelperService,
        FuseTranslationLoaderService,
        CommonSearchService,
        CommonService,
        ExcelDownloadService
    ]
})

export class SharedModule
{

}
