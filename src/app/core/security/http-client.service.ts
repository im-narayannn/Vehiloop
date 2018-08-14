import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { SessionHelperService } from './session-helper.service';
import { API_END_POINT } from './global';
import {HttpClient,HttpHeaders,HttpParams} from '@angular/common/http';
import {MatSnackBar} from '@angular/material';
import {AccessToken} from '../../main/content/side-components/model';

import 'rxjs/add/operator/map';
import 'rxjs/add/operator/catch';
import { Subscriber } from 'rxjs/Subscriber';

const httpOptions = {
  headers: new HttpHeaders({
      'Content-Type':  'application/json'
  })
};


@Injectable()
export class HttpRestClientService {

  ajaxInitiated:boolean = false;

  _loginEndPoint = 'uaa/oauth/token';
  refreshTokenCall:boolean=false;
  constructor(
    private http: HttpClient,
    private sessionHelper: SessionHelperService,
    private router: Router,
    private snackBar:MatSnackBar
  ) {
    this.apiEndpoint = API_END_POINT;
  }

  numberOfAjexCalls:number=0;
  private apiEndpoint: String;
  ajaxIntiated:BehaviorSubject<any> = new BehaviorSubject(false);

  createAuthorizationHeader(headers: HttpHeaders) {
    headers.set('Content-Type', 'application/x-www-form-urlencoded');
    //headers.set("testjwtclientid","XY7kmzoNzl100");
    if(this.sessionHelper.get('token') != null){
      headers.set('Authorization','Bearer '+this.sessionHelper.get('token'));
      //headers.append('Authorization', 'Bearer '+this.sessionHelper.get('token'));
    }
  }

  getApiUrl(route: String): string {
    return this.apiEndpoint + "" + route;
  }

