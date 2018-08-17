import { Booking } from './../../todo.model';
import { OutletSearch } from './../../../outlets-new/outlet-new.model';
import { customDateFormatPipe } from '../../../../../../core/pipes/customDateFormatPipe';
import { CommonService } from '../../../../../../core/services/common.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot,Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient ,HttpParams} from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {InnerTaskComponent} from './inner-task.component';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {Task,PRIORITY,STATUSES,TASK_TYPE,Module,Day,DAYS, TaskSchedule,FREQUENCY_TYPE,User,Outlet} from '../../todo.model';
import { DatePipe } from '@angular/common';


@Injectable()
export class InnerTaskService
{
    routeParams: any;
    booking: Booking= new Booking();
    saveOrUpdateTaskVar: Booking = new Booking();

    users:User[]=[];
    outlets:Outlet[] = [];

    moduleList:Module[];
    onTaskChanged: BehaviorSubject<any> = new BehaviorSubject({});

    onBookingChanged:BehaviorSubject<any> = new BehaviorSubject(null);

    onModuleListChange:BehaviorSubject<any> = new BehaviorSubject({});
    onOutletListChanged: BehaviorSubject<{}> = new BehaviorSubject(null);

    onUsersListChanged: BehaviorSubject<{}> = new BehaviorSubject(null);
    onTaskAdded : BehaviorSubject<{}> = new BehaviorSubject(null);

    onSelectedOutletChanged:BehaviorSubject<any> = new BehaviorSubject(null);
    onSelectedCustomerChanged  :BehaviorSubject<any> = new BehaviorSubject(null);

    taskSaveURL             = "tasks/task/saveTask";
    taskByIdURL             = "tasks/task/getTaskById";
    moduleListURL           = "accounts/module/list";
    allTasksOfManager       = "tasks/task/getTaskByDate";
    updateTaskURL           = "tasks/task/updateTask";
    approvedOutletOfManager = "accounts/outlet/managerId";
    _userEndPoints                  = "accounts/user";

    approvedUserOfManager   = "accounts/user/child";

    _outletByIdEndPoints            = "accounts/outlet/find"//28/id";;
    _getUserIdBy    :string = "accounts/user/find/userId/";
    _managerUserEndPoint            = "accounts/user/child/"; //managerId;

    taskList:Task[];

    selectedDays:Day[];



