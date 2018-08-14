import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot,Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient ,HttpParams} from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {Task} from '../task.model';
import {TaskComponent} from './task.component';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {Module,STATUSES} from '../task.model'
import {SessionHelperService} from '../../../../../core/security/session-helper.service';


@Injectable()
export class TaskService implements Resolve<any>
{
    routeParams: any;
    task: any;
    moduleList:Module[];
    onTaskChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onModuleListChange:BehaviorSubject<any> = new BehaviorSubject({});
    onOutletListChanged: BehaviorSubject<{}> = new BehaviorSubject({});

    onUsersListChanged: BehaviorSubject<{}> = new BehaviorSubject({});

    taskSaveURL="tasks/task/saveTask";
    taskByIdURL="tasks/task/getTaskById";
    moduleListURL="accounts/module/list";
    allTasksOfManager="tasks/task/getTaskByDate";
    updateTaskURL="tasks/task/updateTask";
    findAllOutletURL="accounts/outlet/list/all";
    getAllUsers="accounts/user/child"

    taskList:Task[];



    // users:User[]=USERS;
    constructor(private router:Router,private httpRestClient:HttpRestClientService,private sessionHelper:SessionHelperService)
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

        //this.getModules();
        this.getUsers();
        this.getAllOutlets();
        if(this.routeParams.id==='new'){
            this.onTaskChanged.next(false);
        }
        else{
          this.httpRestClient.getData(this.taskByIdURL+"/"+this.routeParams.id).subscribe(
                httpResponse=>{
                  this.task=httpResponse;
                  this.onTaskChanged.next(httpResponse);
                }
          );
        }
    }

    getUsers(){
      let user:any=this.sessionHelper.get("username");
      this.httpRestClient.getData(this.getAllUsers+"/"+user.userId).subscribe(
            httpResponse=>{
              this.onUsersListChanged.next(httpResponse);
            }
      );
    }

    getAllOutlets(){
      let params=new HttpParams().set("size","100");
      this.httpRestClient.search(this.findAllOutletURL,params).subscribe(
            httpResponse=>{
              this.onOutletListChanged.next(httpResponse.content);
            }
      );
    }

    getTasks(){

      let user:any=this.sessionHelper.get("username");
      // let params=new HttpParams().set("userId",""+userId);
      return this.httpRestClient.getData(this.allTasksOfManager+"/"+user.userId).subscribe(
        httpResponse=>{
          this.taskList=httpResponse;
          this.onTaskChanged.next(httpResponse);
        },
        error=>{
          // this.httpRestClient.showMessage("Some Error occured. Please try again.");
        }
      );
    }
    getModules(){
      return this.httpRestClient.getData(this.moduleListURL).subscribe(
        httpResponse=>{
          this.moduleList=httpResponse;
          this.onModuleListChange.next(this.moduleList);
        },
        error=>{
          this.httpRestClient.showMessage("Some Error occured. Please try again.");
        }
      );
    }

    updateTask(task:Task){
      this.httpRestClient.updateData(this.updateTaskURL+"/"+task.id,task).subscribe(
        httpResponse=>{
          this.router.navigate(["/xyloop/tasks"]);
        },
        error=>{
          console.log(" error "+error);
        }
      )
    }

    addTask(task:Task)
    {
      let user:any=this.sessionHelper.get("username");
      task.createdBy=user.userId;
      task.status=<any>"OPEN";
      return this.httpRestClient.postData(this.taskSaveURL,task).subscribe(
        httpResponse=>{
          this.httpRestClient.showMessage("Task Saved Successfully");
          this.router.navigate(["/xyloop/tasks"]);
        },
        error=>{
          this.httpRestClient.showMessage("Some Error occured. Please try again.");

        }
      );
    }
}
