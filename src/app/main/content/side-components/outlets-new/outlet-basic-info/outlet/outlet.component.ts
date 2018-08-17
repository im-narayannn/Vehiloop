import { Customer } from './../../outlet-new.model';
import { LeafletChooseLocationDialog } from './../../../../../../core/components/leaflet-choose-location-dialog/leaflet-outlet-dialog.component';

import { Component,Input,Output, EventEmitter,OnDestroy,SimpleChanges,OnInit, ViewEncapsulation, AfterViewInit,ViewChild, OnChanges} from '@angular/core';
import { OutletService } from './outlet.service';
import { fuseAnimations } from '../../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';
import {Outlet,Address,City,State,Country,OutletSearch} from '../../outlet-new.model';
import {MatDialog} from '@angular/material';


@Component({
    selector     : 'outlet-new-basic-info',
    templateUrl  : './outlet.component.html',
    styleUrls    : ['./outlet.component.scss'],
    animations   : fuseAnimations
})
export class OutletComponent implements OnInit,  AfterViewInit,OnChanges,OnDestroy
{
    
    pageType: string;
    customerForm: FormGroup;
    outletList:Outlet[];

    countries:Country[] =[];
    states:State[]      =[];
    cities:City[]       =[];

    userChoosedLocation:string;

    
    // @ViewChild('data') outletAddressComponent:OutletAddressComponent;
    @Output() basicOutletValid: EventEmitter<boolean> = new EventEmitter();
    @Input('customer') customer:Customer;
    

    outletFormErrors: any;

    onOutletListChanged: Subscription;
    onCustomerChanged: Subscription;


    onCountriesChanged: Subscription;
    onStatesChanged: Subscription;
    onCitiesChanged: Subscription;
   // Observable string streams


    ngOnChanges(changes: SimpleChanges){
      for (let propName in changes) {
        let change = changes[propName];
        if(propName=='customer'){
          this.customer=change.currentValue;
         // this.initializeAddress();
        }
      }
    }
    // initializeAddress(){
    //     if(this.outletSearch.address == null || this.outletSearch.address ==undefined){
    //         this.outletSearch.address = new Address();
    //         this.outletSearch.address.city = new City();
    //         this.outletSearch.address.country = new Country();
    //         this.outletSearch.address.state = new State();    
    //     }
    //     if(this.outletSearch.address.city == null){
    //         this.outletSearch.address.city = new City();
    //     }
    //     this.customerForm = this.createOutletForm();
    // }


    constructor(
        private outletService: OutletService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        public dialog:MatDialog
    )
    {
        this.outletService.getCountries();
    }



    ngOnInit()
    {
        // Subscribe to update product on changes

        this.customerForm = this.createOutletForm();

        // this.onCountriesChanged = this.outletService.onCountriesChanged.subscribe(
        //     (value:Country[])=>{
        //         if(value.length>0){
        //             this.countries = value;
        //             this.countries.forEach(value=>{
        //                 if(value.name.trim().toLowerCase() == 'india'){
        //                     this.outletSearch.address.country = value;
        //                 }
        //             })
                    
        //         }
        //     }    
        // );

        

        
        // this.onStatesChanged = this.outletService.onStatesChanged.subscribe(
        //     (value:State[])=>{
        //         if(value.length>0){
        //             this.states = value;
        //             this.states.forEach(value=>{
        //                 if(this.outletSearch.address.state){
        //                     if(value.id == this.outletSearch.address.state.id){
        //                         this.outletSearch.address.state = value;
        //                         console.log(value.id);
        //                         console.log(this.outletSearch.address.state.id);
        //                     }
        //                 }
        //             });
        //         }
        //     }    
        // );
        
        this.onCitiesChanged = this.outletService.onCitiesChanged.subscribe(
            (value:City[])=>{
                if(value.length>0){
                    this.cities = value;
                }
            }    
        );

        this.customerForm.valueChanges.subscribe(() => {
            if(this.customerForm.valid){
              this.basicOutletValid.emit(true);
            }
            else{
              this.basicOutletValid.emit(false);
            }
        });


        this.onCustomerChanged =
            this.outletService.onCustomerChanged
                .subscribe(outlet => {

                    if ( outlet )
                    {
                        this.basicOutletValid.emit(true);
                    }
                    else
                    {
                       this.basicOutletValid.emit(false);
                    }
                });

    }



    ngAfterViewInit(){

    }

    getIndiaCountryObject(name:string){
        return name.trim().toLocaleLowerCase() == 'india';
    }

    getCityByStateId(state:State){
        console.log(state);
        this.outletService.getCityByStateId(state.id);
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

    onSetUserLocation(){
        let dialogRef = this.dialog.open(LeafletChooseLocationDialog, {
            width: '62%',
            height:'80%'
          });
        // dialogRef.afterClosed().subscribe(result => {
        //     // if(result){
        //     //     this.outletSearch.latitude = result.lat;
        //     //     this.outletSearch.longitude = result.lng;
        //     //     this.userChoosedLocation = this.outletSearch.latitude+','+this.outletSearch.longitude;
        //     // }
        //    console.log(`Dialog result: ${result}`); // Pizza!
        // });
                  
    }

    saveOrUpdateOutlet(){
      this.outletService.saveOrUpdateOutlet(this.customer);
    }

    ngOnDestroy(){
        this.onCustomerChanged.unsubscribe();
        if(this.onCountriesChanged){
            this.onCountriesChanged.unsubscribe();
        }
    }

    createOutletForm()
    {
        return this.formBuilder.group({
            mobile                   : [this.customer.mobile],
            name                     : [this.customer.name],
            email                    : [this.customer.email]
        });
    }

    // openOutletAddressDialog(){
    //
    // }

    // saveOrUpdateOutlet()
    // {
    //     const data = this.outletForm.getRawValue();
    //     data.handle = FuseUtils.handleize(data.name);
    //     this.outletService.saveOrUpdateOutlet(data)
    //         .then(() => {
    //
    //             // Trigger the subscription with new data
    //             this.outletService.onCustomerChanged.next(data);
    //
    //             // Show the success message
    //             this.snackBar.open('Outlet saved', 'OK', {
    //                 verticalPosition: 'top',
    //                 duration        : 2000
    //             });
    //         });
    // }
}
