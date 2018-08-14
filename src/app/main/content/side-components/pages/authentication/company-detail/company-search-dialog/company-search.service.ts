import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../../core/security/http-client.service';
import {Company} from './company-search.model';

@Injectable()
export class CompanySearchService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _companyEndPoint = "company/all";
  private _companyFindByName="companyDetail/findByname";
  private _questionEndPoint = "question";


  search(searchParams :string){
    //let params=new HttpParams().set("name",searchParams);
    return this._httpClient.getData(this._companyFindByName+"/"+searchParams);
  }

  getParentCompanies(){
    return this._httpClient.getData(this._companyEndPoint);
  }

  saveAccount(id:number,data:Company){
    return this._httpClient.postData(this._companyEndPoint+"/"+id,data);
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
    return this._httpClient.deleteData(this._companyEndPoint+"/"+id);
  }



}
