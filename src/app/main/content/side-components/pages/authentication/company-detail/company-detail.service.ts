import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {CompanyDetail} from './company-detail.model';

@Injectable()
export class CompanyDetailService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _accountEndPoint = "accounts/companyDetail/save";
  private _questionEndPoint = "question";


  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getParentCompanies(){
    return this._httpClient.getData(this._accountEndPoint);
  }

  saveCompany(data:CompanyDetail){
    return this._httpClient.postData(this._accountEndPoint,data);
  }

  // save(data : Round){
  //   return this._httpClient.postData(this._roundEndPoint,data);
  // }

  // update(id : number, data : Round){
  //   return this._httpClient.updateData(this._roundEndPoint+"/"+ id,data);
  // }

  searchQuestions(){
    return this._httpClient.getData(this._questionEndPoint);
  }

  delete(id){
    return this._httpClient.deleteData(this._accountEndPoint+"/"+id);
  }



}
