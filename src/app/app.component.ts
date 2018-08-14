import { HttpRestClientService } from './core/security/http-client.service';
import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FuseSplashScreenService } from './core/services/splash-screen.service';
import { TranslateService } from '@ngx-translate/core';
import { FuseTranslationLoaderService } from './core/services/translation-loader.service';

import { FuseNavigationService } from './core/components/navigation/navigation.service';
import { FuseNavigationModel } from './navigation/navigation.model';
import { Subscription } from 'rxjs/Subscription';
// import { locale as navigationEnglish } from './navigation/i18n/en';
// import { locale as navigationTurkish } from './navigation/i18n/tr';

@Component({
    selector   : 'fuse-root',
    templateUrl: './app.component.html',
    styleUrls  : ['./app.component.scss']
})
export class AppComponent implements OnInit,OnDestroy
{

    isAjaxInitiated:Subscription;
    isResultsLoading:boolean;

    constructor(
        private fuseNavigationService: FuseNavigationService,
        private fuseSplashScreen: FuseSplashScreenService,
        private translate: TranslateService,
        private translationLoader: FuseTranslationLoaderService,
        private restClient:HttpRestClientService,
        private chageDetection:ChangeDetectorRef
    )
    {
        // Add languages
        this.translate.addLangs(['en', 'tr']);

        // Set the default language
        this.translate.setDefaultLang('en');

        // Use a language
        this.translate.use('en');

        // Set the navigation model
        this.fuseNavigationService.setNavigationModel(new FuseNavigationModel());

        // Set the navigation translations
        // this.translationLoader.loadTranslations(navigationEnglish, navigationTurkish);
    }

    ngOnInit(){
        this.isAjaxInitiated = this.restClient.isAjaxInitiated.subscribe(
            value=>{
                    this.isResultsLoading = value;
                    this.chageDetection.detectChanges();
            }
        )
    }

    ngOnDestroy(){
        this.isAjaxInitiated.unsubscribe();
    }
}
