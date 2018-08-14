import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {AddParent} from './add-parent.model';

@Injectable()
export class AccountDetailService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _accountEndPoint = "http://192.168.1.12:8081/user/add/parent";


  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getById(id :number){
    return this._httpClient.getData(this._accountEndPoint+"/"+id);
  }

  updateParent(id:number,data:AddParent){
    return this._httpClient.postData(this._accountEndPoint+"/"+id,data);
  }

  searchQuestions(){
    return this._httpClient.getData(this._accountEndPoint);
  }

  delete(id){
    return this._httpClient.deleteData(this._accountEndPoint+"/"+id);
  }



}
