import { HttpParams } from '@angular/common/http';
import { CommonService } from './../../../../../../core/services/common.service';
import { Component, OnInit,Inject,Output,EventEmitter} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {Account,AddParent} from '../register/register.model';
import {RegistrationService} from '../register/register.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
@Component({
    selector   : 'register-dialog',
    templateUrl: './register.component.html',
    styleUrls  : ['./register.component.scss'],
    animations : fuseAnimations,
    providers  :[RegistrationService]
})
export class FuseRegisterComponent implements OnInit
{
    registerForm: FormGroup;
    registerFormErrors: any;
    account:Account=new Account();
    @Output() isRegisterFormValid:EventEmitter<boolean>=new EventEmitter();
    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private registration:RegistrationService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        private _httpClient: HttpRestClientService,
        private commonService:CommonService
    )
    {
        this.registerFormErrors = {
            password       : {},
            passwordConfirm: {},
            mobileNo       : {}
        };
    }

    ngOnInit()
    {
        this.registerForm = this.formBuilder.group({
            password       : ['',],
            passwordConfirm: ['', [confirmPassword]],
            mobileNo       : ['', [Validators.required,Validators.max(9999999999),Validators.min(1000000000)]]
        });

        this.registerForm.valueChanges.subscribe(() => {
            this.onRegisterFormValuesChanged();
            if(this.registerForm.valid){
                this.isRegisterFormValid.emit(true);
            }
            else{
                this.isRegisterFormValid.emit(false);
            }
        });
        //this.account=new Account();
    }

    createAccount(){
    //  this.account.parentAccount=parentUserId;
      let isAccountCreated=false;
      let managerId = this.commonService.getManagerId();
      let params = new HttpParams().set('mId',managerId.toString());
      this.registration.createAccount(this.account,params).subscribe(
          httpResponse=>{
            this.sessionHelper.set("newUserId",httpResponse);
            this.isRegisterFormValid.emit(true);
          },
          error=>{
            this.isRegisterFormValid.emit(false);
            this._httpClient.showMessage(error.error.message);
          }
      );
    }

    updateRegisterDetail(){
        let isAccountCreated=false;
        this.registration.updateRegistrationData(this.account).subscribe(
            httpResponse=>{
              this.sessionHelper.set("newUserId",httpResponse);
              this.isRegisterFormValid.emit(true);
            },
            error=>{
              this.isRegisterFormValid.emit(false);
              this._httpClient.showMessage(error.error.message);
            }
        );
    }


    addParent(){
      let user=<any>this.sessionHelper.get("username");
      let childId= <any>this.sessionHelper.get("newUserId");
      let parentUserId=user.userId;
      let addParent = new AddParent();
      addParent.childId = childId;
      addParent.parentId  = parentUserId;
      this.registration.addParent(addParent).subscribe(
        response=>{
          this.isRegisterFormValid.emit(true);
        },
        error=>{
          this.isRegisterFormValid.emit(false);
          this._httpClient.showMessage(error.error.message);
        }
      )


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
