import { Injectable } from '@angular/core';
import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
// import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service'
import {Account} from '../register/register.model';
import {Otp} from './otp.model';

@Injectable()
export class OTPService {

  constructor(private _httpClient: HttpRestClientService) {

  }

  private _accountEndPoint = 'accounts/user/verify/otp';
  private _questionEndPoint = "question";


  // search(searchParams :HttpParams){
  //   return this._httpClient.search(this._accountEndPoint,searchParams);
  // }

  search(searchParams :HttpParams){
    return this._httpClient.search(this._accountEndPoint,searchParams);
  }

  getById(id :number){
    return this._httpClient.getData(this._accountEndPoint+"/"+id);
  }

  verifyOTP(otp:Otp){
    return this._httpClient.postData(this._accountEndPoint,otp);
  }

  resendOTP(data:Account){
    //return this._httpClient.postData(this._accountEndPoint,data);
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
