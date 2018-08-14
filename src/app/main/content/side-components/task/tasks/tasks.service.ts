import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot,Router, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient,HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {Task,ManagerTasks} from '../task.model';
import { of } from 'rxjs/observable/of';

@Injectable()
export class TasksService implements Resolve<any>
{

    onManagerTasksChanged: BehaviorSubject<{}> = new BehaviorSubject({});
    
    _managerAllTasksURL="tasks/task/getAllTask";
    _deleteTask="tasks/task/deleteTask"


    // url="tasks/task/getAllTask";

    managerTasks:ManagerTasks;
    constructor(
        private httpClientService:HttpRestClientService,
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
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | any
    {
        let params=route.params;
        if(params.toString()=="new"){
          this.router.navigate(["/xyloop/tasks/new"]);
        }
        else{
          this.getTasks(null,null);
        }
    }



    getTasks(currentPage:number,pageSize:number){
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
       this.httpClientService.search(this._managerAllTasksURL,httpParams).subscribe(
         httpResponse=>{
           this.managerTasks=httpResponse;
           this.onManagerTasksChanged.next(this.managerTasks);
         },
         error=>{
           console.log(" Error occured");

         }
       );
    }

    deleteTask(id:number){
      this.httpClientService.deleteData(this._deleteTask+"/"+id).subscribe(
        httpResponse=>{
          this.httpClientService.showMessage("Task Deleted Successfully");
          this.getTasks(null,null);
        },
        error=>{
          this.httpClientService.showMessage(error);
        }
      )
    }

    // getUsers():Observable<User[]>{
    //
    //
    //
    //
    //   this.users=USERS;
    //
    //   this.onUserChanged.next(this.users);
    //   return of(this.users);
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
