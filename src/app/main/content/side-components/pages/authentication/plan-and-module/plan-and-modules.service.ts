import { Injectable } from '@angular/core';
// import { URLSearchParams } from '@angular/http';
import {HttpParams} from '@angular/common/http';
import {URLSearchParams} from '@angular/http';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {Module,Plan} from './plan-and-modules.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {ActivatedRouteSnapshot,RouterStateSnapshot, Resolve} from '@angular/router'
import { Observable } from 'rxjs/Observable';

@Injectable()
export class PlanAndModulesService implements Resolve<any>
{
    products: any[];
    onUserChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onModulesChanged: BehaviorSubject<any> = new BehaviorSubject({});

    modules:Module[];

    _userEndPoints="accounts/user/child";
    private _module_list_endpoint = "accounts/module/list";
    private _plan_module_save_url="accounts/plan/modules/save";
    private _questionEndPoint = "question";


  constructor(private _httpClient: HttpRestClientService) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | any
  {
      return this.getAllModules().subscribe(
        httpResponse=>{
          this.modules=httpResponse;
          this.onModulesChanged.next(this.modules);
        }
      );
  }


  search(searchParams :HttpParams){
    return this._httpClient.search(this._module_list_endpoint,searchParams);
  }

  getAllModules(){
    return this._httpClient.getData(this._module_list_endpoint);
  }

  savePlan(data:Plan){
    return this._httpClient.postData(this._plan_module_save_url,data);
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
    return this._httpClient.deleteData(this._module_list_endpoint+"/"+id);
  }



}
