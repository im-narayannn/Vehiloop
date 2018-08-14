import { Injectable, Inject } from '@angular/core';
import {HttpRestClientService} from '../security/http-client.service';

@Injectable()
export class CommonSearchService{

constructor(private _httpClient: HttpRestClientService){

}

private _countryEndPoint = 'accounts/geo/countries';
private _ststeEndPoint = 'accounts/geo/states';
private _cityEndPoint = 'accounts/geo/cities'

public getCountries(){
  return this._httpClient.getData(this._countryEndPoint);
}

public getStatesByCountryId(countryId : number){
  return this._httpClient.getData(this._ststeEndPoint+"/"+countryId);
}

public getCitiesByStateId(stateId : number){
  return this._httpClient.getData(this._cityEndPoint+"/"+stateId);
}

}
