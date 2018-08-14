import { FuseDemoContentComponent } from '../../../../../core/components/demo/demo-content/demo-content.component';
import { FuseDemoSidenavComponent } from '../../../../../core/components/demo/demo-sidenav/demo-sidenav.component';
import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../core/services/common.service';
import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { BinosService} from './binos.service';
import { UserActivity, CompletedTaskList } from './binos.model';
import {Subscription} from 'rxjs/Subscription';
import {PageState} from '../../../../../core/components/demo/demo-sidenav/pagination.model';
import {fuseAnimations} from '../../../../../core/animations';

import {HttpRestClientService} from '../../../../../core/security/http-client.service';
import {TaskCards,UserConnectivity,Attendance,MapValue, TaskCardsList,LineMap,LineMapObject,AttendanceList,PaginateValue} from './binos.model';

@Component({
    selector   : 'main-dashboard-component',
    templateUrl: './binos.component.html',
    styleUrls  : ['./binos.component.scss'],
    animations   : fuseAnimations
})

export class BinosComponent implements OnInit, OnDestroy,AfterViewInit
{

    userActivity:UserActivity=new UserActivity();
    aUserRouteInfo:UserActivity=new UserActivity();

    @ViewChild(FuseDemoContentComponent) mapComponentHolder:FuseDemoContentComponent;

    timelineEvent:any;

    completedTaskList:CompletedTaskList = new CompletedTaskList();

    singleUserRouteInfoChanged    : Subscription;

    completedTaskListInfoChanged  : Subscription;

    onUserActivityChanged         : Subscription;

    onBackChanged                 : Subscription;

    isUserList :boolean = true;

    isChildInitialize:boolean;

    pageState:PageState=new PageState();

    maxDate:Date=new Date();

    serviceData:Subscription;
    search="";

    taskDay:string="";

    currentDaytasks:TaskCards=new TaskCards();
    previousDaytasks:TaskCards=new TaskCards();
    pendingTask:TaskCards= new TaskCards();

    usersAttendance:Attendance=new Attendance();
    selectedDate:Date=new Date();

    userConnectivity:UserConnectivity=new UserConnectivity();

    totalPendingTaskTodayPercentage     :number =0;
    totalPendingTaskYesterDayPercentage :number =0;

    mapValues:MapValue[]= new Array<MapValue>();
    mapObject:LineMapObject = new LineMapObject();

    pendingTaskMap  :LineMap[] = new Array<LineMap>();
    attendanceGraph   :LineMap[] = new Array<LineMap>();

    view: any[] = [180, 120];

    showOutlet:string = null;


    showXAxis = true;
    showYAxis = true;
    gradient = false;
    showLegend = false;
    showXAxisLabel = false;
    xAxisLabel = 'Country';
    showYAxisLabel = false;
    yAxisLabel = 'Population';
    totalOnlineUserPercentage =0;

    autoScale=true;

    colorScheme = {
      domain: ['#42BFF7', '#C6ECFD', '#C7B42C', '#AAAAAA']
    };

    widget5 = {
        view    : [120, 130],
        currentRange  : 'TW',
        xAxis         : false,
        yAxis         : false,
        gradient      : false,
        legend        : false,
        showXAxisLabel: false,
        xAxisLabel    : 'Days',
        showYAxisLabel: false,
        yAxisLabel    : 'Isues',
        scheme        : {
            domain: ['#42BFF7', '#C6ECFD', '#C7B42C', '#AAAAAA']
        },
    }

    resultDays:string[]=['Today','Yesterday'];
    constructor( private binosService:BinosService,
                 private httpClient:HttpRestClientService,
                 private commonService:CommonService)
    {
      this.isUserList = true;
    }

    ngOnInit(){
      this.onUserActivityChanged = this.binosService.onUserActivityChanged.subscribe(
        (response:UserActivity)=>{
          if(response){
            this.userActivity = response;
            this.isUserList = true;
          }
        }
      )
      this.singleUserRouteInfoChanged = this.binosService.singleUserRouteInfoChanged.subscribe(
        value=>{
          if(value){
            this.aUserRouteInfo = value;
            this.isUserList = false;
          }
        }
      );

      this.onBackChanged = this.binosService.onBackChanged.subscribe(
        value=>{
          if(value){
            this.binosService.searchUserActivities(null,null,value);
          }
        }
      )


      this.completedTaskListInfoChanged = this.binosService.completedTaskListInfoChanged.subscribe(
        value=>{
          if(value){
            this.completedTaskList = value;
          }
        }
      )

      this.initilizeData();
    }

    initilizeData(){
      this.taskDay= this.resultDays[0];
      this.getInitialTasks();
      this.getOnlineOfflineUsers();
      this.getUsersAttendance();
     // this.getPendingTaskGraphMethod();
      //this.getAttendanceGraph();

    }

    ngAfterViewInit(){
      this.isChildInitialize = true;
    }


    // getAttendanceGraph(){
    //   this.binosService.getAttendanceGraph().subscribe(
    //     response=>{
    //       if(response){
    //         this.parseAttandanceGraph(response);
    //       }
    //     }
    //   )
    // }
    parseAttandanceGraph(response:AttendanceList){
      this.attendanceGraph = new Array<LineMap>();
      this.mapValues = new Array<MapValue>();
      // this.mapObject = new LineMapObject();
      if(response.content!=undefined){
        response.content.forEach(value=>{
          let mapValue=new MapValue();
          let date=new Date(value.date);
          mapValue.name   = date.getDate().toString();
          mapValue.value  = value.presentUsers;
          this.mapValues.push(mapValue);
        });
      }
      let lineMapObject= new LineMap();
      lineMapObject.name    = "Present User";
      lineMapObject.series  = this.mapValues;
      this.attendanceGraph.push(lineMapObject);
    }

