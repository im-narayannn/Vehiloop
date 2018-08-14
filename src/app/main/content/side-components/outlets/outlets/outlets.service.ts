import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient,HttpParams} from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {Outlet} from '../outlet.model';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';

@Injectable()
export class OutletsService implements Resolve<any>
{
    outlets: any[];
    onOutletsChanged: BehaviorSubject<any> = new BehaviorSubject({});
    outletSerarchURL="accounts/outlet/list/all";
    outletDeleteURL="accounts/outlet/remove";
    constructor(
        private http: HttpClient,
        private router:Router,
        private sessionHelper:SessionHelperService,
        private httpRestClient:HttpRestClientService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */

     resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | any
     {  
        let params=route.params;
        if(params.toString()=="new"){
          this.router.navigate(["/xyloop/outlets/new"]);
        }
        else{
          this.getOutlets(null,null);
        }
     }

        getOutlets(currentPage:number,pageSize:number){
          //let currentUser=<any>this.sessionHelper.get('currentUser');
          //let userId=currentUser.userId;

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
           this.httpRestClient.search(this.outletSerarchURL,httpParams).subscribe(
             httpResponse=>{
               this.outlets=httpResponse;
               this.onOutletsChanged.next(httpResponse);
             },
             error=>{
               console.log(" Error occured");
             }
           );
        }

        delete(id:number){
          this.httpRestClient.deleteData(this.outletDeleteURL);
        }

        // getOutlets():Observable<Outlet[]>{
        //   this.outlets=OUTLETS;
        //   this.onOutletsChanged.next(this.outlets);
        //   return of(this.outlets);
        //
        // }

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
