import { CommonService } from './../../../../../../core/services/common.service';
import { Injectable, Inject } from '@angular/core';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {LoginRequest} from './login.model';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {AccessToken} from '../../../../side-components/model';
import {Router} from "@angular/router";


@Injectable()
export class LoginService {

  constructor(
      private _httpClient: HttpRestClientService,
      private sessionHelper: SessionHelperService,
      private router:Router,
      private commonService:CommonService) {

  }

  private _loginEndPoint = 'uaa/oauth/token';
  private _signUpEndPoint = 'user/sign-up';
  private _forgetPasswordEndPoint = 'forget-password';
  private _resetPassword = 'reset-password';

  login(request: LoginRequest) {
    this.sessionHelper.removeBykey("username");
    let data:string="grant_type=password&username="+request.username+"&password="+encodeURIComponent(request.password);
    this._httpClient.postData(this._loginEndPoint,data).subscribe(
      (httpResponse:AccessToken) => {
        if(httpResponse!=null && httpResponse!=undefined){
          this.sessionHelper.set("username",httpResponse);
          this.router.navigate(["xyloop/home"]);
          this.sessionHelper.removeBykey('register');
          this.commonService.setLogedInUser();
        }
      },
      err => {
        this._httpClient.showMessage("Username or Password is not Correct. Please try again. ");
        this.sessionHelper.removeBykey("username");
      }
    );
  }

  // signUp(request: User){
  //   return this._httpClient.postData(this._signUpEndPoint, request);
  // }

  forgetPassword(urlSearchParams:any){
    return this._httpClient.search(this._forgetPasswordEndPoint,urlSearchParams);
  }
  // resetPassword(request : PasswordResetRequest){
  //   return this._httpClient.updateData(this._resetPassword+"/"+request.passwordResetToken,request);
  // }
}
