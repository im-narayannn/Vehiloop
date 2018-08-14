import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { MarkerSpecs } from './../../../../../core/components/leaflet-component/leaflet-map.model';
import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../core/services/common.service';
import { Injectable } from '@angular/core';
import {HttpParams} from '@angular/common/http';
import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {SessionHelperService} from '../../../../../core/security/session-helper.service';
import {Router} from '@angular/router';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';

import { CompletedTaskList } from './binos.model';

import {UserActivity,UserConnectivity,TaskCardsList,MapValue,User} from './binos.model';




@Injectable()
export class BinosService implements Resolve<any> {

  constructor(private _httpClient: HttpRestClientService,
              private sessionHelper:SessionHelperService,
              private router:Router, private commonService :CommonService ) {

  }

  private _userActivityEndpoints        = 'binos/user-activity/getUsersByManagerId';
  private taskURL                       = "tasks/task/getTaskStatsByManagerId";
  private onlineOfflineUsersEndPoints   = "binos/user-activity/getOnlineUsersCountByManagerId";
  private getParticularUserEndPoints    = "binos/user-activity/getRouteHistoryDataByUserId";//99";

  private getUsersAttendanceEndPoints   = "binos/user-activity/getUsersAttendanceCountByManagerId";
  // private getAttendanceGraphEndPoints   = "binos/user-activity/getUsersAttendanceCountForGraphByManagerId";

  // private getPendingTaskGraphEndPoints  = "tasks/task/getTaskStatsForGraphByManagerId";
  private completedTaskListEndPoints    = "tasks/task/getLastCompletedTaskListByManagerId";
  private singleUserCompletedTaskListEndPoints = "tasks/task/getCompletedTaskListByAssigneeId";
  _managerApprovedOutlets         = "accounts/outlet/managerId/";

  _userOutlets                    = "accounts/outlet/outlet/"///23?status=APPROVED"


  taskCardsList     : TaskCardsList=new TaskCardsList();
  CompletedTaskList : CompletedTaskList;

  onUserChanged                 : BehaviorSubject<any>            = new BehaviorSubject(null);
  onUserActivityChanged         : BehaviorSubject<any>            = new BehaviorSubject(null);
  onPendingTaskMapValuesChanged : BehaviorSubject<any>            = new BehaviorSubject(null);
  singleUserRouteInfoChanged    : BehaviorSubject<any>            = new BehaviorSubject(null);
  completedTaskListInfoChanged  : BehaviorSubject<any>            = new BehaviorSubject(null);
  onTimelineChanged             : BehaviorSubject<any>            = new BehaviorSubject(null);
  onBackChanged                 : BehaviorSubject<any>            = new BehaviorSubject(null);

  onBackChangedPreviousDate     : BehaviorSubject<any>            = new BehaviorSubject(null);

  lefletComponent               : BehaviorSubject<any>            = new BehaviorSubject(null);
  onPlayActivated               : BehaviorSubject<any>            = new BehaviorSubject(null);
  singleUserLocationOnMap       : BehaviorSubject<any>            = new BehaviorSubject(null);

  
  onManagerOutletChanges:BehaviorSubject<any>          = new BehaviorSubject(null);

  onUserOutletChanges:BehaviorSubject<any>             = new BehaviorSubject(null);


  userActivity:UserActivity = new UserActivity();;
  mapValues:MapValue[]= new Array<MapValue>();

  aUserRouteInfo    : UserActivity        = new UserActivity();
  completedTaskList : CompletedTaskList   = new CompletedTaskList();

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
  {
    // this.getPendingTaskGraph();
      // let currentPage=1;
      // let numberOfPages=5;
      this.searchUserActivities();
      this.getManagerOutlets();
      this.getCompletedTaskList();
  }

  getCompletedTaskListOfAllUser(){
    let managerId = this.commonService.getManagerId();
    if(managerId){
      return this._httpClient.getData(this.completedTaskListEndPoints+"/"+managerId);
    }
  }

