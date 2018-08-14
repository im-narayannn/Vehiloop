import { CommonService } from './../../../../../core/services/common.service';
import { DropDown } from '../../outlets-new/outlet-new.model';
import { Component, ChangeDetectorRef, Inject, ViewEncapsulation, ViewChild, AfterViewInit, OnInit, OnDestroy} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

import { CalendarEvent } from 'angular-calendar';

import { Contact } from '../users.model';

import {AccountDetailComponent} from '../../pages/authentication/account-form/account-form.component';
import {FuseRegisterComponent} from '../../pages/authentication/register-dialog/register.component';
import {RegistrationService} from '../../pages/authentication/register/register.service';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {MatStepper} from '@angular/material';

import {User,UserSearch,AccountDetails} from '../users.model';
import {Account} from '../../pages/authentication/register/register.model';;
import {SessionHelperService} from '../../../../../core/security/session-helper.service';
import { Subscription } from 'rxjs/Subscription';
import {UsersService} from '../users.service';
@Component({
    selector     : 'manager-user-create-form-dialog',
    templateUrl  : './user-form.component.html',
    styleUrls    : ['./user-form.component.scss'],
    encapsulation: ViewEncapsulation.None,
    providers    : [RegistrationService]
})
export class UserCreateEditFormDialogComponent implements AfterViewInit, OnInit, OnDestroy
{

  unassignedOutlets:string = "Unassigned Outlets";
  approvedOutlets:string   = "Approved Outlets";

  sourceHeader:string;
  sourceOutlets:DropDown[] = new Array<DropDown>();
  

    event: CalendarEvent;
    dialogTitle: string;
    contactForm: FormGroup;
    action: string;
    contact: Contact;
    isEdit:boolean;
    isAccountDetailsValid:boolean=false;
    isRegisterFormValid:boolean=false;
    isChildInitialized:boolean=false;
    isRegisterationStarted:boolean=false;
    isAccountDetailStarted:boolean=false;

    firstForm :boolean = false;
    secondForm:boolean = false;

    approvedOutletDropdown:DropDown[] = new Array<DropDown>();
    selectedDropdownOutlets:DropDown[] = new Array<DropDown>();
    unassignedOutletDropDown:DropDown[] = new Array<DropDown>();

    account:Account=new Account();
    editUserVar:User=new User();

    selectedTabIndex:number=0;

    onApprovedOutletDropdownChanged:Subscription;
    onSelectedOutletDropdownChanged:Subscription;
    onUnassignedOutletDropdownChanged:Subscription;
    afterUserOutletMapping:Subscription;

    dropdownSettings={};

    @ViewChild(FuseRegisterComponent) registerComponent: FuseRegisterComponent;
    @ViewChild(AccountDetailComponent) accountDetailComponent: AccountDetailComponent;

    @ViewChild(MatStepper) matStepper:MatStepper;


