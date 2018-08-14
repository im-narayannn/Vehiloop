import { Component, OnDestroy, OnInit, ViewEncapsulation, AfterViewInit,ViewChild} from '@angular/core';
import { OutletService } from './outlet.service';
import { fuseAnimations } from '../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FuseUtils } from '../../../../../core/fuseUtils';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';
import {Outlet,STATUS,Status,Address,City,State,Country,OutsetSearchAddress} from '../outlet.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {MatDialog} from '@angular/material';
import {OutletAddressComponent} from '../../pages/authentication/outlet-address-dialog/account-address.component';


@Component({
    selector     : 'outlet-create-edit',
    templateUrl  : './outlet.component.html',
    styleUrls    : ['./outlet.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class OutletComponent implements OnInit, OnDestroy, AfterViewInit
{
    outlet = new Outlet();
    onOutletChanged: Subscription;
    pageType: string;
    outletForm: FormGroup;
    statuses:Status=STATUS;
    outletList:Outlet[];
    onOutletListChanged: Subscription;
    @ViewChild('data') outletAddressComponent:OutletAddressComponent;

    constructor(
        private outletService: OutletService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        private location: Location,
        public dialog:MatDialog
    )
    {

    }

    ngOnInit()
    {
        // Subscribe to update product on changes
        this.onOutletListChanged=this.outletService.onOutletListChanged.subscribe(
          httpResponse=>{
            this.outletList=httpResponse;

          }
        );
        this.onOutletChanged =
            this.outletService.onOutletChanged
                .subscribe(outlet => {

                    if ( outlet )
                    {
                        this.outlet = outlet;//new Outlet(outlet);
                        this.pageType = 'edit';
                        this.ngAfterViewInit();
                    }
                    else
                    {
                        this.pageType = 'new';
                        this.outlet = new Outlet();
                        this.outlet.address=new Address();
                        this.outlet.address.city=new City();
                        this.outlet.address.city.state=new State();
                        this.outlet.address.city.state.country=new Country();
                    }

                    this.outletForm = this.createOutletForm();
                });

    }



    ngAfterViewInit(){

    }

    openAddressDialog(e:any):void{
      // e.preventDefault();
      // let dialogRef = this.dialog.open(OutletAddressComponent, {
      //   width: '450px',
      //   data: { value: this.outlet.address}
      // });
      //
      // dialogRef.afterClosed().subscribe(result => {
      //   if(result!=null || result !=undefined){
      //     this.outlet.address=result;
      //   }
      // });

    }

    saveOutlet(){
      this.outletService.saveOutlet(this.outlet);
    }

    updateOutlet(){
      this.outletService.updateOutlet(this.outlet);
    }

    createOutletForm()
    {
        return this.formBuilder.group({
            contactNumber            : [this.outlet.contactNumber],
            contactPerson            : [this.outlet.contactPerson],
            contactPersonDesignation : [this.outlet.contactPersonDesignation],
            outletName               : [this.outlet.name],
            category                 : [this.outlet.category],
            // agents            : [this.outlet.agents]
        });
    }

    // openOutletAddressDialog(){
    //
    // }

    saveOrUpdateOutlet()
    {
        const data = this.outletForm.getRawValue();
        data.handle = FuseUtils.handleize(data.name);
        this.outletService.saveOrUpdateOutlet(data)
            .then(() => {

                // Trigger the subscription with new data
                this.outletService.onOutletChanged.next(data);

                // Show the success message
                this.snackBar.open('Outlet saved', 'OK', {
                    verticalPosition: 'top',
                    duration        : 2000
                });
            });
    }


    ngOnDestroy()
    {
        this.onOutletChanged.unsubscribe();
    }
}
