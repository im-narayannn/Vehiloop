import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {AccountDetail} from './account.model';

@Injectable()
export class AccountDetailService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _accountEndPoint = "accounts/user/detail/save";
  private _questionEndPoint = "question";


  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getById(id :number){
    return this._httpClient.getData(this._accountEndPoint+"/"+id);
  }

  saveAccount(id:number,data:AccountDetail){
    return this._httpClient.postData(this._accountEndPoint+"/"+id,data);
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
