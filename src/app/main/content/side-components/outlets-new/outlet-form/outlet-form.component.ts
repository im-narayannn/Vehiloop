import { CommonService } from './../../../../../core/services/common.service';
import { DropDown, Address, City, Country, State } from '../outlet-new.model';
import { Component, Inject, ViewEncapsulation, OnInit ,ViewChild, AfterViewInit,ChangeDetectorRef, OnDestroy} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';

import { CalendarEvent } from 'angular-calendar';

import { Subscription } from 'rxjs/Subscription';

import {AccountDetailComponent} from '../../pages/authentication/account-form/account-form.component';
import {FuseRegisterComponent} from '../../pages/authentication/register-dialog/register.component';
import {OutletComponent} from '../outlet-basic-info/outlet/outlet.component';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {MatStepper} from '@angular/material';

import {User , UserBasicDetail, UserBasicDetailList ,UserSearch,AccountDetails,OutletSearch} from '../outlet-new.model';
import {Account} from '../../pages/authentication/register/register.model';;
import {SessionHelperService} from '../../../../../core/security/session-helper.service';
import {OutletNewService} from '../outlet-new.service';
@Component({
    selector     : 'outlet-new-form',
    templateUrl  : './outlet-form.component.html',
    styleUrls    : ['./outlet-form.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class OutletFormDialogComponent implements AfterViewInit , OnInit, OnDestroy
{
    event: CalendarEvent;
    dialogTitle: string;
    contactForm: FormGroup;
    action: string;
    isEdit:boolean;
    isAccountDetailsValid:boolean=false;
    isBasicOutletFormValid:boolean=false;
    isChildInitialized:boolean=false;
    isBasicOutletFormStarted:boolean=false;
    isAccountDetailStarted:boolean=false;

    account:Account=new Account();
    editUserVar:User=new User();
    outletSearch:OutletSearch= new OutletSearch();
    outletFormValid:boolean = false;
    filterBy:string="APPROVED";

    onUserListChanged: Subscription;
    afterOutletUserMapping : Subscription;

    outletUserListChanged:Subscription;

    selectAll:boolean =false;

    firstFormCompleted:boolean = false;
    secondFormCompleted:boolean = false;

    users :UserBasicDetail[] = new Array<UserBasicDetail>();

    selectedUser : UserBasicDetail[] = new Array<UserBasicDetail>();

    dropdownUsers:DropDown[] = new Array<DropDown>();
    selectedDropdownUsers:DropDown[] = new Array<DropDown>();

    dropdownSettings={};

    selectedTabIndex=0;

    @ViewChild(OutletComponent) outletBasicInfo: OutletComponent;
    @ViewChild(AccountDetailComponent) accountDetailComponent: AccountDetailComponent;

    @ViewChild(MatStepper) matStepper:MatStepper;




    constructor(
        public dialogRef: MatDialogRef<OutletFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA) private data: any,
        private changeDetection: ChangeDetectorRef,
        private outletService: OutletNewService,
        public commonService: CommonService 
    )
    {
        this.filterBy = outletService.filterBy;
        this.action = data.action;
        this.outletService.getUsersList();
        if ( this.action === 'new' )
        {
            this.dialogTitle = 'New Customer';
            this.isEdit =false;
            this.outletSearch = new OutletSearch();
            this.initializeAddress(this.outletSearch);
        }
        else
        {
          this.dialogTitle = 'Edit Customer';
          //this.editUser(data.user);
          this.isEdit=true;

          this.editUserVar=data.user;
          this.outletSearch= data.outlet;
          if(data.outlet.address == null || data.outlet.address == undefined){
            this.initializeAddress(data.outlet);
          }
          // this.contact = data.contact;
          //  this.contact = new Contact({});
        }
    }

    initializeAddress(outletSearch:OutletSearch){
      this.outletSearch.address = new Address();
      this.outletSearch.address.city = new City();
      this.outletSearch.address.state = new State();
      this.outletSearch.address.country  = new Country();
    }

    ngOnInit(){

      this.outletUserListChanged = this.outletService.outletUserListChanged.subscribe(
        (response:DropDown[])=>{
          if(response){
            this.selectedDropdownUsers = [];
            this.selectedDropdownUsers = response;
          }
        }
      );

      this.onUserListChanged = this.outletService.onUserListChanged.subscribe(
        (response:DropDown[])=>{
          if(response){
            this.dropdownUsers = response;
          }
        }
      );
      this.dialogRef.afterClosed().subscribe(
        ()=>{
          this.selectedTabIndex = 0;
          this.firstFormCompleted = false;
      });
      this.afterOutletUserMapping = this.outletService.afterOutletUserMapping.subscribe(
        response=>{
          if(response==true){
            this.dialogRef.close();
            this.outletService.afterOutletUserMapping.next(false);
          }
        }
      );

      this.dropdownSettings = { 
        isCollapsedOnInit:true,
        singleSelection: false, 
        text:"Select Agents",
        selectAllText:'Select All',
        unSelectAllText:'UnSelect All',
        enableSearchFilter: true,
        classes:"myclass custom-class"
      };   
    }

    remove(user:UserBasicDetail){
      let index = this.selectedUser.indexOf(user);
      user.selected = false;
      this.selectedUser.splice(index,1);
    }

    outletUserMapping(){
      this.outletService.outletUserMapping(this.selectedDropdownUsers);
      this.dialogRef.close();
      // if(this.selectedDropdownUsers.length>0){
        
      // }else{
        
      // }
    }

    getOutletImage(){
      return "assets/images/logos/outlet.png";
    }

    selectOrRemoveAll(){
      if(this.selectAll){
        this.users.forEach(value=>{
          if(this.selectedUser.indexOf(value)==-1){
            value.selected = true;
            this.selectedUser.push(value);
          }
        });
      }
      else{
        this.selectedUser = [];
        this.users.forEach(value=>{
          value.selected = false;
        });
      }
    }

    check(value:any){
      this.selectedTabIndex = value.selectedIndex;
    }

    closeDialog(){
      this.dialogRef.close();
    }

    selectionChange(user:UserBasicDetail){
      if(this.selectedUser.indexOf(user)==-1){
        this.selectedUser.push(user);
      }
      else{
        let index = this.selectedUser.indexOf(user);
        this.selectedUser.splice(index,1);
      }
    }


    ngAfterViewInit(){
      this.isChildInitialized=true;
    }



    createOrUpdateOutlet(){
      if(this.isChildInitialized){
        let value=this.outletBasicInfo.saveOrUpdateOutlet();
        this.isBasicOutletFormStarted=true;
      }
    }

    basciOutletDetailCheck(value:any){
      if(this.isBasicOutletFormStarted){
        if(this.isBasicOutletFormValid){
          this.firstFormCompleted = true;
          this.changeDetection.detectChanges();
          this.selectedDropdownUsers = [];
          this.matStepper.next();
          this.outletService.getOutlets(null,null);
        }
        else{
          console.log(value);
        }
        this.isBasicOutletFormStarted=false;
      }
      this.outletFormValid=value;
      this.changeDetection.detectChanges();
    }

    ngOnDestroy(){
      if(this.onUserListChanged){
        this.onUserListChanged.unsubscribe()
      }
      if(this.afterOutletUserMapping){
        this.afterOutletUserMapping.unsubscribe();
      }
        this.outletUserListChanged.unsubscribe();
    }

}
