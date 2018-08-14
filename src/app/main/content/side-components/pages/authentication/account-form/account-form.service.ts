import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {AccountDetail, AccountDetailSave,AccountDetailUpdate} from './account-form.model';

@Injectable()
export class AccountDetailService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _accountEndPoint = "accounts/user/detail/save";
  private _accountUpdateEndPoint = "accounts/user/detail/update";
  private _questionEndPoint = "question";


  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getById(id :number){
    return this._httpClient.getData(this._accountEndPoint+"/"+id);
  }

  saveAccount(id:number,data:AccountDetail){
    //data.id=null;
    let accountDetailsSave=this.convertToAccountDetail(data);
    return this._httpClient.postData(this._accountEndPoint+"/"+id,accountDetailsSave);
  }
  updateAccountDetails(data:AccountDetail){
    if(data.update){
      let accountUpdate:AccountDetailUpdate = this.convertToAccountUpdate(data);
      return this._httpClient.updateData(this._accountUpdateEndPoint,accountUpdate);
    }
    else{
      let accountDetailsSave=this.convertToAccountDetail(data);
      return this.saveAccount(data.id,data);
    }
  }

  convertToAccountDetail(data: AccountDetail): AccountDetailSave{
    let accountSave= new AccountDetailSave();
    accountSave.firstName = data.firstName;
    accountSave.lastName  = data.lastName;
    accountSave.middleName= data.middleName;
    return accountSave;
  }
  convertToAccountUpdate(data: AccountDetail): AccountDetailUpdate{
    let accountUpdate= new AccountDetailUpdate();
    accountUpdate.firstName = data.firstName;
    accountUpdate.lastName  = data.lastName;
    accountUpdate.middleName= data.middleName;
    accountUpdate.id        = data.id;
    return accountUpdate;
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
