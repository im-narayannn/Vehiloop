import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {AccountAddress} from './accound-address.model';
import {AccountAddressService} from './account-address.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {CommonSearchService} from '../../../../../../core/services/commonsearch.service';
import {Location} from '@angular/common';
@Component({
    selector   : 'account-address',
    templateUrl: './account-address.component.html',
    styleUrls  : ['./account-address.component.scss'],
    animations : fuseAnimations,
    providers  :[AccountAddressService]
})
export class AccountAddressComponent implements OnInit
{

  form: FormGroup;
  formErrors: any;
  accountAddress:AccountAddress=new AccountAddress();

  selectedCountryId:any;
  selectedCityId:any;
  selectedStateId:any;

  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private fuseConfig: FuseConfigService,
    private commonSearchService: CommonSearchService,
    private sessionHelper: SessionHelperService,
    private accountAddressService:AccountAddressService,
    private location:Location,
    private router:Router
  )
  {
    this.getCountries();
    this.fuseConfig.setSettings({
        layout: {
            navigation: 'none',
            toolbar   : 'none',
            footer    : 'none'
        }
    });
      // Reactive form errors
      this.formErrors = {
          address   : {},
          address2  : {},
          city      : {},
          state     : {},
          postalCode: {},
          country   : {}
      };
  }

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

  getCountryIndia(countries:any[]){
    console.log(countries);
    if(countries){
      for(let i= 0 ;i<countries.length; i++){
        let country = countries[i];
        if(country.name == 'India'){
          return country;
        }
      }
    }
  }

  getCountries() {
    this.commonSearchService.getCountries().subscribe(
      httpResponse => {
        this.countries=httpResponse;
        this.selectedCountryId = this.getCountryIndia(this.countries);
        this.form.get('country').setValue(this.selectedCountryId);
        this.accountAddress.countryId = this.selectedCountryId.id;
        this.onSelectCountry();
      },
      err => {
        console.log(err);
      }
    );
  }

  onSelectCountry() {
    // this.company.stateId=null;
    // this.company.cityId=null;
    this.commonSearchService.getStatesByCountryId(this.accountAddress.countryId).subscribe(
      httpResponse => {
        this.states = httpResponse;
      },
      err => {
        console.log(err);
      }
    );
  }

  onSelectState() {
    console.log(this.selectedStateId);
    this.commonSearchService.getCitiesByStateId(this.accountAddress.stateId).subscribe(
      httpResponse => {
        this.cities = httpResponse;
      },
      err => {
        console.log(err);
      }
    );
  }


  onFormSubmit(){
    let currentUser=<any>this.sessionHelper.get("register");
    let userId=currentUser.userId;
    this.accountAddress.accountId=userId;

    this.accountAddressService.saveAccountAddress(this.accountAddress).subscribe(
      httpResponse=>{
        this.router.navigate(["pages/auth/add-company"]);
      },
      error=>{

      }
    );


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
