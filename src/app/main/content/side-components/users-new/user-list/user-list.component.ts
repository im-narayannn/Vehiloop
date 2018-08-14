import { CommonService } from './../../../../../core/services/common.service';
import { SessionHelperService } from '../../../../../core/security/session-helper.service';
import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material';
import { DataSource } from '@angular/cdk/collections';
import { Subscription } from 'rxjs/Subscription';
import { Observable } from 'rxjs/Observable';

import { fuseAnimations } from '../../../../../core/animations';
import { FuseConfirmDialogComponent } from '../../../../../core/components/confirm-dialog/confirm-dialog.component';

import { UserCreateEditFormDialogComponent } from '../user-form/user-form.component';
import { UsersService } from '../users.service';
import {User,UserSearch} from '../users.model';

@Component({
    selector     : 'user-list-view',
    templateUrl  : './user-list.component.html',
    styleUrls    : ['./user-list.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class UserListComponent implements OnInit, OnDestroy
{
    @ViewChild('dialogContent') dialogContent: TemplateRef<any>;

    users: User[];
    userSearch:UserSearch=new UserSearch();
    user: any;
    dataSource: FilesDataSource | null;
    displayedColumns = ['checkbox', 'avatar', 'name', 'email', 'phone','buttons'];
    selectedUsers: any[];
    checkboxes: {};

    onUsersChangedSubscription: Subscription;
    onSelectedUsersChangedSubscription: Subscription;
    onUserDataChangedSubscription: Subscription;
    onUserSearchChanged:Subscription;
    onFilterChanged:Subscription;

    dialogRef: any;

    confirmDialogRef: MatDialogRef<FuseConfirmDialogComponent>;
    filterBy:string="APPROVED";

    constructor(
        private usersService: UsersService,
        public dialog: MatDialog,
        private sessionHelper:SessionHelperService,
        private commonService:CommonService
    )
    {

        this.onFilterChanged = this.usersService.onFilterChanged.subscribe(
          response=>{
            if(response){
              this.filterBy=response;
            }
          }
        );
        this.onUsersChangedSubscription =
            this.usersService.onUsersChanged.subscribe(userSearch => {
                if(userSearch){
                    this.users      = userSearch
                    this.checkboxes = {};
                    userSearch.map(user => {
                    this.checkboxes[user.id] = false;
                    });
                }
                //this.userSearch = userSearch;
                
        });

        this.onUserSearchChanged =
           this.usersService.onUserSearchChanged.subscribe(userSearch =>{
               if(userSearch){
                this.userSearch = userSearch;
               }
           
        });

        this.onSelectedUsersChangedSubscription =
            this.usersService.onSelectedUsersChanged.subscribe(selectedUsers => {
                if(selectedUsers){
                    for ( const id in this.checkboxes )
                        {
                            if ( !this.checkboxes.hasOwnProperty(id) )
                            {
                                continue;
                            }
                            this.checkboxes[id] = selectedUsers.includes(id);
                        }
                        this.selectedUsers = selectedUsers;
                }
                
            });

        this.onUserDataChangedSubscription =
            this.usersService.onUserDataChanged.subscribe(user => {
                this.user = user;
            });

    }

    ngOnInit()
    {
        this.dataSource = new FilesDataSource(this.usersService);
    }

    ngOnDestroy()
    {
        this.onUsersChangedSubscription.unsubscribe();
        this.onSelectedUsersChangedSubscription.unsubscribe();
        this.onUserDataChangedSubscription.unsubscribe();
        this.onUserSearchChanged.unsubscribe();
        this.onFilterChanged.unsubscribe();
    }

    pageChanged(pageChange:PaginateValue){
      // console.log("page Changed");
      if(this.filterBy=='APPROVED'){
        this.usersService.getUsers(pageChange.pageIndex,pageChange.pageSize);
      }
      else{
        this.usersService.getPendingUsers(pageChange.pageIndex,pageChange.pageSize);
      }
    }

    editUser(user:User)
    {
        this.usersService.getUserOutlets(user.id);
        this.dialogRef = this.dialog.open(UserCreateEditFormDialogComponent, {
            panelClass: 'contact-form-dialog',
            data      : {
                user   : user,
                action : 'edit'
            }
        });

        this.dialogRef.afterClosed()
            .subscribe(response => {
            this.sessionHelper.removeBykey("newUserId"); 
               if(this.filterBy=='APPROVED'){
                 this.usersService.getUsers(null,null);
               }
               else{
                 this.usersService.getPendingUsers(null,null);
               }          
            });
    }

    /**
     * Delete Contact
     */
    
    deleteUser(contact)
    {
        this.confirmDialogRef = this.dialog.open(FuseConfirmDialogComponent, {
            disableClose: false
        });

        this.confirmDialogRef.componentInstance.confirmMessage = 'Are you sure you want to delete?';

        this.confirmDialogRef.afterClosed().subscribe(result => {
            if ( result )
            {
                let usersArray:number[] = new Array();
                usersArray.push(contact.id);
                this.usersService.deleteUser(usersArray);
            }
            this.confirmDialogRef = null;
        });

    }

    onSelectedChange(contactId)
    {
        this.usersService.toggleSelectedContact(contactId,this.filterBy);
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

        this.usersService.updateUserData(this.user);
    }
}

export class FilesDataSource extends DataSource<any>
{
    constructor(private usersService: UsersService)
    {
        super();
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<any[]>
    {
        return this.usersService.onUsersChanged;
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
