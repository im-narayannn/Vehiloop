import { Component, OnDestroy } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material';


import {FuseConfirmDialogComponent} from '../../../../../core/components/confirm-dialog/confirm-dialog.component';

import { UsersService } from '../users.service';
import { User} from '../users.model';
import { Subscription } from 'rxjs/Subscription';

@Component({
    selector   : 'fuse-selected-bar',
    templateUrl: './selected-bar.component.html',
    styleUrls  : ['./selected-bar.component.scss']
})
export class FuseContactsSelectedBarComponent implements OnDestroy
{
    selectedUsers: User[]= new Array<User>();
    hasSelectedUsers: boolean;
    isIndeterminate: boolean;
    hasUploadCSV:boolean;
    confirmDialogRef: MatDialogRef<FuseConfirmDialogComponent>;

    onUserChangedSubscription   : Subscription;
    onSelectedUserChanged       : Subscription;
    onFilterChangedSubscription : Subscription;

    onUploadCSVChanged          : Subscription;

    componentName:string = "USER";
    filterType:string="";

    constructor(
        private usersService: UsersService,
        public dialog: MatDialog
    )
    {
      if(this.usersService.filterBy){
        this.filterType=this.usersService.filterBy;
      }
      this.onFilterChangedSubscription = this.usersService.onFilterChanged.subscribe(
        response=>{
          this.filterType=response;
        }
      );
        this.onSelectedUserChanged=this.usersService.onSelectedUsersChanged
            .subscribe(selectedUsers => {
                this.selectedUsers = selectedUsers;
                setTimeout(() => {
                    this.hasSelectedUsers = selectedUsers.length > 0;
                    this.isIndeterminate = (selectedUsers.length !== this.usersService.users.length && selectedUsers.length > 0);
                }, 0);
            });
        this.onUserChangedSubscription =this.usersService.onUsersChanged
        .subscribe(result=>{});

        this.onUploadCSVChanged = this.usersService.onUploadCSVChanged.subscribe(
            value=>{
                if(value){
                  this.hasUploadCSV = value;
                }
            }
        )    
    }

    isFileUploaded(event:boolean){
        if(event){
            this.hasUploadCSV = null;
            this.usersService.onUserCSVSaved.next(true);
        }

    }

    ngOnDestroy(){
      this.usersService.onUploadCSVChanged.next(false);
      this.onUserChangedSubscription.unsubscribe();
      this.onSelectedUserChanged.unsubscribe();
      this.onFilterChangedSubscription.unsubscribe();
      this.onUploadCSVChanged.unsubscribe();
    }
    selectAll()
    {
        this.usersService.selectUsers();
    }

    deselectAll()
    {
        this.usersService.deselectUsers();
    }

    approveSelectedContacts(){
      
        this.performOperationOnSelectedUsers("Approve");  
    }

    rejectSelectedContacts(){
      this.performOperationOnSelectedUsers("Reject");
    }

    performOperationOnSelectedUsers(operation:string){
        this.confirmDialogRef = this.dialog.open(FuseConfirmDialogComponent, {
            disableClose: false
        });

        this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to '+operation+' all selected Users?';

        this.confirmDialogRef.afterClosed().subscribe(result => {
            if ( result )
            {
                if(operation == 'Delete'){
                    this.usersService.deleteSelectedUsers();
                }
                else if(operation == 'Approve'){
                    this.usersService.approveSelectedContacts();
                }
                else if(operation == 'Reject'){
                    this.usersService.rejectSelectedContacts();
                }
            }
            this.confirmDialogRef = null;
        });
    }

    deleteSelectedContacts()
    {
        this.performOperationOnSelectedUsers("Delete");
    }

}