  getSampleFile(url:string){
    let sessionUser:AccessToken=this.sessionHelper.get("username");
    let authHeaders = new HttpHeaders().set("Authorization", "Bearer "+sessionUser.access_token);
    //this.createAuthorizationHeader(authHeaders);
    this.showSpinner();
    //console.log('From getData Authorization : ' + authHeaders.get('Authorization'));
    return this.http.get(this.getApiUrl(url),{
      headers:authHeaders,
      withCredentials:true,
    }).map(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return res;
      // window.onload(res.)
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    });
  }

  getData(url: string) {
    //let authHeaders = new HttpHeaders().set('Content-Type','application/json');
    let headers:HttpHeaders=this.setAuthHeaders(url);
    //this.createAuthorizationHeader(authHeaders);
    this.showSpinner();
    //console.log('From getData Authorization : ' + authHeaders.get('Authorization'));
    return this.http.get(this.getApiUrl(url),{
      headers:headers,
      withCredentials:true
    }).map(res => {
      this.hideSpinner();

      //CHECK THE ERROR TYPE
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    });
  }

  // getImage(imageUrl: string): Observable<File> {
  //     return this.previousHttp.get(imageUrl, { responseType: ResponseContentType.Blob })
  //       .map((res:Response) => res.blob())
  //       .catch(res=>{
  //         this.processHttpCode(res);
  //         return Observable.throw(res);
  //     });
  // }

  getImage(imageUrl: string): Observable<any> {
    let headers:HttpHeaders = this.setAuthHeaders(imageUrl);
    this.showSpinner();
      return new Observable((observer: Subscriber<any>) => {
        let objectUrl: string = null;

        this.http
                .get(imageUrl, {
                    headers: headers,
                    responseType: 'blob'
                })
                .subscribe(m => {
                    objectUrl = URL.createObjectURL(m);
                    observer.next(objectUrl);
                  this.hideSpinner();
                });
        return () => {
          if(objectUrl){
            URL.revokeObjectURL(objectUrl);
            objectUrl = null;
          }
        };
      });
  }

  search(url: string, params: HttpParams) {
    //let authHeaders = new HttpHeaders().set('Content-Type','application/json');
    let headers:HttpHeaders=this.setAuthHeaders(url);
  //  this.createAuthorizationHeader(authHeaders);
    this.showSpinner();
    //console.log('From getData Authorization : ' + authHeaders.get('Authorization'));
    return this.http.get(this.getApiUrl(url), {
      headers: headers,
      withCredentials: true,
      params: params
    }).map(res => {
     this.hideSpinner();
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    });
  }

  getRefreshTokenBody():string{
    let sessionUser:AccessToken=this.sessionHelper.get("username");
    let refreshToken=sessionUser.refresh_token;
    let body: string;
    if(refreshToken!=null && refreshToken !=undefined){
        body= 'grant_type=refresh_token&refresh_token=' + refreshToken;
    }
    return body;
  }


  setAuthHeaders(url:string):HttpHeaders{
    let sessionUser:AccessToken=this.sessionHelper.get("username");
    let authHeaders:HttpHeaders;

    if(sessionUser==null || sessionUser==undefined){
      if(url==this._loginEndPoint){
         authHeaders = new HttpHeaders().set("Content-type","application/x-www-form-urlencoded").set("Accept","application/json").set("Authorization", "Basic " + btoa("testjwtclientid" + ':' + "XY7kmzoNzl100"));
      }
      else{
        sessionUser =this.sessionHelper.get("register");
        if(sessionUser==null || sessionUser==undefined){
          this.router.navigate(["/pages/auth/login"]); 
        }
      }
    }
    else{
        authHeaders = new HttpHeaders().set("Content-type","application/json").set("Authorization", "Bearer "+sessionUser.access_token);
    }
    return authHeaders;
  }

  postData(url: string, data: any,params?:HttpParams) {
    let headers:HttpHeaders=this.setAuthHeaders(url);
    this.showSpinner();
    return this.http.post(this.getApiUrl(url),data,{headers:headers,withCredentials:true,params: params}).
    map(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    });
  }


  setHeadersForUploadFile():HttpHeaders{
    let sessionUser:AccessToken=this.sessionHelper.get("username");
    let httpHeaders = new HttpHeaders().set("Authorization", "Bearer "+sessionUser.access_token);
    return httpHeaders;
  }

  uploadFile(url:string,formData:FormData,params?:HttpParams){
    let headers:HttpHeaders=this.setHeadersForUploadFile();
    this.showSpinner();
    return this.http.post(
      this.getApiUrl(url), 
      formData,
      {headers: headers,withCredentials:true,params:params,reportProgress:true,observe:'events'}
    )
      .map((res) => { 
       this.hideSpinner();
        this.processHttpCode(res);
        return res; 
      }).catch(res => {
        this.hideSpinner();
        this.processHttpCode(res);
        return Observable.throw(res);
      });
  }


  updateData(url: string, data: Object) {
    //let authHeaders = new HttpHeaders().set('Content-Type','application/json');
    let headers:HttpHeaders=this.setAuthHeaders(url);
    this.showSpinner();
    return this.http.put(this.getApiUrl(url),data,{headers:headers,withCredentials: true})
    .map(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      return Observable.throw(res.json());
    });
  }

  patchData(url: String, data: Object) {
    let authHeaders = new HttpHeaders().set('Content-Type','application/json');
    this.createAuthorizationHeader(authHeaders);
    this.showSpinner();
    return this.http.patch(this.getApiUrl(url), data, {
      headers: authHeaders,
      withCredentials: true
    }).map(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    })
    ;
  }



  deleteData(url: string ,params?:HttpParams) {
    //let authHeaders = new HttpHeaders().set('Content-Type','application/json');
    let headers:HttpHeaders=this.setAuthHeaders(url);
    //this.createAuthorizationHeader(authHeaders);
    this.showSpinner();
    return this.http.delete(this.getApiUrl(url), {
      headers: headers,
      withCredentials: true,
      params:params
    }).map(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return res;
    }).catch(res => {
      this.hideSpinner();
      this.processHttpCode(res);
      return Observable.throw(res);
    });
  }

  /**
   * spinner methods
   */
  // showSpinner() {

  // }

  // /**
  //  * spinner methods
  //  */
  // hideSpinner() {

  // }
 // Observable string streams

 isAjaxInitiated:BehaviorSubject<boolean> = new BehaviorSubject(false);
 onRefreshingToken:BehaviorSubject<any> = new BehaviorSubject({});

 showSpinner() {
   this.isAjaxInitiated.next(true);
   setTimeout(()=>{
    this.isAjaxInitiated.next(false);
    this.numberOfAjexCalls = 0;
  },5000);
   this.numberOfAjexCalls=this.numberOfAjexCalls+1;
   console.log(this.numberOfAjexCalls);
 }

 /**
  * spinner methods
  */
 hideSpinner() {
   this.numberOfAjexCalls=this.numberOfAjexCalls-1;
   console.log(this.numberOfAjexCalls);
   if(this.numberOfAjexCalls<=0){
      this.isAjaxInitiated.next(false);
      this.numberOfAjexCalls = 0;
   }
 }
  showMessage(message:string){
    this.snackBar.open(message,"OK", {
        verticalPosition: 'top',
        duration        : 3000
    });
  }

  getRefreshToken(response?:any){
    //let afterLoginHitURL=response.url;
    let sessionUser:AccessToken=this.sessionHelper.get("username");
    if(sessionUser!=undefined && sessionUser!=null){
      let authHeaders = new HttpHeaders().set("Content-type","application/x-www-form-urlencoded").set("Accept","application/json").set("Authorization", "Basic " + btoa("testjwtclientid" + ':' + "XY7kmzoNzl100"));
      let body=this.getRefreshTokenBody();
      this.http.post(this.getApiUrl(this._loginEndPoint),body,{headers:authHeaders}).subscribe(
        (httpResponse:any)=>{
          if(httpResponse){
            let token = <any>this.sessionHelper.get("username");
            this.sessionHelper.removeBykey("username");
            this.sessionHelper.set("username",httpResponse);
            let newToken = <any>this.sessionHelper.get("username");
            this.onRefreshingToken.next(token);
          }
        }
      );
    }
  }

  startRefreshTokenProcess(response:any){
    let expireIn:number = response.expires_in-200;
    let timeout= expireIn*1000;
    setInterval(()=>{
      this.getRefreshToken(response);
    },timeout);
  }

  processHttpCode(response: any) {
    if( response==null || response == undefined){
      return;
    }
    if(response.expires_in != undefined){
      if(response.expires_in != null){
        this.startRefreshTokenProcess(response);
      }
    }
    if (response.status == 200) {
      // if (response._body.reloadContext == true) {
      //   this.sessionHelper.setUser(response._body.currentUser);
      // }
      if (response._body == "") {
        this.router.navigate(['/pages/auth/login']);
      }

    }

    if (response.status == 0) {
      this.showMessage("Unable to reach Server. Please Try Again !!");
      // this.toastService.showAppLevelError("Unable to reach the server");
    }

    if (response.status == 401) {
      this.showMessage("Session logged out. Please Login again.");
      this.router.navigate(['/pages/auth/login']);
      // this.sessionHelper.setUser(null);
    }

    if (response.status == 403) {

       this.router.navigate(['/authorization-error']);
    }
    if(response.status == 500){
       this.showMessage("Something went wrong. Please try later.");
      //this.router.navigate(['/pages/errors/error-500']);
    }
    if(response.status==404){
    //  this.router.navigate(['pages/errors/error-404']);
    }
  }
}
