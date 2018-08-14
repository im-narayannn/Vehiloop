import { Component, OnDestroy } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material';


import {FuseConfirmDialogComponent} from '../../../../../core/components/confirm-dialog/confirm-dialog.component';

import { OutletNewService } from '../outlet-new.service';
import { User,OutletSearch} from '../outlet-new.model';
import { Subscription } from 'rxjs/Subscription';

@Component({
    selector   : 'outlet-selected-bar',
    templateUrl: './outlet-selected-bar.component.html',
    styleUrls  : ['./outlet-selected-bar.component.scss']
})
export class OutletsSelectedBarComponent implements OnDestroy
{
    selectedOutlets: OutletSearch[]= new Array<OutletSearch>();
    hasSelectedOutlets: boolean;
    hasUploadCSV:boolean;

    componentName="OUTLET";

    isIndeterminate: boolean;
    confirmDialogRef: MatDialogRef<FuseConfirmDialogComponent>;

    onOutletsChangedSubscription   : Subscription;
    onSelectedOutletChangedSubscription       : Subscription;
    onFilterChangedSubscription : Subscription;
    onUploadCSVChanged :Subscription;
    filterType:string="";

    showLoader:boolean = false;

    constructor(
        private outletService: OutletNewService,
        public dialog: MatDialog
    )
    {
      if(this.outletService.filterBy){
        this.filterType=this.outletService.filterBy;
      }
      this.onFilterChangedSubscription = this.outletService.onFilterChanged.subscribe(
        response=>{
          this.filterType=response;
        }
      );
      this.onUploadCSVChanged = this.outletService.onUploadCSVChanged.subscribe(
          value=>{
              if(value){
                this.hasUploadCSV = value;
              }
          }
      )


        this.onSelectedOutletChangedSubscription =this.outletService.onSelectedOutletsChanged
            .subscribe(selectedOutlets => {
                this.selectedOutlets = selectedOutlets;
                setTimeout(() => {
                    this.hasSelectedOutlets = selectedOutlets.length > 0;
                    this.isIndeterminate = (selectedOutlets.length !== this.outletService.outlets.length && selectedOutlets.length > 0);
                }, 0);
            });
        this.onOutletsChangedSubscription =this.outletService.onOutletsChanged
        .subscribe(result=>{});


    }

    isFileUploaded(event:boolean){
        if(event){
            this.hasUploadCSV = null;
            this.outletService.onOutletCSVSaved.next(true);
        }

    }

    fileUploadStatus(event:string){
        if(event == 'STARTED'){
            this.showLoader = true;
        }
        else{
            this.showLoader = false;
        }
    }

    ngOnDestroy(){
        this.hasUploadCSV=null;
        this.outletService.onUploadCSVChanged.next(false);
        console.log(" filter type destroyed "+this.filterType);
        this.onOutletsChangedSubscription.unsubscribe();
        this.onSelectedOutletChangedSubscription.unsubscribe();
        this.onFilterChangedSubscription.unsubscribe();
        this.onUploadCSVChanged.unsubscribe();
    }
    selectAll()
    {
        this.outletService.selectOutlets();
    }

    deselectAll()
    {
        this.outletService.deselectOutlets();
    }

    approveOrRejectSelectedOutlets(type:string){
      this.performOperationsOnOutlets(type);
    }

    performOperationsOnOutlets(operation:string){
        this.confirmDialogRef = this.dialog.open(FuseConfirmDialogComponent, {
            disableClose: false
        });
        if(operation == 'APPROVED'){
            this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to Approve all selected outlets?';
        }
        else if(operation == 'REJECT'){
            this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to Reject all selected outlets?';
        }
        else{
            this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to Delect all selected outlets?';
        }
        this.confirmDialogRef.afterClosed().subscribe(result => {
            if ( result )
            {
                if(operation == 'delete'){
                    this.outletService.deleteSelectedOutlets()
                }
                else{
                    this.outletService.approveOrRejectSelectedContacts(operation);
                }
            }
            this.confirmDialogRef = null;
        });
    }

    deleteSelectedContacts()
    {
        this.performOperationsOnOutlets('delete');
    }

}
