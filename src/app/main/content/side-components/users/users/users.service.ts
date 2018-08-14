import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient,HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {User,Outlet,Role} from '../user.model';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../core/security/session-helper.service';

@Injectable()
export class UsersService implements Resolve<any>
{
    products: any[];
    onUserChanged: BehaviorSubject<any> = new BehaviorSubject({});
    _userEndPoints="accounts/user/find/user";//99/manager";


    users:User[]=[];
    constructor(
        private http: HttpClient,
        private httpClientService:HttpRestClientService,
        private router:Router,
        private sessionHelper:SessionHelperService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    // resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | any
    // {
    //
    //     return this.getUsers();
    //
    // }

    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | any
    {
        let params=route.params;
        if(params.toString()=="new"){
          this.router.navigate(["/xyloop/users/new"]);
        }
        else{
          this.getUsers(null,null);
        }

        // return this.getUsers();

        // return new Promise((resolve, reject) => {
        //
        //     Promise.all([
        //         this.getProducts()
        //     ]).then(
        //         () => {
        //             resolve();
        //         },
        //         reject
        //     );
        // });
    }

    getUsers(currentPage:number,pageSize:number){
       let currentUser=<any>this.sessionHelper.get('username');
       let userId;
       if(currentUser!=null){
         userId=currentUser.userId;
       }
       else{
         this.router.navigate(["/pages/auth/login"]);
       }
       //userId=99;

      if(currentPage!=null && currentPage!=0){
        currentPage=currentPage-1;
      }
      if(currentPage==null){
        currentPage=0;
      }
      if(pageSize==null){
        pageSize=5;
      }
      let httpParams:HttpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
       this.httpClientService.search(this._userEndPoints+"/"+userId+"/manager",httpParams).subscribe(
         httpResponse=>{
           this.users=httpResponse.content;
           this.onUserChanged.next(httpResponse);

         },
         error=>{
           console.log(" Error occured");
         }
       );
      // return this.users;
    }
    // getProducts(): Promise<any>
    // {
    //     return new Promise((resolve, reject) => {
    //         this.http.get('api/e-commerce-products')
    //             .subscribe((response: any) => {
    //                 this.products = response;
    //                 this.onProductsChanged.next(this.products);
    //                 resolve(response);
    //             }, reject);
    //     });
    // }
}
