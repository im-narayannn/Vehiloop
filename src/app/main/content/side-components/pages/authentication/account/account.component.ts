import { Component, OnInit,Inject} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {AccountDetail} from './account.model';
import {AccountDetailService} from './account.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
@Component({
    selector   : 'account',
    templateUrl: './account.component.html',
    styleUrls  : ['./account.component.scss'],
    animations : fuseAnimations,
    providers  :[AccountDetailService]
})
export class AccountDetailComponent implements OnInit
{
    accountForm: FormGroup;
    accountFormErrors: any;
    account:AccountDetail;

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private accountDetailService:AccountDetailService,
        private router: Router,
        private sessionHelper:SessionHelperService
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });

        this.accountFormErrors = {
            firstName      : {},
            middleName     : {},
            lastName       : {}
        };
    }

    ngOnInit()
    {
        this.accountForm = this.formBuilder.group({
            firstName          : ['', [Validators.required,Validators.maxLength(100)]],
            middleName       : ['',Validators.maxLength(100)],
            lastName:        ['', [Validators.required,Validators.maxLength(100)]],

        });

        this.accountForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });
        this.account=new AccountDetail();
    }

    saveAccount(){
      let currentUser=<any>this.sessionHelper.get('register');
      let userId=currentUser.userId;
      this.accountDetailService.saveAccount(userId,this.account).subscribe(
        httpResponse => {
          // let userId=httpResponse;
          // let userObject={userId:userId,account:this.account};
          // this.sessionHelper.set("currentUser",userObject);
          this.router.navigate(["pages/auth/account-address"]);
        },
        err => {
          console.log(err);
          this.sessionHelper.removeBykey("")
          // this.toastService.showError(err.error.error);
        }
      );
    }

    onAccountFormValuesChanged()
    {
        for ( const field in this.accountFormErrors )
        {
            if ( !this.accountFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.accountFormErrors[field] = {};

            // Get the control
            const control = this.accountForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.accountFormErrors[field] = control.errors;
            }
        }
    }
}