  getCompletedTaskList(){
    this.getCompletedTaskListOfAllUser().subscribe(
      (response:CompletedTaskList)=>{
        if(response){
          this.parseCompletedTaskList(response);
          this.completedTaskList = response;
        }
      },
      error=>{
        this._httpClient.showMessage(" Something went wrong. Please try later ");
      }
    )
  }

  getSingleUserCompletedTaskList(id:number,date:Date){
    let dfString = this.commonService.convertDateTimeLocalToGMT(true,null,date);
    let dtString = this.commonService.convertDateTimeLocalToGMT(false,null,date);
    let params = new HttpParams().set("completedf",dfString).set("completedt",dtString);
    return this._httpClient.search(this.singleUserCompletedTaskListEndPoints+"/"+id,params);
  }


  getPendingTask(){  
    let managerId = this.commonService.getManagerId();
    return this._httpClient.getData(this.taskURL+"/"+managerId);
  }

  getTasks(taskDay:string){
    let dfString = "";
    let dtString = "";
    if(taskDay=='Yesterday'){
      dfString = this.commonService.convertDateTimeLocalToGMT(true,1);
      dtString = this.commonService.convertDateTimeLocalToGMT(false,1); 
    }
    else{
      dfString = this.commonService.convertDateTimeLocalToGMT(true);
      dtString = this.commonService.convertDateTimeLocalToGMT(false); 
    }

    let httpParams:HttpParams=new HttpParams().set("df",dfString).set("dt",dtString);
    let managerId = this.commonService.getManagerId();
    return this._httpClient.search(this.taskURL+"/"+managerId,httpParams);
  }

  getOnlineOfflineUsers():Observable<UserConnectivity>{
    let managerId =  this.commonService.getManagerId();
    return this._httpClient.getData(this.onlineOfflineUsersEndPoints+"/"+managerId);
  }

