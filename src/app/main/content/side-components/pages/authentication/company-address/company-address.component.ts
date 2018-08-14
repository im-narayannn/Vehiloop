import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {CompanyAddress} from './company-address.model';
import {CompanyAddressService} from './company-address.service';
import {Router,ActivatedRoute,Route} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {CommonSearchService} from '../../../../../../core/services/commonsearch.service';
import {Location} from '@angular/common';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
@Component({
    selector   : 'company-address',
    templateUrl: './company-address.component.html',
    styleUrls  : ['./company-address.component.scss'],
    animations : fuseAnimations,
    providers  :[CompanyAddressService]
})
export class CompanyAddressComponent implements OnInit
{

  form: FormGroup;
  formErrors: any;
  companyAddress:CompanyAddress=new CompanyAddress();

  selectedCountryId:any;
  selectedCityId:number;
  selectedStateId:number;

  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];
  companyDetailId:number;

  constructor(
    private formBuilder: FormBuilder,
    private fuseConfig: FuseConfigService,
    private commonSearchService: CommonSearchService,
    private sessionHelper: SessionHelperService,
    private accountAddressService:CompanyAddressService,
    private location:Location,
    private activatedRoute:ActivatedRoute,
    private router:Router,
    private restClient:HttpRestClientService
  )
  {
    this.companyDetailId=<any>activatedRoute.snapshot.paramMap.get("companyDetailId");
    if(this.companyDetailId==null){
      restClient.showMessage("Please Fill compnay Detail First");
      this.router.navigate(["pages/auth/company-detail"]);
    }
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
          addressLine1   : {},
          cityId      : {},
          state     : {},
          pinCode: {},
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
        addressLine1   : ['', [Validators.required, Validators.maxLength(200)]],
        cityId      : ['', Validators.required],
        pinCode: ['', [Validators.required, Validators.maxLength(10)]],
        country   : [{value:this.selectedCountryId,disabled:true},[Validators.required]],
        state:['',Validators.required]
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
        this.countries=httpResponse;
        this.selectedCountryId=this.countries[98].id;
        this.form.get('country').setValue(this.selectedCountryId);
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
    this.commonSearchService.getStatesByCountryId(this.selectedCountryId).subscribe(
      httpResponse => {
        this.states = httpResponse;
      },
      err => {
        console.log(err);
      }
    );
  }


  onSelectState() {
    this.commonSearchService.getCitiesByStateId(this.selectedStateId).subscribe(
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
    this.companyAddress.accountId=userId;
    this.companyAddress.companyDetailId=this.companyDetailId;
    this.companyAddress.billingAddress=null;
    this.companyAddress.primaryAddress=null;
    this.companyAddress.shippingAddress=null;
    this.companyAddress.latitude=0;
    this.companyAddress.longitude=0;
    this.accountAddressService.saveAccountAddress(this.companyAddress).subscribe(
      httpResponse=>{
        this.router.navigate(["pages/auth/create-plan"]);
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
