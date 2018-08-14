import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient,HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {User,Outlet,Role} from '../user.model';
import {UserComponent} from './user.component';
import {SessionHelperService} from '../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';


@Injectable()
export class UserService implements Resolve<any>
{
    routeParams: any;
    user: any;
    onUserChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onUserIdChanged: BehaviorSubject<any> = new BehaviorSubject({});
    userByIdURL:string="accounts/user/detail"
    updateUserURL:string="accounts/user/update";
    getUserByMobileNumberURL:string="accounts/user/find/by";

    constructor(
        private httpRestClient: HttpRestClientService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {

        this.routeParams = route.params;
        if(this.routeParams.id==='new'){
            this.onUserChanged.next(false);
        }
        else{
          this.onUserIdChanged.next(this.routeParams.id);
          this.httpRestClient.getData(this.userByIdURL+"/"+this.routeParams.id).subscribe(
                httpResponse=>{
                  this.user=httpResponse;
                  this.onUserChanged.next(httpResponse);
                }
          );
        }
        // return new Promise((resolve, reject) => {
        //
        //     Promise.all([
        //         this.getUser()
        //     ]).then(
        //         () => {
        //             resolve();
        //         },
        //         reject
        //     );
        // });
    }

    getUserByMobileNumber(value:number){
      return this.httpRestClient.getData(this.getUserByMobileNumberURL+"/"+value);
    }


    updateUser(user)
    {

            this.httpRestClient.postData(this.updateUserURL, user)
                .subscribe((response: any) => {

                }
          );
    }
}
