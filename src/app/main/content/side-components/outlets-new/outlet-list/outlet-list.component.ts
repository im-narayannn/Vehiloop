import { CustomerList } from './../outlet-new.model';
import { APPROVEDOUTLET, UNASSIGNEDOUTLET } from './../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog, MatDialogRef, MatPaginator } from '@angular/material';
import { DataSource } from '@angular/cdk/collections';
import { Subscription } from 'rxjs/Subscription';
import { Observable } from 'rxjs/Observable';

import { fuseAnimations } from '../../../../../core/animations';
import { FuseConfirmDialogComponent } from '../../../../../core/components/confirm-dialog/confirm-dialog.component';

import { OutletFormDialogComponent } from '../outlet-form/outlet-form.component';
import { OutletNewService } from '../outlet-new.service';
import {OutletSearch,OutletList} from '../outlet-new.model';

@Component({
    selector     : 'outlet-new-list',
    templateUrl  : './outlet-list.component.html',
    styleUrls    : ['./outlet-list.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class OutletNewListComponent implements OnInit, OnDestroy, AfterViewInit
{
    @ViewChild('dialogContent') dialogContent: TemplateRef<any>;
    @ViewChild(MatPaginator) matPaginator:MatPaginator;

    outletSearch: OutletSearch[];
    customerList:CustomerList=new CustomerList();




    user: any;
    dataSource: FilesDataSource | null;
    displayedColumns = ['checkbox', 'avatar', 'name', 'mobile','email','buttons'];
    selectedUsers: any[];
    checkboxes: {};

    onOutletsChangedSubscription: Subscription;
    onSelectedOutletsChangedSubscription: Subscription;
    onOutletListChanged:Subscription;

    onCustomersChangedSubscription:Subscription;
    onCustomerListChanged:Subscription;

    onOutletChangedSubscription : Subscription;
    onFilterChanged:Subscription;
    onMoveToFirstPage:Subscription;

    dialogRef: any;
    editStarted:boolean=false;
    confirmDialogRef: MatDialogRef<FuseConfirmDialogComponent>;
    filterBy:string=APPROVEDOUTLET;
    pageIndex:number =0;
    isChildInitialized=false;
    // this.onOutletListChanged.next(httpResponse);
    // this.onOutletsChanged.next(httpResponse.content);
    constructor(
        private outletService: OutletNewService,
        public dialog: MatDialog
    )
    {
  
    }

    getOutletDataById(id:number){
      this.editStarted=true;
     // this.outletService.getOutletData(id);
    }

    ngOnInit()
    {
        this.onFilterChanged = this.outletService.onFilterChanged.subscribe(
            response=>{
              if(response){
                this.filterBy=response;
              }
            }
          );
          this.onCustomersChangedSubscription =
              this.outletService.onCustomersChanged.subscribe(userSearch => {
              if(userSearch){
                  //this.userSearch = userSearch;
                  this.outletSearch      = userSearch
                  this.checkboxes = {};
                  userSearch.map(outlet => {
                      this.checkboxes[outlet.id] = false;
                  });
              }
          });
          this.onCustomerListChanged =
             this.outletService.onCustomerListChanged.subscribe(customerList =>{
                  this.customerList = customerList;
          });
          this.onSelectedOutletsChangedSubscription =
              this.outletService.onSelectedOutletsChanged.subscribe(selectedUsers => {
                  for ( const id in this.checkboxes )
                  {
                      if ( !this.checkboxes.hasOwnProperty(id) )
                      {
                          continue;
                      }
  
                      this.checkboxes[id] = selectedUsers.includes(id);
                  }
                  this.selectedUsers = selectedUsers;
              });
          this.onOutletChangedSubscription = this.outletService.onOutletChanged.subscribe(
            (httpResponse:OutletSearch)=>{
              if(httpResponse.id){
                if(this.editStarted){
                  this.editOutlet(httpResponse);
                }
              }
            }
          );
          this.onMoveToFirstPage = this.outletService.onMovetoFirstPage.subscribe(
              (value:boolean)=>{
                  if(value){
                      if(this.isChildInitialized){
                          this.matPaginator.firstPage();
                      }
                  }
              }
          )
  
  
          // this.onUserDataChangedSubscription =
          //     this.outletService.onUserDataChanged.subscribe(user => {
          //         this.user = user;
          //     });
  
        this.dataSource = new FilesDataSource(this.outletService);
    }

    ngAfterViewInit(){
        this.isChildInitialized = true;
    }

    ngOnDestroy()
    {
        this.onCustomersChangedSubscription.unsubscribe();
        this.onSelectedOutletsChangedSubscription.unsubscribe();
        this.onCustomerListChanged.unsubscribe();
        this.onOutletChangedSubscription.unsubscribe();
        if(this.onFilterChanged){
            this.onFilterChanged.unsubscribe();
        }
    }

    getOutletImage(){
        return "assets/images/logos/outlet.png";
    }

    pageChanged(pageChange:PaginateValue){
      // console.log("page Changed");
      if(this.filterBy == APPROVEDOUTLET){
        this.outletService.getOutlets(pageChange.pageIndex,pageChange.pageSize,null,APPROVEDOUTLET);
      }
      else if(this.filterBy == UNASSIGNEDOUTLET){
          this.outletService.getOutlets(pageChange.pageIndex,pageChange.pageSize,null,UNASSIGNEDOUTLET)
      }
      else{
        this.outletService.getPendingOutlets(pageChange.pageIndex,pageChange.pageSize);
      }
    }

    editOutlet(outlet)
    {

        this.dialogRef = this.dialog.open(OutletFormDialogComponent, {
            panelClass: 'contact-form-dialog',
            data      : {
                outlet   : outlet,
                action : 'edit'
            }
        });

        this.dialogRef.afterClosed()
            .subscribe(response => {
              this.editStarted=false;
               // if(this.filterBy=='APPROVED'){
               //   this.outletService.getOutlets(null,null,'APPROVED');
               // }
               // else{
               //   this.outletService.getOutlets(null,null,'PENDING');
               // }
                //
                // if ( !response )
                // {
                //     return;
                // }
                // const actionType: string = response[0];
                // const formData: FormGroup = response[1];
                // switch ( actionType )
                // {
                //     /**
                //      * Save
                //      */
                //     case 'save':
                //
                //         // this.outletService.updateContact(formData.getRawValue());
                //
                //         break;
                //     /**
                //      * Delete
                //      */
                //     case 'delete':
                //
                //         this.deleteContact(user);
                //
                //         break;
                // }

            });
    }

    /**
     * Delete Contact
     */
    deleteOutlet(outlet)
    {
        this.confirmDialogRef = this.dialog.open(FuseConfirmDialogComponent, {
            disableClose: false
        });

        this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to delete?';

        this.confirmDialogRef.afterClosed().subscribe(result => {
            if ( result )
            {
                let outletArray:number[] = new Array();
                outletArray.push(outlet.id);
                this.outletService.deleteOutlet(outletArray);
            }
            this.confirmDialogRef = null;
        });

    }



    onSelectedChange(outletId)
    {
        this.outletService.toggleSelectedOutlet(outletId,this.filterBy);
    }

    toggleStar(contactId)
    {
        if ( this.user.starred.includes(contactId) )
        {
            this.user.starred.splice(this.user.starred.indexOf(contactId), 1);
        }
        else
        {
            this.user.starred.push(contactId);
        }

        this.outletService.updateUserData(this.user);
    }
}

export class FilesDataSource extends DataSource<any>
{
    constructor(private outletService: OutletNewService)
    {
        super();
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<OutletSearch[]>
    {
        return this.outletService.onCustomersChanged;
    }

    disconnect()
    {
    }
}

export class PaginateValue{
  length:number;
  pageIndex:number;
  pageSize:number;
  constructor(){};
}
