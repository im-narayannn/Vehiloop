import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import { Subscription } from 'rxjs/Subscription';
import { MatDialog } from '@angular/material';

import {fuseAnimations} from '../../../../core/animations';

import { UserCreateEditFormDialogComponent } from './user-form/user-form.component';
import { UsersService } from './users.service';

@Component({
    selector     : 'manager-clients',
    templateUrl  : './users.component.html',
    styleUrls    : ['./users.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class UsersComponent implements OnInit, OnDestroy
{
    hasSelectedUsers: boolean;
    searchInput: FormControl;
    dialogRef: any;
    onSelectedContactsChangedSubscription: Subscription;
    onUserCSVSaved:Subscription;
    constructor(
        private usersService: UsersService,
        public dialog: MatDialog
    )
    {
        this.searchInput = new FormControl('');
    }

    newUser()
    {
        this.dialogRef = this.dialog.open(UserCreateEditFormDialogComponent, {
            panelClass: 'contact-form-dialog',
            data      : {
                action: 'new'
            }
        });

        this.dialogRef.afterClosed()
            .subscribe((response: FormGroup) => {
                if ( !response )
                {
                    return;
                }

                this.usersService.updateContact(response.getRawValue());

            });

    }

    ngOnInit()
    {
        this.onSelectedContactsChangedSubscription = this.usersService.onSelectedUsersChanged
                .subscribe(selectedUsers => {
                    if(selectedUsers){
                        this.hasSelectedUsers = selectedUsers.length > 0;
                    }
                });

        this.onUserCSVSaved = this.usersService.onUserCSVSaved.subscribe(
                    value=>{
                        if(value){
                            this.hasSelectedUsers = false;
                            this.usersService.getUsers(null,null);;
                        }
                    }
                )
        this.searchInput.valueChanges
            .debounceTime(600)
            .distinctUntilChanged()
            .subscribe(searchText => {
                this.usersService.getUsers(null,null,searchText.trim());
            });
    }

    onCSVUpload(){
        this.hasSelectedUsers=true;
        this.usersService.onUploadCSVChanged.next(true);
    }

    ngOnDestroy()
    {
        this.onSelectedContactsChangedSubscription.unsubscribe();
    }
}
