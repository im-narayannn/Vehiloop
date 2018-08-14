import { MatDialog } from '@angular/material/dialog';
import { OutletSearch, OutletList, Address } from './../../../../main/content/side-components/outlets-new/outlet-new.model';
import { UserTimeLineService } from './user-timeline.service';
import { LeafletCustomComponent } from './../../leaflet-component/leaflet-map.component';
import { CommonService } from './../../../services/common.service';
import { MarkerSpecs } from './../../leaflet-component/leaflet-map.model';
import { HttpRestClientService } from '../../../security/http-client.service';
import { UserEventValues } from './user-timeline.model';
import { BinosService } from '../../../../main/content/side-components/dashboard/binos/binos.service';
import { CompletedTaskList, UserActivity } from '../../../../main/content/side-components/dashboard/binos/binos.model';
import { Component, SimpleChanges, OnInit, OnDestroy, Input, Output, EventEmitter, Inject } from '@angular/core';
import {User} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import {BinosCommonService} from '../binos-frontend.service';
import { ScrollToService } from 'ng2-scroll-to-el';

import {Subscription} from 'rxjs/Subscription';
@Component({
    selector   : 'user-timeline',
    templateUrl: './user-timeline.component.html',
    styleUrls  : ['./user-timeline.component.scss'],
    providers  : [ UserTimeLineService]
})
export class UserTimelineComponent implements OnInit , OnDestroy
{
    users:User[] = [];
    onSingleUserLocationChange : Subscription;
    onSortedMarkersChanged     : Subscription;
    onLeafletComponentChanged  : Subscription;



    managerOutlets  :OutletSearch[] = [];
    userOutlets     :OutletSearch[] = [];

    managerOutletsMarkers:MarkerSpecs[] = [];
    userOutletsMarkers:MarkerSpecs[] = [];

    isOutletDataAvilable = false;

    totalOutletAvailable:number;
    totalOutletAvailableWithLocation:number;


    private _allUserEventEndPoints = "binos/user-events/getAllUserEvent";

    userSearchText:string;
    selectedDate:Date = new Date();

    @Input() onTimelineChanged:any;
    @Input() aUserRouteInfo:any;
    @Input() completedTaskList:CompletedTaskList;

    @Output() showOutlets:EventEmitter<string> = new EventEmitter();


    leafletChildComponent:LeafletCustomComponent;

    resultPerPage:number=10;
    current_page:number=0;
    total:number=0;
    resultsPerPage=[5,10,20,50];

    maxDate:Date = new Date();

    interval    : any = null;

    sortedUserMarkers : MarkerSpecs[];

    userEvents  : UserEventValues[] = [];

    previousDate:Date = null;

    listOfUserEvent:MarkerSpecs[] = [];

    allUserEventList:User[] = [];
   // Observable string streams

    ngOnChanges(changes: SimpleChanges){
      for (let propName in changes) {
        let change = changes[propName];
        // if(propName ==  'user'){
        //   this.user = change.currentValue;
        // }
        if(propName == 'completedTaskList'){
          this.completedTaskList = change.currentValue;
        }
        if(propName == 'aUserRouteInfo'){
          this.aUserRouteInfo = change.currentValue;
          if(this.aUserRouteInfo){
            this.allUserEventList = this.aUserRouteInfo;
          }
        }
        if(propName == 'onTimelineChanged'){
          this.onTimelineChanged = change.currentValue;
          this.showTimelineOnDashboard(this.onTimelineChanged);
        }
      }
    }

    constructor(private binosCommonService:BinosCommonService, 
                private binosService:BinosService,
                private httpClient:HttpRestClientService,
                private scrollService: ScrollToService,
                private commonService:CommonService,
                private userTimelineService:UserTimeLineService
    )
    {
      
    }

    ngOnInit(){
      this.isOutletDataAvilable = false;
      this.getUserEvent();
      this.userTimelineService.getManagerOutlets();

      this.listOfUserEvent = [];
      this.onSingleUserLocationChange =  this.binosService.singleUserLocationOnMap.subscribe(
        (user:User)=>{
          if(user.userId){
            this.users = [];
            this.users.push(user);
            this.userTimelineService.getUserOutlets(user.userId);
          }
        }
      );
      
      this.onSortedMarkersChanged    = this.commonService.onUserMarkersChanged.subscribe(
        value=>{
          if(value){
            this.sortedUserMarkers = [];
            let tempMarkers = JSON.parse(JSON.stringify(value));
            this.sortedUserMarkers = tempMarkers;
          }
        }
      )

      this.onLeafletComponentChanged  = this.binosService.lefletComponent.subscribe(
        value=>{
          if(value){
            this.leafletChildComponent = value;
          }
        }
      );



    }

