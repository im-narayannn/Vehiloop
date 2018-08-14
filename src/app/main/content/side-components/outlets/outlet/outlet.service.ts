import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {Outlet} from '../outlet.model';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';

@Injectable()
export class OutletService implements Resolve<any>
{
    routeParams: any;
    outlet: Outlet;
    onOutletChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onOutletListChanged: BehaviorSubject<any> = new BehaviorSubject({});

  //18/id";
    findOutletByIdURL="accounts/outlet/find";
    saveOutletURL="accounts/outlet/save/new";
    updateOutletURL="accounts/outlet/update";
    constructor(
        private http: HttpClient,
        private httpRestClient:HttpRestClientService,
        private router:Router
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
      //  this.getAllOutlets();
        if(this.routeParams.id==="new"){
          this.onOutletChanged.next(false);
        }
        else{
          this.httpRestClient.getData(this.findOutletByIdURL+"/"+this.routeParams.id+"/id").subscribe(
                httpResponse=>{
                  this.outlet=httpResponse;
                  this.onOutletChanged.next(httpResponse);
                }
          );
        }
    }

    updateOutlet(data:Outlet){
      this.httpRestClient.updateData(this.updateOutletURL,data).subscribe(
            httpResponse=>{
              //this.onOutletListChanged.next(httpResponse);
              this.router.navigate(["/xyloop/outlets"]);
            }
      );
    }

    saveOutlet(data:Outlet){
      this.httpRestClient.postData(this.saveOutletURL,data).subscribe(
            httpResponse=>{
              //this.onOutletListChanged.next(httpResponse);
              this.router.navigate(["/xyloop/outlets"]);
            }
      );
    }
    saveOrUpdateOutlet(outlet)
    {
        return new Promise((resolve, reject) => {
            this.http.post('api/e-commerce-products/' + outlet.id, outlet)
                .subscribe((response: any) => {
                    resolve(response);
                }, reject);
        });
    }

    addOutlet(outlet)
    {
        return new Promise((resolve, reject) => {
            this.http.post('api/e-commerce-products/', outlet)
                .subscribe((response: any) => {
                    resolve(response);
                }, reject);
        });
    }
}
