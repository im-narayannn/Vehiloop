import { PlayBarComponent } from './play-bar/play-bar.component';
import { UserCardComponent } from '../user-card/user-card.component';
import { UserTimelineComponent } from './user-timeline/user-timeline.component';
import { CustomLeafletModule } from '../leaflet-component/leaflet-map.module';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedModule } from '../../modules/shared.module';
import { RouterModule } from '@angular/router';
import { FuseDemoContentComponent } from './demo-content/demo-content.component';
import { FuseDemoSidenavComponent } from './demo-sidenav/demo-sidenav.component';
import { DirectionsMapDirective} from './demo-content/direction.directive';
import { BinosCommonService} from './binos-frontend.service';
import { ScrollToModule } from 'ng2-scroll-to-el';
import {TooltipModule} from 'primeng/tooltip';

@NgModule({
    declarations: [
        FuseDemoContentComponent,
        FuseDemoSidenavComponent,
        DirectionsMapDirective,
        UserTimelineComponent,
        UserCardComponent,
        PlayBarComponent
    ],
    imports     : [
        SharedModule,
        RouterModule,
        CustomLeafletModule,
        ScrollToModule.forRoot(),
        TooltipModule
    ],
    providers : [ BinosCommonService],
    exports     : [
        FuseDemoContentComponent,
        FuseDemoSidenavComponent,
        UserTimelineComponent,
        PlayBarComponent
    ],
    schemas : [ CUSTOM_ELEMENTS_SCHEMA]
})
export class FuseDemoModule
{
    //apiKey: 'AIzaSyD81ecsCj4yYpcXSLFcYU97PvRsE_X8Bx8'
    //apiKey:'AIzaSyAqp7e6b-SGV-pU_ydtY52HlS6yw6g1ysM' , // Javascript api
   //apiKey:'AIzaSyDpFMx6FW-jkxM9OjM_3ruZyVsTtO3qqH4', // direction api
   //apiKey:'AIzaSyD-C90LzN263_CgW8DK5lQybSyqa83rEA0',//Sagar sir first api
   //apiKey:'AIzaSyB-F5t4C2Xjgbv0SdMmM7w3hvAbpdumDkA',// Sagar sir latest key
   //apiKey:'AIzaSyD-C90LzN263_CgW8DK5lQybSyqa83rEA0'

}
