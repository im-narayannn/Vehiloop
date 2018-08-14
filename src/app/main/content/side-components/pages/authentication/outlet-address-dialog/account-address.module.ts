import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { OutletAddressComponent} from './account-address.component';

@NgModule({
    declarations: [
        OutletAddressComponent
    ],
    exports :[
        OutletAddressComponent
    ],
    imports     : [
        SharedModule
    ]
})

export class OutletAddressModule
{

}