    // users:User[]=USERS;
    constructor(private router:Router,private httpRestClient:HttpRestClientService,private sessionHelper:SessionHelperService,private commonService:CommonService)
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
          this.onBookingChanged.next(false);
      }
      else{
        this.httpRestClient.getData(this.taskByIdURL+"/"+this.routeParams.id).subscribe(
            httpResponse=>{
                this.booking=httpResponse;
                this.onBookingChanged.next(httpResponse);
            }
        );
      }
    }

    getUsers(){
      let params=new HttpParams().set("size",""+200);
      let managerId = this.commonService.getManagerId();
      this.httpRestClient.search(this.approvedUserOfManager+"/"+managerId,params).subscribe(
            httpResponse=>{
              this.users = httpResponse.content;
              this.onUsersListChanged.next(httpResponse.content);
            }
      );
    }

    getAllOutlets(searchParams?:string){

      let params=new HttpParams().set("size",""+50);
      if(searchParams!=undefined){
        if(searchParams.trim()!=""){
          params = params.append("searchParameter",searchParams);
        }
      }
      let managerId = this.commonService.getManagerId();
      this.httpRestClient.search(this.approvedOutletOfManager+"/"+managerId,params).subscribe(
            httpResponse=>{
              this.outlets = httpResponse.content;
              this.onOutletListChanged.next(httpResponse.content);
            }
      );
    }

    getSearchParameter(searchParams:string,params:HttpParams){
      if(searchParams!=undefined){
        if(searchParams.trim() != ""){
          params = params.append("searchParameter",searchParams);
        }
      }
      return params;
    }



    getOutletsObservable(searchParams?:string){

      let params=new HttpParams().set("size",""+50);
      params = this.getSearchParameter(searchParams,params);
      let managerId = this.commonService.getManagerId();
      return this.httpRestClient.search(this.approvedOutletOfManager+"/"+managerId,params).map(res=>{
        if(res){
          this.getOutletById(res.outletId);
          
          return res.content;
        }
      });
    }

    getCustomerSearchParams(searchParams:string,params:HttpParams){
      if(searchParams!=undefined){
        if(searchParams.trim() != ""){
          params = params.append("search",searchParams);
        }
      }
      return params;
    }

    getUserObservable(searchParameter:string){
      let params=new HttpParams().set("size",""+50);
      if(searchParameter){
        params = this.getCustomerSearchParams(searchParameter,params);
      }
      let managerId = this.commonService.getManagerId();
      return this.httpRestClient.search(this._userEndPoints+"/"+managerId+"/employees",params).map(res=>{
        if(res){
          this.getUserById(res.currentAssignee);
          return res.content;
        }
      });
      
    }

    // getUsers(currentPage?:number,pageSize?:number,searchParams?:string){
    //   let managerId :number= this.commonService.getManagerId();
    //   currentPage = this.commonService.getCurrentPage(currentPage);
    //   pageSize    = this.commonService.getPageSize(pageSize);
    //   if(searchParams==undefined){
    //     searchParams="";
    //   }
    //   let httpParams:HttpParams=new HttpParams()
    //                   .set("size",pageSize.toString())
    //                   .set("page",currentPage.toString())
    //                   .set("search",searchParams)
    //                   .set("status",APPROVEDOUTLET);
    //    this.httpClientService.search(this._userEndPoints+"/"+managerId+"/employees",httpParams).subscribe(
    //      httpResponse=>{
    //        this.users=httpResponse.content;
    //        this.onUsersChanged.next(httpResponse.content);
    //        this.onUserSearchChanged.next(httpResponse);
    //        this.onFilterChanged.next(APPROVEDOUTLET)
    //        this.filterBy= APPROVEDOUTLET;
    //      },
    //      error=>{
    //        console.log(" Error occured");
    //      }
    //    );
    // }


    getOutletById(outletId:number){
      if(outletId!=null &&outletId != undefined){
        this.httpRestClient.getData(this._outletByIdEndPoints+"/"+outletId+"/id").subscribe(
          (httpResponse:OutletSearch)=>{
            if(httpResponse.id){
              this.onSelectedOutletChanged.next(httpResponse);
            }
          }
        )
      }
    }

    getUserById(id:number){
      if(id){
        this.httpRestClient.getData(this._getUserIdBy+id.toString()).subscribe(
          (response:any)=>{
            if(response){
              this.onSelectedCustomerChanged.next(response);
            }
          }
        )
      }
    }


    getTasks(){

      let managerId = this.commonService.getManagerId();
      return this.httpRestClient.getData(this.allTasksOfManager+"/"+managerId).subscribe(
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
          this.router.navigate(["/xyloop/task-new"]);
        },
        error=>{
          console.log(" error "+error);
        }
      )
    }

    checkDay(){
      if(this.saveOrUpdateTaskVar.taskSchedule.frequencyType.toString()=="DAY"){
        this.saveOrUpdateTaskVar.taskSchedule.frequency="";
        this.selectedDays.forEach((val,i)=>{

          this.saveOrUpdateTaskVar.taskSchedule.frequency=this.saveOrUpdateTaskVar.taskSchedule.frequency+val.name;

          if((this.selectedDays.length!=1) && (i!=this.selectedDays.length-1)){
            this.saveOrUpdateTaskVar.taskSchedule.frequency=this.saveOrUpdateTaskVar.taskSchedule.frequency+",";
          }
        })
      }
  }

  checkDate(){
      if(this.saveOrUpdateTaskVar.taskSchedule.frequencyType.toString()=="ALL"){
        this.saveOrUpdateTaskVar.taskSchedule.startDate = <any>this.commonService.convertDateTimeLocalToGMT(true,null,this.saveOrUpdateTaskVar.taskSchedule.startDate);
        this.saveOrUpdateTaskVar.taskSchedule.endDate   = <any>this.commonService.convertDateTimeLocalToGMT(false,null,this.saveOrUpdateTaskVar.taskSchedule.endDate);
      }
      if(this.saveOrUpdateTaskVar.taskSchedule.frequencyType.toString()=="DATE"){
        let frequencyOfDate=<any>this.saveOrUpdateTaskVar.taskSchedule.frequency;
        console.log(""+this.saveOrUpdateTaskVar.taskSchedule.frequency);
        this.saveOrUpdateTaskVar.taskSchedule.frequency="";
        frequencyOfDate.forEach((val,i)=>{
          let date=new Date(val._d);
          // var datePipe = new DatePipe("en-US");
          // let customDate = datePipe.transform(date, 'yyyy-MM-dd HH:mm:ss');
          let customDate = this.commonService.convertDateTimeLocalToGMT(false,null,val._d);
          this.saveOrUpdateTaskVar.taskSchedule.frequency= this.saveOrUpdateTaskVar.taskSchedule.frequency+customDate;
          if((frequencyOfDate.length!=1) && (i!=frequencyOfDate.length-1)){
            this.saveOrUpdateTaskVar.taskSchedule.frequency=this.saveOrUpdateTaskVar.taskSchedule.frequency+",";
          }
        });
        this.saveOrUpdateTaskVar.taskSchedule.startDate = <any>this.commonService.convertDateTimeLocalToGMT(true,null);
      }
  }


  dateTimeCheckInTask(){
    if(this.saveOrUpdateTaskVar.taskSchedule){
      if(this.saveOrUpdateTaskVar.taskSchedule.frequencyType!=null && this.saveOrUpdateTaskVar.taskSchedule.frequencyType !=undefined){
        this.checkDay();
        this.checkDate();
      }
    }
    if(this.saveOrUpdateTaskVar.pickUpDate!=null && this.saveOrUpdateTaskVar.pickUpDate!=undefined){
      this.saveOrUpdateTaskVar.pickUpDate = <any> this.commonService.convertDateTimeLocalToGMT(null,null,this.saveOrUpdateTaskVar.pickUpDate);
    }
  }

    parseBaseTask(task:Booking){
      let user:any=this.sessionHelper.get("username");
      this.saveOrUpdateTaskVar = new Booking();
      this.saveOrUpdateTaskVar = JSON.parse(JSON.stringify(task));
      if(task.id==null || task.id == undefined){
        this.saveOrUpdateTaskVar.createdBy=user.userId;
      }
      else{
        this.saveOrUpdateTaskVar.updatedBy= user.userId;
      }
      //this.saveOrUpdateTaskVar.taskSchedule = new TaskSchedule();
      // if(task.taskSchedule){
      //   this.saveOrUpdateTaskVar.taskSchedule = new TaskSchedule();
      //   this.saveOrUpdateTaskVar.taskSchedule.endDate       = task.taskSchedule.endDate;
      //   this.saveOrUpdateTaskVar.taskSchedule.frequency     = task.taskSchedule.frequency;
      //   this.saveOrUpdateTaskVar.taskSchedule.frequencyType = task.taskSchedule.frequencyType;
      //   this.saveOrUpdateTaskVar.taskSchedule.id            = task.taskSchedule.id;
      //   this.saveOrUpdateTaskVar.taskSchedule.startDate     = task.taskSchedule.startDate;
      // }
      // this.saveOrUpdateTaskVar.id = task.id;
      // this.saveOrUpdateTaskVar.completedOn = task.completedOn;
      // this.saveOrUpdateTaskVar.currentAssignee = task.currentAssignee;
      // this.saveOrUpdateTaskVar.description     = task.description;
      // this.saveOrUpdateTaskVar.dueDate         = task.dueDate;
      // this.saveOrUpdateTaskVar.moduleId        = task.moduleId;
      // this.saveOrUpdateTaskVar.name            = task.name;
      // this.saveOrUpdateTaskVar.outletId        = task.outletId;
      // this.saveOrUpdateTaskVar.parentTask      = task.parentTask;
      // this.saveOrUpdateTaskVar.priority        = task.priority;
      // this.saveOrUpdateTaskVar.status          = task.status;
      // this.saveOrUpdateTaskVar.taskActivity    = task.taskActivity;
      // this.saveOrUpdateTaskVar.taskOnCompletionInfo = task.taskOnCompletionInfo;
      // this.saveOrUpdateTaskVar.taskType        = task.taskType;
      // this.saveOrUpdateTaskVar.teamId          = task.teamId;
    }


    processTaskInService(booking:Booking,selectedDays:Day[])
    {
      this.parseBaseTask(booking);
      this.selectedDays=selectedDays;
      this.dateTimeCheckInTask();
      this.saveOrUpdateTask();
    }
    saveOrUpdateTask(){
      let user:any=this.sessionHelper.get("username");
      if(this.saveOrUpdateTaskVar.id==null || this.saveOrUpdateTaskVar.id == undefined){
        this.httpRestClient.postData(this.taskSaveURL,this.saveOrUpdateTaskVar).subscribe(
          httpResponse=>{
            this.httpRestClient.showMessage("Task Saved Successfully");
            this.onTaskAdded.next(true);
          },
          error=>{
            this.httpRestClient.showMessage("Something went wrong. Please try later.");
            this.onTaskAdded.next(false);
          }
        );
      }
      else{
        this.httpRestClient.updateData(this.updateTaskURL,this.saveOrUpdateTaskVar).subscribe(
          response=>{
            this.httpRestClient.showMessage("Task Updated Successfully");
            this.onTaskAdded.next(true);
          },
          error=>{
            this.httpRestClient.showMessage("Something went wrong. Please try later.");
            this.onTaskAdded.next(false);
          }
        )
      }
    }

}