    userDataByDate(){
      this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);
    }

    onSliderChange(event:any){
      //this.timeline.setCursor(event.value);
    }

    search:string="";




    fullName(firstName:string,lastName:string):string{
      return firstName+" "+lastName;
    }

    getBackgroundColorOfEvent(marker:MarkerSpecs){


    }

    showTimelineOnDashboard(timeline:any){
      if(timeline){
        //this.timeline = timeline;
        this.interval = setInterval(()=>{
          // this.minSlider  = timeline.getStartTime();
          // this.maxSlider  = timeline.getEndTime();
          // this.tiklength  = timeline.getTickLen();
          // this.slideValue = timeline.getTime();
          this.addRouteTaskOnPlay(new Date(timeline._cursor));
        },1000);
      }
    }


    addRouteTaskOnPlay(date:any){
      let routeDate = date;
       if(this.previousDate == null || (this.previousDate !=null && this.previousDate != date )){
          this.previousDate = date;
          if(this.sortedUserMarkers){
            if(this.sortedUserMarkers.length>0){
              let i = 0;
              while(this.sortedUserMarkers.length>0){
                let marker:MarkerSpecs = this.sortedUserMarkers[i];
                let lastEvent = null;
                if(this.listOfUserEvent.length>0){
                  lastEvent = this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event;
                }
                
                if(this.listOfUserEvent.length==0 ||  lastEvent !== marker.userEvent.event){
                  this.listOfUserEvent.push(marker);
                  this.sortedUserMarkers.splice(0,i+1);
                  i=0; 
                }  
                else{
                  i = i+1;
                  if(i == this.sortedUserMarkers.length){
                    break;
                  }
                }
              }
              // if(this.listOfUserEvent.length>0){
              //   if(this.users.length>0){
              //     this.users[0].lastTimestamp = this.listOfUserEvent[this.listOfUserEvent.length-1].recordedOn;
              //   }
              // }
              // for(let i=0;i<this.sortedUserMarkers.length;i++){


              //   // else{
              //   //    // this.sortedUserMarkers.splice(0,i+1);
              //   // }
              //     // setTimeout(()=>{
              //     //   console.log(" view id  = "+"user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
              //     //   this.scrollService.scrollTo("user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
              //     // },1000);
              //   }

               
              }
            }
          }
    }


    // addRouteTaskOnPlay(date:any){
    //   let routeDate = date;
    //    if(this.previousDate == null || (this.previousDate !=null && this.previousDate != date )){
    //       this.previousDate = date;
    //       if(this.aUserRouteInfo){
    //         if(this.allUserEventList.length>0){
    //           for(let i=0;i<this.allUserEventList.length;i++){
    //             let userActivity:User = this.allUserEventList[i];
    //             let recordedOnDate = new Date(userActivity.recordedOn);
    //             if(this.listOfUserEvent.length==0 || (recordedOnDate < routeDate && this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event != userActivity.userEvent.event)){
    //               if(this.listOfUserEvent.length ==0 || this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event == 'ATTND_OUT'){
    //                 if(userActivity.userEvent.event != 'ATTND_IN'){
    //                   continue;
    //                 }
    //               }  
    //               userActivity.userEvent.viewId = this.listOfUserEvent.length;
    //               this.listOfUserEvent.push(userActivity);
    //               this.allUserEventList.splice(0,i+1);
    //               setTimeout(()=>{
    //                 console.log(" view id  = "+"user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
    //                 this.scrollService.scrollTo("user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
    //               },1000);
    //             }
    //             else{

    //             }
               
    //           }
    //         }
    //       }
    //    } 
    // }




    getLastTimestamp(user:User){
      let lastTime:string ="";
      if(user.lastTimestamp != null && user.lastTimestamp != undefined){
        lastTime = user.lastTimestamp;
      }
      else{
        lastTime = "Not Available ";
      }
      return lastTime;
    }

    isUserOnline(user:User){
      let online:boolean =false;
      if(user.lastTimestamp){
        let currentDate = new Date();
        currentDate.setMinutes(currentDate.getMinutes()-30);
        let userLastDate = new Date(user.lastTimestamp);
        if(userLastDate > currentDate){
          online = true;
        }
      }
      return online;
    }

    userCurrentLocation(user:User){

    }

    onBack(){
        //this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);
        this.users[0].playActive = true;
        this.binosService.onBackChanged.next(this.users[0]);
        // this.clickedUserInfo.emit(null);
    }

    ngOnDestroy(){
      clearInterval(this.interval);
      this.onSingleUserLocationChange.unsubscribe();
      this.onSortedMarkersChanged.unsubscribe();
      this.onLeafletComponentChanged.unsubscribe();
      //this.onTimlineChanged.unsubscribe();
    }

    getUserEvent(){
      this.httpClient.getData(this._allUserEventEndPoints).subscribe(
        value=>{

        }
      )
    }

} 