    constructor(
        public dialogRef: MatDialogRef<UserCreateEditFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) private data: any,
        private formBuilder: FormBuilder,
        private showMessage:HttpRestClientService,
        private registrationService:RegistrationService,
        private sessionHelperService: SessionHelperService,
        private usersService:UsersService,
        private changeDetection:ChangeDetectorRef,
        public commonService:CommonService
    )
    {

        this.action = this.data.action;  
        if ( this.action === 'edit' )
        {
            this.dialogTitle = 'Edit User';
            //this.editUser(data.user);
            
            this.selectedDropdownOutlets = [];
            this.editUserVar=data.user;
            this.isEdit=true;
            
            //this.changeDetection.detectChanges();
            // this.contact = data.contact;
        }
        else
        {
            this.dialogTitle = 'New User';
            this.contact = new Contact({});
            this.isEdit = false;
            this.selectedDropdownOutlets = [];
            //this.changeDetection.detectChanges();
        }
    }

    ngOnInit(){
      this.sourceHeader = this.unassignedOutlets;
      this.selectedDropdownOutlets = [];
      this.dialogRef.afterClosed().subscribe(
        ()=>{
          this.selectedTabIndex =0;
          this.firstForm = false;
          this.secondForm = false;
        }
      )
      this.onApprovedOutletDropdownChanged = this.usersService.onApprovedOutletDropdownChanged.subscribe(
        (response:DropDown[])=>{
          if(response){
            this.approvedOutletDropdown = [];
            this.approvedOutletDropdown = response;
          }
        }
      );

      this.onSelectedOutletDropdownChanged = this.usersService.onSelectedOutletDropdownChanged.subscribe(
        (value:DropDown[])=>{
          if(value){
            this.selectedDropdownOutlets = []
            this.selectedDropdownOutlets = value;
          }
        }
      );

      this.onUnassignedOutletDropdownChanged = this.usersService.onUnassignedOutletDropdownChanged.subscribe(
        (value)=>{
          if(value){
            this.unassignedOutletDropDown = [];
            this.unassignedOutletDropDown = value;
            this.sourceOutlets = this.unassignedOutletDropDown;
          }
        }
      )

      this.afterUserOutletMapping = this.usersService.afterOutletUserMapping.subscribe(
        response=>{
          if(response==true){
            this.dialogRef.close();
            this.usersService.afterOutletUserMapping.next(false);
          }
        }
      );

      this.dropdownSettings = { 
        isCollapsedOnInit:true,
        singleSelection: false, 
        text:"Select Outlets",
        selectAllText:'Select All',
        unSelectAllText:'UnSelect All',
        enableSearchFilter: true,
        classes:"myclass custom-class"
      };     
    }

    userOutletMapping(){
      if(this.selectedDropdownOutlets.length>0){
        this.usersService.userOutletMapping(this.selectedDropdownOutlets);
      }else{
        this.dialogRef.close();
      }
    }


    ngAfterViewInit(){
      this.isChildInitialized=true;
      if(this.isEdit){
        this.editUser(this.editUserVar);
        //this.isEdit=false;
        this.changeDetection.detectChanges();
      }
    }

    check(value:any){
      this.selectedTabIndex = value.selectedIndex;
    }

    getUserDetailsId(user:User){
        this.registrationService.getAccountDetails(user.id).subscribe(
          (response:AccountDetails)=>{
            this.accountDetailComponent.account.id =response.id;
            this.accountDetailComponent.account.middleName  = response.middleName;
          },
          error=>{
            console.log(" something went wrong ");
          }
        );
    }

    editUser(user:User){
      if(user.id && this.isChildInitialized){
        let currentUser=<any>this.sessionHelperService.get('username');
        // this.registerComponent.account.parentAccount    = currentUser.userId;
        this.registerComponent.account.emailId           = user.emailId;
        this.registerComponent.account.phoneNo          = user.phoneNo;
        this.registerComponent.account.id               = user.id;
        if(user.accountDetail==null){
          this.accountDetailComponent.account.id        = user.id;
          this.accountDetailComponent.account.update    = false;
        }
        else{
          this.getUserDetailsId(user);
          this.accountDetailComponent.account.update    = true;
          this.accountDetailComponent.account.firstName   = user.accountDetail.firstName;

          this.accountDetailComponent.account.lastName    = user.accountDetail.lastName;
        }

        // this.registrationService.getById(user.id).subscribe(
        //   (httpResponse:User)=>{
        //     //this.registerComponent.account=httpResponse;
        //     //this.registerComponent.account.parentAccount;
        //
        //   },
        //   error=>{
        //
        //   }
        // )
      }
      // this.registerComponent.
    }
    registerUser(){
      if(this.isChildInitialized){
        let value=this.registerComponent.createAccount();
        this.isRegisterationStarted=true;
      }
    }

    updateRegisterUser(){
      if(this.isChildInitialized){
        let value = this.registerComponent.updateRegisterDetail();
        this.isRegisterationStarted =true;
      }
    }


    registerationCheck(value:any){
      if(this.isRegisterationStarted){
        if(this.isRegisterFormValid){
          this.firstForm = true;
          this.changeDetection.detectChanges();
          this.matStepper.next();
        }
        else{
          console.log(value);
        }
        this.isRegisterationStarted=false;
      }
    }

    addAccountDetails(){
      if(this.isChildInitialized){
        this.accountDetailComponent.saveAccount();
        this.isAccountDetailStarted=true;
      }
    }

    updateAccountDetails(){
      if(this.isChildInitialized){
        this.accountDetailComponent.updateAccountDetails();
        this.isAccountDetailStarted=true;
      }
    }

    onSelectedOutletListChange(value:any){
      if(value.value == this.unassignedOutlets){
        this.sourceOutlets = [];
        this.sourceOutlets = this.unassignedOutletDropDown;

      }
      else{
        this.sourceOutlets = [];
        this.sourceOutlets = this.approvedOutletDropdown;
      }
    }


    accountDetailsCheck(value:any){
      if(this.isAccountDetailStarted){
        if(this.isAccountDetailsValid){
          this.secondForm = true;
          this.changeDetection.detectChanges();
          this.matStepper.next();
          this.usersService.getUsers(null,null);
        }
        else{
          console.log(value);
        }
        this.isAccountDetailStarted=false;
      }
    }

    ngOnDestroy(){
      if(this.onApprovedOutletDropdownChanged){
        this.onApprovedOutletDropdownChanged.unsubscribe();
      }
      if(this.onSelectedOutletDropdownChanged){
        this.onSelectedOutletDropdownChanged.unsubscribe();
      }
      if(this.afterUserOutletMapping){
        this.afterUserOutletMapping.unsubscribe();
      }
      if(this.onUnassignedOutletDropdownChanged){
        this.onUnassignedOutletDropdownChanged.unsubscribe();
      }
    }

}
