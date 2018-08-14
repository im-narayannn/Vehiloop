
import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../../core/services/common.service';
import { Country, State, City} from '../../outlet-new.model';
import { CommonSearchService } from '../../../../../../core/services/commonsearch.service';
import { Injectable, OnDestroy } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {OutletSearch} from '../../outlet-new.model';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';

@Injectable()
export class OutletService implements Resolve<any> , OnDestroy
{
    routeParams: any;
    outlet: OutletSearch;
    onOutletChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onOutletListChanged: BehaviorSubject<any> = new BehaviorSubject({});

    onCountriesChanged: BehaviorSubject<Country[]> = new BehaviorSubject([]);
    onStatesChanged: BehaviorSubject<State[]> = new BehaviorSubject([]);
    onCitiesChanged: BehaviorSubject<City[]> = new BehaviorSubject([]);
    savedOutletIdChanged: BehaviorSubject<any> = new BehaviorSubject(null);

    countries:Country[] = [];
    states:State[] = [];
    cities:City[] = [];

  //18/id";
    findOutletByIdURL="accounts/outlet/find";
    saveOutletURL="accounts/outlet/save/new"//?by=99";
    updateOutletURL="accounts/outlet/update/0";
    constructor(
        private http: HttpClient,
        private httpRestClient:HttpRestClientService,
        private router:Router,
        private sessionHelper:SessionHelperService,
        private commonSerarchSearvice:CommonSearchService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {
      this.getCountries();
    }

    getIndianStates(countries:Country[]){
      for(let i=0;i<this.countries.length;i++){
        let country = this.countries[i];
        if(country.name.toLocaleLowerCase() == 'india'){
          this.getStatesByCountryId(country.id);
          break;
        }
        
      }
    }

    getCountries(){
      this.commonSerarchSearvice.getCountries().subscribe(
        (response:Country[])=>{
          this.countries = response;
          this.getIndianStates(this.countries);  
          this.onCountriesChanged.next(this.countries);
        },
        error=>{
          this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
        }
      
      );
    }

    getStatesByCountryId(id:number){
      this.commonSerarchSearvice.getStatesByCountryId(id).subscribe(
        (response:State[])=>{
          this.states = response;
          this.onStatesChanged.next(response);
        },
        error=>{
          this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
        }
      )
    }

    getCityByStateId(id:number){
      this.commonSerarchSearvice.getCitiesByStateId(id).subscribe(
        (response:City[])=>{
          this.cities = response;
          this.onCitiesChanged.next(response);
        }  
      )
    }


    getManagerId():number{
      let currentUser=<any>this.sessionHelper.get('username');
      let managerId=null;
      if(currentUser!=null || currentUser!=undefined){
        managerId  = currentUser.userId;
      }
      return managerId;
    }

    setOutletIdInLocalhost(httpResponse:any){
      if(httpResponse.id != null && httpResponse.id != undefined ){
        this.sessionHelper.set("outletId",httpResponse.id);
      }
    }

      saveOrUpdateOutlet(data:OutletSearch){
        if(data.id==null || data.id == undefined){
          let managerId = this.getManagerId();
          let httpParam:HttpParams = new HttpParams().set("by",""+managerId).set("isManager",""+true);
          this.httpRestClient.postData(this.saveOutletURL,data,httpParam).subscribe(
                httpResponse=>{
                  this.setOutletIdInLocalhost(httpResponse);
                  this.savedOutletIdChanged.next(httpResponse);
                  this.onOutletChanged.next(true);
                  this.httpRestClient.showMessage(" Outlet saved Successfully.");
                },
                error=>{
                  this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                  this.onOutletChanged.next(false);
                  this.sessionHelper.removeBykey("outletId");
                }
          );
        }
        else{
            this.httpRestClient.updateData(this.updateOutletURL,data).subscribe(
                  httpResponse=>{
                    this.setOutletIdInLocalhost(httpResponse);
                    this.onOutletChanged.next(true);
                    this.httpRestClient.showMessage("Outlet Updated Successfully");
                  },
                  error=>{
                    this.onOutletChanged.next(false);
                    this.sessionHelper.removeBykey("outletId");
                    this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                  }
            );
        }

    }


    addOutlet(outlet)
    {
        return new Promise((resolve, reject) => {
            this.http.post('api/e-commerce-products/', outlet)
                .subscribe((response: any) => {
                    resolve(response);
                }, reject);
        });
    }

    ngOnDestroy(){
      if(this.onOutletChanged){
        this.onOutletChanged.unsubscribe();
      }
      if(this.onOutletListChanged){
        this.onOutletListChanged.unsubscribe();
      }
    }
}
