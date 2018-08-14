import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { UserService } from './user.service';
import { fuseAnimations } from '../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { User } from '../user.model';
import { FormBuilder, FormGroup,Validators,AbstractControl } from '@angular/forms';
import { FuseUtils } from '../../../../../core/fuseUtils';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';
import {Outlet,Role} from "../user.model";

import {AccountDetailService} from '../../pages/authentication/account/account.service';
import {AccountDetail} from '../../pages/authentication/account/account.model';
import {Router} from '@angular/router';

import {HttpRestClientService} from '../../../../../core/security/http-client.service';

@Component({
    selector     : 'user-create-edit',
    templateUrl  : './user.component.html',
    styleUrls    : ['./user.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class UserComponent implements OnInit, OnDestroy
{

    accountForm: FormGroup;
    accountFormErrors: any;
    account:User=new User();
    userId:number;

    onUserIdChanged: Subscription;
    onUserChanged: Subscription;
    pageType: string;
    userForm: FormGroup;
    userAddressForm: FormGroup;

    userAddressFormErrors: any;
    // accountAddress:AccountAddress=new AccountAddress();

    selectedCountryId:any;
    selectedCityId:number;
    selectedStateId:number;

    countries: any[] = [];
    states: any[] = [];
    cities: any[] = [];
    updateTrue:boolean=false;

    constructor(
        private userService: UserService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        private location: Location,
        private accountDetailService:AccountDetailService,
        private router:Router,
        private httpClient:HttpRestClientService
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
        // Subscribe to update product on changes

        this.onUserIdChanged=this.userService.onUserIdChanged.subscribe(
          id=>{
            if(id){
              this.userId=id;
            }
          }
        )

        this.onUserChanged =
            this.userService.onUserChanged
                .subscribe(user => {

                    if ( user )
                    {
                        //this.user = user;
                        this.account=user;
                        this.updateTrue=true;
                        // this.pageType = 'edit';
                    }
                    else
                    {
                        this.pageType = 'new';
                        this.account = new User();
                        this.updateTrue=false;
                    }

                    this.userForm = this.createUserForm();
                });

                this.createAccountForm();

                this.accountForm.valueChanges.subscribe(() => {
                    this.onAccountFormValuesChanged();
                });



    }

    createAccountForm(){
      return this.accountForm = this.formBuilder.group({
          firstName          : ['', [Validators.required,Validators.maxLength(100)]],
          middleName       : ['',Validators.maxLength(100)],
          lastName:        ['', [Validators.required,Validators.maxLength(100)]],

      });
    }

    createUserForm(){
      return this.formBuilder.group({
        firstName    : [this.account.firstName],
        middleName   : [this.account.middleName],
        lastName     : [this.account.lastName],
      });
    }

    getUserId(val:number):number{
      this.userService.getUserByMobileNumber(val).subscribe(
        httpResponse=>{

        },
        error=>{

        }
      )
      return
    }

    saveAccount(){
      // let currentUser=<any>this.sessionHelper.get('currentUser');
      // let userId=currentUser.userId;
      this.account.status=true;
      this.accountDetailService.saveAccount(this.userId,this.account).subscribe(
        httpResponse => {
          this.httpClient.showMessage("User Detail Saved");
          this.router.navigate(["/xyloop/users"]);
        },
        err => {
          console.log(err);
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

    ngOnDestroy()
    {
        this.onUserChanged.unsubscribe();
    }




}
