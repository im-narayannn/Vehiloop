import { query } from '@angular/animations';
import { Component, OnDestroy, OnInit, ViewEncapsulation, ElementRef } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import { Subscription } from 'rxjs/Subscription';
import { MatDialog } from '@angular/material';

import {fuseAnimations} from '../../../../core/animations';

import { OutletFormDialogComponent } from './outlet-form/outlet-form.component';
import { OutletNewService, APPROVED } from './outlet-new.service';

@Component({
    selector     : 'outlet-new-component',
    templateUrl  : './outlet-new.component.html',
    styleUrls    : ['./outlet-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class OutletNewComponent implements OnInit, OnDestroy
{
    hasSelectedOutlets: boolean;
    uploadCSV:boolean;
    searchInput: FormControl;
    dialogRef: any;

    onSelectedContactsChangedSubscription: Subscription;
    onOutletCSVSaved:Subscription;
    onOutletListChanged:Subscription;
    onFilterChangedSubscription:Subscription;

    filterBy:string = APPROVED;
    
    searchKeyword:string='';
    constructor(
        public outletService: OutletNewService,
        public dialog: MatDialog,
        private elementRef:ElementRef
    )
    {
        this.searchInput = new FormControl('');
    }

    newOutlet()
    {
        this.dialogRef = this.dialog.open(OutletFormDialogComponent, {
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
            });
        }

    ngOnInit()
    {
        this.onSelectedContactsChangedSubscription =
            this.outletService.onSelectedOutletsChanged
                .subscribe(selectedOutlets => {
                    this.hasSelectedOutlets = selectedOutlets.length > 0;
        });

        this.onOutletCSVSaved = this.outletService.onOutletCSVSaved.subscribe(
            value=>{
                if(value){
                    this.hasSelectedOutlets = false;
                    this.outletService.getOutlets();
                }
            }
        );

        this.onFilterChangedSubscription = this.outletService.onFilterChanged.subscribe(
            value=>{
              if(value){
                this.filterBy = value;
              }
            }
          )


        this.searchInput.valueChanges
            .debounceTime(600)
            .distinctUntilChanged()
            .subscribe(searchText => {
                    this.outletService.getOutlets(null,null,searchText,this.filterBy);
               // this.outletService.onSearchTextChanged.next(searchText);
            });
    }

    onCSVUpload(){
        this.hasSelectedOutlets=true;
        this.outletService.onUploadCSVChanged.next(true);
    }

    searchOutletsByKeyword(keywords:string){

    }

    searchUsersByKeyword(){
      // this.usersService.getUsers(null,null,this.searchKeyword.trim());
      //console.log(" value inside search  = "+this.searchKeyword);
      // setTimeout(()=>{
      //
      //
      // },2000);
    }

    ngOnDestroy()
    {
        this.onSelectedContactsChangedSubscription.unsubscribe();
        this.onOutletCSVSaved.unsubscribe();
        this.onFilterChangedSubscription.unsubscribe();
    }
}
