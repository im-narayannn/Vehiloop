import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../core/modules/shared.module';
import { RouterModule } from '@angular/router';

import { AccountDetailComponent} from './account-form.component';

@NgModule({
    declarations: [
        AccountDetailComponent
    ],
    exports:[
      AccountDetailComponent
    ],
    imports     : [
        SharedModule
    ]
})

export class AccountFormModule
{

}