  searchUserActivities(currentPage?:number,pageSize?:number,date?:Date,searchParams?:string){
     let managerId = this.commonService.getManagerId();
    currentPage = this.commonService.getCurrentPage(currentPage);
    pageSize    = this.commonService.getPageSize(pageSize);
    let dfString = this.commonService.convertDateTimeLocalToGMT(true,null,date);
    let dtString = this.commonService.convertDateTimeLocalToGMT(false,null,date);
    let httpParams:HttpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString())
                                              .set("df",dfString).set("dt",dtString);
    if(searchParams){
      httpParams = httpParams.append('searchKeyword',searchParams);
    }
    this._httpClient.search(this._userActivityEndpoints+"/"+managerId,httpParams).subscribe(
      (httpResponse:UserActivity)=>{
        if(httpResponse.content!=undefined){
          httpResponse.content.forEach(value=>{
            if(value.firstAttendanceIn){
              let attendanceInDate = this.commonService.convertGMTtoLocal(new Date(value.firstAttendanceIn)).toString();
              value.firstAttendanceIn = this.commonService.getShortTime(attendanceInDate);
            }
            if(value.lastAttendanceOut){
              let attendanceOutDate = this.commonService.convertGMTtoLocal(new Date(value.lastAttendanceOut)).toString();
              value.lastAttendanceOut = this.commonService.getShortTime(attendanceOutDate);
            }
            if(value.lastTimestamp){
              value.lastTimestamp = this.commonService.convertGMTtoLocal(new Date(value.lastTimestamp)).toString();
            }
            if(value.recordedOn){
              value.recordedOn    = this.commonService.convertGMTtoLocal(new Date(value.recordedOn)).toString();
            }
            // if(value.firstAttendanceIn){
            //   let date=new Date(value.firstAttendanceIn);
            //   value.firstAttendanceIn=date.getHours()+":"+date.getMinutes();
            // }
            // if(value.lastAttendanceOut){
            //   let date= new Date(value.lastAttendanceOut);
            //   value.lastAttendanceOut = date.getHours()+":"+date.getMinutes(); 
            // }
            
          });
          this.userActivity = httpResponse;
          this.onUserActivityChanged.next(httpResponse);
        }
      },
      error=>{
         this._httpClient.showMessage(COMMON_ERROR_MESSAGE);
      }
    );

  }

  getTimeline(timeline:any){
    console.log(" timeline inside of service "+timeline);
  }



  getSingleUserInfo(user:User,selectedDate:Date){
    if(user!=null && user!=undefined){
      this.getParticularUserInfo(user.userId,selectedDate).subscribe(
        (httpResponse:UserActivity)=>{
          //console.log(" user info");
          if(httpResponse.content){
            if(httpResponse.content.length == 0){
              this._httpClient.showMessage("Not Route found for \""+user.firstName+" "+user.lastName+"\"");
            }
            else{
                let validRoute = this.commonService.getValidUserRoute(httpResponse.content);
                if(validRoute.length>0){
                  validRoute.forEach(value=>{
                  value.recordedOn = this.commonService.convertGMTtoLocal(new Date(value.recordedOn)).toString();
                });
                this.aUserRouteInfo=validRoute;
                this.aUserRouteInfo.singleUserData=new User();
                this.aUserRouteInfo.singleUserData=user;
    
                this.singleUserRouteInfoChanged.next(validRoute);
              }
              else{
                this._httpClient.showMessage("Not Route found for \""+user.firstName+" "+user.lastName+"\"");
              }
            }
          }
        }
      );
      
      this.getSingleUserCompletedTaskList(user.userId,selectedDate).subscribe(
        (response:CompletedTaskList)=>{
          if(response.content){
            this.parseCompletedTaskList(response);
            this.completedTaskList = response;
            this.completedTaskListInfoChanged.next(this.completedTaskList);
          }
        }
      )
    }
    else{
      this.aUserRouteInfo=null;
      this.completedTaskList = null;
      // this.searchUserActivities();
      // this.getCompletedTaskList();
    }
  }

  parseCompletedTaskList(response:CompletedTaskList){
    if(response.content){
      response.content.forEach(
        value=>{
          if(value.completedOn){
            value.completedOn = this.commonService.convertGMTtoLocal(value.completedOn);
          }
          if(value.dueDate){
            value.dueDate  = this.commonService.convertGMTtoLocal(value.dueDate);
          }
        }
      )
    }
  }



  getParticularUserInfo(id:number,date:Date){
    let dfString = "";
    let dtString = "";

    dfString = this.commonService.convertDateTimeLocalToGMT(true,null,date);
    dtString = this.commonService.convertDateTimeLocalToGMT(false,null,date);

    let httpParams:HttpParams=new HttpParams().set("df",dfString).set("dt",dtString);
    return this._httpClient.search(this.getParticularUserEndPoints+"/"+id,httpParams);
  }

  getManagerOutlets(){
    let managerId = this.commonService.getManagerId();
    let httpParams = new HttpParams().set("size","9999999").set("page","0");
    this._httpClient.search(this._managerApprovedOutlets+managerId,httpParams).subscribe(
        value=>{
            if(value){
                this.onManagerOutletChanges.next(value);
            }
        }
    )
  }

getUserOutlets(userId:number){
    let httpParams = new HttpParams().set("size","9999999").set("page","0").set("status","APPROVED");
    this._httpClient.search(this._userOutlets+userId,httpParams).subscribe(
        value=>{
            if(value){
                this.onUserOutletChanges.next(value);
            }
        }
    )
}


  getUsersAttendance(fromDate?:Date,toDate?:Date){
    let dfString = "";
    let dtString = "";
    dfString = this.commonService.convertDateTimeLocalToGMT(true,null,fromDate);
    dtString = this.commonService.convertDateTimeLocalToGMT(false,null,toDate);
    let managerId=this.commonService.getManagerId();
    let httpParams:HttpParams=new HttpParams().set("df",dfString).set("dt",dtString);
    return this._httpClient.search(this.getUsersAttendanceEndPoints+"/"+managerId,httpParams);
  }


}
