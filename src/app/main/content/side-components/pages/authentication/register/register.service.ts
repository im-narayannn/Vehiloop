import { CommonService } from './../../../../../../core/services/common.service';
import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {Account,AddParent} from './register.model';

@Injectable()
export class RegistrationService {

  constructor(private _httpClient: HttpRestClientService,private commonService:CommonService) {

  }

  //private _accountEndPoint = "accounts/user/save";
  private _accountEndPoint = "accounts/user/new/save";
  private _questionEndPoint = "question";
  private _child_parent_EndPoint= "accounts/user/add/parent";
  private _accountFindByIdEndPoints = "accounts/user/find/userId";
  private _accountDetailsEndPoints  = "accounts/user/detail";
  private _updateRegistrationEndPoints = "accounts/user/updateAccount";///2332"


  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getById(id :number){
    return this._httpClient.getData(this._accountFindByIdEndPoints+"/"+id);
  }

  getAccountDetails(id:number){
    return this._httpClient.getData(this._accountDetailsEndPoints+"/"+id);
  }

  createAccount(data:Account,params?:HttpParams){
    return this._httpClient.postData(this._accountEndPoint,data,params);
  }

  addParent(data:AddParent){
    return this._httpClient.updateData(this._child_parent_EndPoint,data);
  }

  updateRegistrationData(data:Account){
    return this._httpClient.updateData(this._updateRegistrationEndPoints+"/"+this.commonService.getManagerId(),data);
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
