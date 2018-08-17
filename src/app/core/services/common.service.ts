import { IMAGE_END_POINT } from './../security/global';
import { User } from './../../main/content/side-components/users-new/users.model';
import { TASK_COMPLETED, GPS_OFF_D_BS, AIR_MODE_ON, BREAK_ON, STATIONARY, DRIVING, MOVING } from './../components/demo/binos-frontend.service';
import { UserEvent } from './../../main/content/side-components/dashboard/binos/binos.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { MarkerSpecs } from './../components/leaflet-component/leaflet-map.model';
import { Router } from '@angular/router';
import { HttpParams } from '@angular/common/http';
import { HttpRestClientService } from './../security/http-client.service';
import { SessionHelperService } from './../security/session-helper.service';
import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';

export const COMMON_ERROR_MESSAGE= "Something went wrong. Please try later.";

export const APPROVEDOUTLET = "APPROVED";
export const UNASSIGNEDOUTLET = 'UNASSIGNED';
export const PENDINGOUTLET  = "PENDING";
export const LOGGEDINUSER = 'loggedInUser';
export const DEFAULT_USER_IMAGE_PATH = "assets/images/avatars/profile.jpg";

@Injectable()
export class CommonService{


    managerCompanyEndPoints = "accounts/companyAddress"//?uId=1
    private _logedInUserEndPoints = "accounts/user/find/userId"//23;

    onUserMarkersChanged : BehaviorSubject<MarkerSpecs[]> = new BehaviorSubject(null);

    downloadImagePath = IMAGE_END_POINT;

    constructor(private sessionHelper:SessionHelperService,
                private restClient:HttpRestClientService,
                private router:Router ){}

    convertDateTimeLocalToGMT(fromDate:boolean,previousDays?:number,localDate ?: Date): string {
        if(localDate == undefined || localDate == null){
            localDate = new Date();
        }

        if(fromDate){
          localDate = this.fromDateSet(localDate);
        }
        else if(fromDate == null){
          localDate = new Date(localDate);
        }
        else{
          localDate = this.toDateSet(localDate);
        }
        if(previousDays != null && previousDays != undefined){
          localDate.setDate(localDate.getDate()-previousDays);
        }
        let gmtDateString: string;
        const utcYear: number = localDate.getUTCFullYear();
        const utcMonth: number = localDate.getUTCMonth();
        const utcDate: number = localDate.getUTCDate();
        const utcHours: number = localDate.getUTCHours();
        const utcMinutes: number = localDate.getUTCMinutes();
        const utcSeconds: number = localDate.getUTCSeconds();
        gmtDateString = new DatePipe('en-US').transform(
          new Date(utcYear, utcMonth, utcDate, utcHours, utcMinutes, utcSeconds),
          'yyyy-MM-dd HH:mm:ss'
        );
        return gmtDateString;
    }

    convertGMTtoLocal(date?:any){

      if(!date){
        date = new Date();
      }
      else{
        date = new Date(date);
      }
      let offSet:number = date.getTimezoneOffset();
      date.setMinutes(date.getMinutes() - (offSet));
      return date;
    }

    getOffset(){
      let date = new Date();
      let offSet:number = date.getTimezoneOffset();
      return offSet;
    }

    getPreviousDays(days:number){
      let date = new Date();
      if( days != undefined && days != null ){
         date.setDate(date.getDate() - days);
      }
      return date;
    }

    fromDateSet(df:Date){
        df.setHours(0);
        df.setMinutes(0);
        df.setSeconds(0);
        return df;
      }
    toDateSet(dt:Date){
        dt.setHours(23);
        dt.setMinutes(59);
        dt.setSeconds(59);
        return dt;
    }

    getManagerId():number{
      let currentUser=<any>this.sessionHelper.get('username');
      let managerId=null;
      if(currentUser!=null || currentUser!=undefined){
        managerId  = currentUser.userId;
        return managerId;
      }
      else{
        this.router.navigate(["/pages/auth/login"]);
      }
    }

    setLogedInUser(){
      let loggedInUserId = this.getManagerId();
      if(loggedInUserId){
        this.restClient.getData(this._logedInUserEndPoints+"/"+loggedInUserId).subscribe(
          response=>{
            if(response){
              let managerDetail:User = response;
              this.sessionHelper.removeBykey(LOGGEDINUSER);
              this.sessionHelper.set(LOGGEDINUSER,managerDetail);
            }
          }
        )
      }
    }

    getManagerCompanyId(){
        let managerId = this.getManagerId().toString();
        let params:HttpParams = new HttpParams().set("uId",managerId);
        return this.restClient.search(this.managerCompanyEndPoints,params);
    }