    parseGraphResponse(response:TaskCardsList){
      this.pendingTaskMap=new Array<LineMap>();
      this.mapValues = new Array<MapValue>();
      // this.mapObject = new LineMapObject();
      if(response.content!=undefined){
        response.content.forEach(value=>{
          let mapValue=new MapValue();
          let date =new Date(value.date);
          mapValue.name   = date.getDate().toString();
          mapValue.value  = value.pendingTask;
          this.mapValues.push(mapValue);
        });
      }
      let lineMapObject= new LineMap();
      lineMapObject.name    = "Pending";
      lineMapObject.series  = this.mapValues;
      this.pendingTaskMap.push(lineMapObject);
    }


    getOnlineOfflineUsers(){
      this.binosService.getOnlineOfflineUsers().subscribe(
        httpResponse=>{
          this.userConnectivity=httpResponse;
          if(this.userConnectivity){
            this.setTotalOnlineUserPercentage(this.userConnectivity);
          }
        },
        error=>{
          this.httpClient.showMessage(COMMON_ERROR_MESSAGE);
        }
      )
    }

    onTimeLineChanged(event:any){
      if(event){
        this.timelineEvent = event;
      }
    }

    // getUsers(page:number,size:number,searchParams?:string){
    //   this.binosService.searchUserActivities(page,size,this.selectedDate,searchParams).subscribe(
    //     (httpResponse:UserActivity)=>{
    //       if(httpResponse.content!=undefined){
    //         httpResponse.content.forEach(value=>{
    //           if(value.firstAttendanceIn){
    //             value.firstAttendanceIn = this.commonService.convertGMTtoLocal(new Date(value.firstAttendanceIn)).toString();
    //           }
    //           if(value.lastAttendanceOut){
    //             value.lastAttendanceOut = this.commonService.convertGMTtoLocal(new Date(value.lastAttendanceOut)).toString();
    //           }
    //           if(value.lastTimestamp){
    //             value.lastTimestamp = this.commonService.convertGMTtoLocal(new Date(value.lastTimestamp)).toString();
    //           }
    //           if(value.recordedOn){
    //             value.recordedOn    = this.commonService.convertGMTtoLocal(new Date(value.recordedOn)).toString();
    //           }
    //           if(value.firstAttendanceIn){
    //             let date=new Date(value.firstAttendanceIn);
    //             value.firstAttendanceIn=date.getHours()+":"+date.getMinutes();
    //           }
    //           if(value.lastAttendanceOut){
    //             let date= new Date(value.lastAttendanceOut);
    //             value.lastAttendanceOut = date.getHours()+":"+date.getMinutes(); 
    //           }
              
    //         });
    //         this.userActivity = httpResponse;
    //       }
    //     }
    //   );
    // }

    getUsersAttendance(){
      this.binosService.getUsersAttendance().subscribe(
        httpResponse=>{
          this.usersAttendance=httpResponse;
        }
      )
    }


    dateChange(){
    }


    setTotalOnlineUserPercentage(onlinePercentage:UserConnectivity){
      if(onlinePercentage.totalUsers!=null && onlinePercentage.totalUsers!=undefined && onlinePercentage.totalUsers!=0){
        this.totalOnlineUserPercentage= <any>((onlinePercentage.onlineUsers/onlinePercentage.totalUsers)*100).toFixed(1);
      }
    }
    setTotalTaskPercentage(taskCards:TaskCards,day:string){
      if(day=='Today'){
          this.totalPendingTaskTodayPercentage = <any>((taskCards.completedTask/taskCards.totalTask) * 100).toFixed(1);
      }
      else{
        this.totalPendingTaskYesterDayPercentage = <any>((taskCards.completedTask/taskCards.totalTask) *100).toFixed(1);
      }
    }

    
    getInitialTasks(){
      this.getTask(this.taskDay);
      this.getTask(this.resultDays[1]);
      this.getPendingTask(); 
    }



    getPendingTask(){
      this.binosService.getPendingTask().subscribe(
        response=>{
          this.pendingTask= response;
        }
      );
    }

    getPercentageOfCompletion(result,total){
      //console.log(result+"  test "+total);
      return total = 0 || total == undefined || total == null ? 0 : ((result/total)*100);
    }

    getTask(value:string){
      this.binosService.getTasks(value).subscribe(
        httpResponse=>{
          if(value=='Today'){
              this.currentDaytasks=httpResponse;
              if(this.currentDaytasks){
                this.setTotalTaskPercentage(this.currentDaytasks,value);
              }
          }
          else{
              this.previousDaytasks=httpResponse;
              if(this.previousDaytasks){
                this.setTotalTaskPercentage(this.previousDaytasks,value);
              }
          }
        }
      );
    }

    paginationValueChange(value:PaginateValue){
      this.binosService.searchUserActivities(value.pageIndex,value.pageSize);
    }

    onPendingTaskCardFlip(){

    }

    changeLayer(){
      this.isUserList = !this.isUserList;
    }

    ngOnDestroy(){
      this.isUserList = false; 
      
      this.onUserActivityChanged.unsubscribe();
      this.singleUserRouteInfoChanged.unsubscribe();
      this.completedTaskListInfoChanged.unsubscribe();
      this.onBackChanged.unsubscribe();
      this.onUserActivityChanged = null;
      this.onBackChanged = null;
      
    }
}
 