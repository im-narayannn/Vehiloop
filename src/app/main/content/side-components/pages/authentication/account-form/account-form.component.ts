import { Component, OnInit,Inject,Output,EventEmitter} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {AccountDetail} from './account-form.model';
import {AccountDetailService} from './account-form.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
@Component({
    selector   : 'account-form',
    templateUrl: './account-form.component.html',
    styleUrls  : ['./account-form.component.scss'],
    animations : fuseAnimations,
    providers  :[AccountDetailService]
})
export class AccountDetailComponent implements OnInit
{
    accountForm: FormGroup;
    accountFormErrors: any;
    account:AccountDetail;
    @Output() isAccountDetailsValid: EventEmitter<boolean> = new EventEmitter();

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private accountDetailService:AccountDetailService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        private showMessage:HttpRestClientService
    )
    {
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
            if(this.accountForm.valid){
              this.isAccountDetailsValid.emit(true);
            }
            else{
              this.isAccountDetailsValid.emit(false);
            }

        });
        this.account=new AccountDetail();
    }

    saveAccount(){
      // let currentUser=<any>this.sessionHelper.get('currentUser');
      let newUserId=this.sessionHelper.get("newUserId");
      let userId =<any>newUserId;
      this.accountDetailService.saveAccount(userId,this.account).subscribe(
        httpResponse => {
          this.isAccountDetailsValid.emit(true);
          this.showMessage.showMessage("User Details Saved");
        },
        err => {
          console.log(err);
          this.isAccountDetailsValid.emit(false);
          this.showMessage.showMessage("Something went wrong. Please try later.");
          // this.toastService.showError(err.error.error);
        }
      );
    }

    updateAccountDetails(){
        this.accountDetailService.updateAccountDetails(this.account).subscribe(
          httpResponse=>{
            this.isAccountDetailsValid.emit(true);
            this.showMessage.showMessage("User Updated Successfully");
          },
          error =>{
            console.log(error);
            this.isAccountDetailsValid.emit(false);
            this.showMessage.showMessage("Something went wrong. Please try later.");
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
