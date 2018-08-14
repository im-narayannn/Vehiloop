import { Component, OnInit,Inject,Input, SimpleChanges, SimpleChange } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {AccountAddress} from './accound-address.model';
import {AccountAddressService} from './account-address.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {CommonSearchService} from '../../../../../../core/services/commonsearch.service';
import {Location} from '@angular/common';
import {AddressDTO} from '../../../outlets/outlet.model';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material';
import {Address,City,Country,State} from '../../../../side-components/outlets/outlet.model'
@Component({
    selector   : 'outlet-address-tab',
    templateUrl: './account-address.component.html',
    styleUrls  : ['./account-address.component.scss'],
    animations : fuseAnimations,
    providers  :[AccountAddressService]
})
export class OutletAddressComponent implements OnInit
{

  form: FormGroup;
  formErrors: any;
  accountAddress:Address=new Address();

  selectedCountryId:any;
  selectedCityId:number;
  selectedStateId:number;

  country:Country=new Country();
  state: State=new State();
  city: City= new City();

  countries: Country[]=[];
  states: State[] = [];
  cities: City[] = [];

  @Input() data:Address;

  ngOnChanges(changes: SimpleChanges) {

    for (let propName in changes) {
      if(propName=="data"){
         this.data =changes[propName].currentValue;
         this.initValues();
      }
      // let change = changes[propName];
      // let curVal  = JSON.stringify(change.currentValue);
      // let prevVal = JSON.stringify(change.previousValue);
      //
      //    console.log(curVal);
      //    console.log(prevVal);
    }

    // const name: SimpleChange = changes.name;
    // console.log('prev value: ', name.previousValue);
    // console.log('got name: ', name.currentValue);
    //this._name = name.currentValue.toUpperCase();
  }
  initValues(){
    if(this.data != null && this.data != undefined){
      this.accountAddress = this.data;
      this.city  = this.accountAddress.city;
      this.state = this.accountAddress.city.state;
      this.country= this.accountAddress.city.state.country;
    }
    else{
      this.accountAddress=new Address();
      this.city=new City();
      this.state= new State();
      this.country=new Country();
    }
  }

  constructor(
    private formBuilder: FormBuilder,
    private fuseConfig: FuseConfigService,
    private commonSearchService: CommonSearchService,
    private sessionHelper: SessionHelperService,
    private accountAddressService:AccountAddressService,
    private location:Location,
    private router:Router,
    // public dilogRef:MatDialogRef<OutletAddressComponent>,
    // @Inject(MAT_DIALOG_DATA) public data: any
  )
  {
    this.getCountries();
      // Reactive form errors

      this.initValues();
      this.formErrors = {
          address   : {},
          address2  : {},
          city      : {},
          state     : {},
          postalCode: {},
          country   : {}
      };
  }

  // onNoClick(): void {
  //   this.dilogRef.close();
  // }
  // close(){
  //   this.dilogRef.close();
  // }
  // onFormSubmit(){
  //   this.dilogRef.close(this.accountAddress);
  // }

  ngOnInit(){

    this.form = this.formBuilder.group({
        // company   : [
        //     {
        //         value   : 'Google',
        //         disabled: true
        //     }, Validators.required
        // ],
        address   : ['', Validators.required],
        address2  : ['', Validators.required],
        city      : ['', Validators.required],
        state     : ['', Validators.required],
        postalCode: ['', [Validators.required, Validators.maxLength(10)]],
        country   : [{value:this.selectedCountryId,disabled:true},[Validators.required]]
    });

    this.form.valueChanges.subscribe(() => {
        this.onFormValuesChanged();
    });
  }

  onBack(){
    this.location.back();
  }


  getCountries() {
    this.commonSearchService.getCountries().subscribe(
      httpResponse => {
        this.countries = httpResponse;
        this.country = this.countries[98];
      //  this.form.get('country').setValue(this.accountAddress.city.state.country);
        let countryId=this.country.id;
        this.onSelectCountry(countryId);
      },
      err => {
        console.log(err);
      }
    );
  }

  onSelectCountry(id:number) {
    // this.company.stateId=null;
    // this.company.cityId=null;
    this.commonSearchService.getStatesByCountryId(id).subscribe(
      httpResponse => {
        this.states = httpResponse;
        if(this.accountAddress.city!=null && this.accountAddress.city!=undefined){
          for(let i=0;i<this.states.length;i++){
            let stateLocal=this.states[i];
            if(stateLocal.id == this.accountAddress.city.state.id){
              this.state=stateLocal;
              this.onSelectState(this.state.id);
            }
          }
        }
        // this.state = this.accountAddress.city.state;
        // if(this.state.id != null && this.state.id !=undefined){
        //   this.onSelectState(this.state.id);
        // }
      },

      err => {
        console.log(err);
      }
    );
  }

  onSelectState(id:number) {
    this.commonSearchService.getCitiesByStateId(id).subscribe(
      httpResponse => {
        this.cities = httpResponse;
        if(this.accountAddress!=null && this.accountAddress!=undefined){
          for(let i=0;i<this.cities.length;i++){
            let localCity= this.cities[i];
            if(localCity.id == this.accountAddress.city.id){
              this.city=localCity;
            }
          }
        }
      },
      err => {
        console.log(err);
      }
    );
  }

  onSelectCity(city:City){
    this.accountAddress.city=city;
  }

  onFormValuesChanged()
  {
      for ( const field in this.formErrors )
      {
          if ( !this.formErrors.hasOwnProperty(field) )
          {
              continue;
          }

          // Clear previous errors
          this.formErrors[field] = {};

          // Get the control
          const control = this.form.get(field);

          if ( control && control.dirty && !control.valid )
          {
              this.formErrors[field] = control.errors;
          }
      }
  }


}