    getCurrentPage(page:any){
      let currentPage=0;
      if(page!=null){
        currentPage=page;
      }
      return currentPage;
    }
    getPageSize(size:any){
      let pageSize= 10;
      if(size!=null){
        pageSize=size;
      }
      return pageSize;
    }

    getValidUserRoute(markerSpecs:any[]){
      let validMarkers :any[] = [];
      for(let i=0;i<markerSpecs.length;i++){
        let selectedMarker = markerSpecs[i];
        if(selectedMarker.dueDate != null && selectedMarker.dueDate != undefined){
          validMarkers.push(selectedMarker);
          continue;
        }
        if(validMarkers.length ==0 || validMarkers[validMarkers.length-1].userEvent.event == 'ATTND_OUT'){
          if(selectedMarker.userEvent.event == "ATTND_IN" || selectedMarker.userEvent.description == "ATTND_IN"){
            validMarkers.push(selectedMarker);
          }
          else{
            continue;
          }
        }
        else{
          validMarkers.push(selectedMarker);
        }
      }
      let copyOfMarkers = JSON.parse(JSON.stringify(validMarkers));
      return copyOfMarkers;
    }


    getSortedRouteAsPerAttendance(markerSpecs:MarkerSpecs[]){
      let validMarkers :MarkerSpecs[] = [];
      for(let i=0;i<markerSpecs.length;i++){
        let selectedMarker = markerSpecs[i];
        if(selectedMarker.dueDate != null && selectedMarker.dueDate != undefined){
          validMarkers.push(selectedMarker);
          continue;
        }
          if(validMarkers.length ==0 || validMarkers[validMarkers.length-1].userEvent.event == 'ATTND_OUT'){
            if(selectedMarker.userEvent.event == "ATTND_IN" || selectedMarker.userEvent.event == "ATTND_IN"){
              validMarkers.push(selectedMarker);
            }
            else{
              continue;
            }
          }
        else{
          validMarkers.push(selectedMarker);
        }
      }
      let copyOfMarkers = JSON.parse(JSON.stringify(validMarkers));
      this.onUserMarkersChanged.next(copyOfMarkers);
      return validMarkers;
      
    }

    isNullOrUndefined(val:any){
      let isNullOrUndefinedCheck:boolean = true;
        if(val != null && val != undefined){
          isNullOrUndefinedCheck = false;
        }
      return isNullOrUndefinedCheck;
    }

    getActiveNavBackgroundColor(filterBy:string,slectedFilterBy:string){
      let bgColor = "white";
      if(slectedFilterBy === filterBy){
        bgColor = "#38ceaf";
      }
      return bgColor;
    }

    eventColor(event:UserEvent){
      let color = "";
      if(event.event == DRIVING || event.event == MOVING)
      {
        color = "dodgerblue";
      }
      else if(event.event == STATIONARY){
        color = "#d29a01";
      }
      else if(event.event == BREAK_ON){
        color = "#ff975f";
      }
      else if(event.event == AIR_MODE_ON){
        color = "#b2620a";
      }
      else if(event.event == GPS_OFF_D_BS){
        color = "#8f9ce2"
      }
      else if(event.event == TASK_COMPLETED){
        color = "green";
      }
      else{
        color = "grey";
      }
      return color;
    }


    getTime(date:string){
      let returntime:any = "Not available";
      if(date != null && date != undefined){
        let incomingDate = new Date(date);
        var datePipe = new DatePipe("en-US");
        returntime = datePipe.transform(incomingDate, 'mediumTime');
      }
      return returntime;
    }

    getShortTime(date:string){
      let returntime:any = "";
      if(date != null && date != undefined){
        let incomingDate = new Date(date);
        var datePipe = new DatePipe("en-US");
        returntime = datePipe.transform(incomingDate, 'shortTime');
      }
      return returntime;
    }

    getDateTime(date:string){
      let convertedDate = new Date();  
      if(date != null && date != undefined){
        convertedDate = new Date(date);
      }
      var datePipe = new DatePipe("en-US");
      let value = datePipe.transform(convertedDate, 'medium');
      return value;
    }

    getUserImage(value:any):string{
      let imagePath:string  = DEFAULT_USER_IMAGE_PATH;
      if(value){
        if(value.accountDetail){
          if(!this.isNullOrUndefined(value.accountDetail.imagePath)){
            imagePath = this.downloadImagePath+value.accountDetail.imagePath;
          }
        }
      }
      
      return imagePath;
  }

      // dateTransformer(value:string){
      //   var datePipe = new DatePipe("en-US");
      //   value = datePipe.transform(value, 'yyyy-MM-dd HH:mm:ss');
      //   return value;
      // }
}