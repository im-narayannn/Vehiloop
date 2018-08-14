import { Component, OnInit,Inject,Input} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {Account} from './register.model';
import {RegistrationService} from './register.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';

@Component({
    selector   : 'user-register',
    templateUrl: './register.component.html',
    styleUrls  : ['./register.component.scss'],
    animations : fuseAnimations,
    providers  :[RegistrationService]
})
export class FuseRegisterComponent implements OnInit
{
    registerForm: FormGroup;
    registerFormErrors: any;
    account:Account;


    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private registration:RegistrationService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        private errorMessageService:HttpRestClientService
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });
      this.registerFormErrors = {
          email          : {},
          password       : {},
          passwordConfirm: {},
          mobileNo       : {}
      };
    }

    ngOnInit()
    {
        this.sessionHelper.removeBykey("username");

        this.registerForm = this.formBuilder.group({
            email          : ['', [Validators.required, Validators.email]],
            password       : ['', [Validators.required,confirmPassword]],
            passwordConfirm: ['', [Validators.required, confirmPassword]],
            mobileNo       : ['', [Validators.required,Validators.required,Validators.max(9999999999),Validators.min(1000000000)]]
        });

        this.registerForm.valueChanges.subscribe(() => {
            this.onRegisterFormValuesChanged();
        });
        this.account=new Account();
    }

    createAccount(){
    this.sessionHelper.set("register","New User");
      this.registration.createAccount(this.account).subscribe(
        httpResponse => {
  //        var response = JSON.parse(httpResponse._body);
          let userId=httpResponse;
          let userObject={userId:userId,account:this.account};
          this.sessionHelper.removeBykey("register");
          this.sessionHelper.set("register",userObject);
          this.router.navigate(["pages/auth/otp-verification"]);
        },
        err => {
          console.log(err);
          this.sessionHelper.removeBykey("")
          this.errorMessageService.showMessage(err.error.message);
          // this.toastService.showError(err.error.error);
        }
      );
    }

    onRegisterFormValuesChanged()
    {
        for ( const field in this.registerFormErrors )
        {
            if ( !this.registerFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.registerFormErrors[field] = {};

            // Get the control
            const control = this.registerForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.registerFormErrors[field] = control.errors;
            }
        }
    }
}

function confirmPassword(control: AbstractControl)
{
    if ( !control.parent || !control )
    {
        return;
    }

    const password = control.parent.get('password');
    const passwordConfirm = control.parent.get('passwordConfirm');

    if ( !password || !passwordConfirm )
    {
        return;
    }

    if ( passwordConfirm.value === '' )
    {
        return;
    }

    if ( password.value !== passwordConfirm.value )
    {
        return {
            passwordsNotMatch: true
        };
    }
}
