import { DatePipe } from '@angular/common';
import { MarkerSpecs } from './../../leaflet-component/leaflet-map.model';
import { CommonService } from './../../../services/common.service';
import { BinosService } from '../../../../main/content/side-components/dashboard/binos/binos.service';
import { FormControl } from '@angular/forms';
import { CompletedTaskList, UserEvent } from '../../../../main/content/side-components/dashboard/binos/binos.model';
import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, AfterViewInit } from '@angular/core';
import {UserActivity} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import {User} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import {BinosCommonService} from '../binos-frontend.service';

import {HttpRestClientService} from '../../../security/http-client.service';
import { Subscription } from 'rxjs/Subscription';
import { ShowingUserEvent } from './play-bar.model';
import { LeafletCustomComponent } from '../../leaflet-component/leaflet-map.component';

@Component({
    selector   : 'play-bar',
    templateUrl: './play-bar.component.html',
    styleUrls  : ['./play-bar.component.scss'],
})
export class PlayBarComponent implements OnInit , OnDestroy, AfterViewChecked, AfterViewInit
{
    @Input() playBar:any;
    @Input() completedTaskList:CompletedTaskList;
    @Input() aUserRouteInfo:UserActivity  = new UserActivity();

    // @ViewChild('eventsScroller') private eventScroller: ElementRef;

    onUserMarkersChanged:Subscription;
    onSingleUserLocationChange:Subscription;    
    onLeafletComponentChanged:Subscription;

    leafletChildComponent:LeafletCustomComponent;
    // @Output() clickedUserInfo: EventEmitter<User> = new EventEmitter();
    // @Output() pageValueChanged = new EventEmitter<PaginateValue>();
    
    user:User = null;

    usersEvent:User[] = [];

    minSlider:number = 0;
    maxSlider:number = 0;
    tiklength:number = 0;
    slideValue:number = 0;
    currentPlayheadTime:Date;
    isPlaying:boolean = false;
    startDate:Date = null;
    endDate  :Date = null;

    validUserMarkers:MarkerSpecs[] = [];

    listOfUserEvent:MarkerSpecs[] = []

    showingUserEvents:ShowingUserEvent[] = [];

    interval:any;

    previousDate:Date = null;

    isScrollerInit = false;
    childInitialize = false;


    

    ngOnChanges(changes: SimpleChanges){

      for (let propName in changes) {
        let change = changes[propName];
        if(propName=='playBar'){
          this.playBar=change.currentValue;
          if(this.playBar){
            this.initTimeline();
          }
        }
        if(propName=='aUserRouteInfo'){
          this.aUserRouteInfo = change.currentValue;
          this.usersEvent     = this.aUserRouteInfo.content; 
          //this.addEventBar();
        }
        if(propName == 'completedTaskList'){
          this.completedTaskList = change.currentValue;
        }
      }
    }

    
    constructor(
      private bionsCommonService:BinosCommonService, 
      private showMessage:HttpRestClientService,
      private binosService:BinosService,
      private commonService:CommonService
    )
    {

    }

    ngOnInit(){
      this.listOfUserEvent= [];
      this.onSingleUserLocationChange =  this.binosService.singleUserLocationOnMap.subscribe(
        (user:User)=>{
          if(user.userId){
            this.user = user;
          }
        }
      );

      this.onUserMarkersChanged  = this.commonService.onUserMarkersChanged.subscribe(
        value=>{
          if(value){
            this.validUserMarkers = value;
            let temporaryMarkers = JSON.parse(JSON.stringify(this.validUserMarkers));
            this.addEventBar2(temporaryMarkers);
          }
        }
      );

      this.onLeafletComponentChanged         = this.binosService.lefletComponent.subscribe(
        value=>{
          if(value){
            this.leafletChildComponent = value;
          }
        }
      );

    }

    addEventBar2(markers:MarkerSpecs[]){
      this.showingUserEvents = [];
      for(let i=0;i<markers.length;i++){
        let marker:MarkerSpecs = markers[i];
        let showingEvent = new ShowingUserEvent();
        showingEvent.marker = marker;
        showingEvent.color = this.commonService.eventColor(marker.userEvent);
        showingEvent.duration = this.getDuration(marker,this.showingUserEvents);
        showingEvent.widthPercentage = this.getWidthPercentage(marker,markers,this.showingUserEvents);
        this.showingUserEvents.push(showingEvent);
        //this.usersEvent.splice(0,i+1); 
      }
    }



    // addEventBar(){
    //   this.showingUserEvents = [];
    //   if(this.usersEvent){
    //     for(let i=0;i<this.usersEvent.length;i++){
    //       let user:User = this.usersEvent[i];
    //         let recordedOnDate = new Date(user.recordedOn);
    //         if(this.showingUserEvents.length==0 || (this.showingUserEvents[this.showingUserEvents.length-1].user.userEvent.event != user.userEvent.event)){
    //           if(this.showingUserEvents.length ==0 || this.showingUserEvents[this.showingUserEvents.length-1].user.userEvent.event == 'ATTND_OUT'){
    //             if(user.userEvent.event != 'ATTND_IN'){
    //               continue;
    //             }
    //           }  
    //           //user.userEvent.viewId = this.listOfUserEvent.length;
    //           let showingEvent = new ShowingUserEvent();
    //           showingEvent.user = user;
    //           showingEvent.color = this.eventColor(user.userEvent);
    //           showingEvent.duration = this.getDuration(this.showingUserEvents,user);
    //           showingEvent.widthPercentage = this.getWidthPercentage(user);
    //           this.showingUserEvents.push(showingEvent);
    //           this.usersEvent.splice(0,i+1);
    //         }
    //         else{

    //         }

    //     }
    //   }
    // }

    ngAfterViewChecked(){
      this.isScrollerInit = true;
    }

    ngAfterViewInit(){
      this.childInitialize =  true;
    }
    getDuration(currentMarker:MarkerSpecs,events:ShowingUserEvent[]){
      let minutes = "";
      if(events.length ==0 ){
        return "0";
      }
      else{
        let lastEvents = events[events.length-1];
        let lastRecorded = new Date(lastEvents.marker.recordedOn);
        let currentRecorded = new Date(currentMarker.recordedOn);
        minutes = ""+((currentRecorded.getTime() - lastRecorded.getTime())/1000)/60;
        
      }
      return minutes;
    }

    getWidthPercentage(currentMarker:MarkerSpecs,allMarkers:MarkerSpecs[],showingEvents:ShowingUserEvent[]){
      let widthPercentage:number;
      let firstEvent = allMarkers[0];
      let lastEvent = allMarkers[allMarkers.length-1];
      let firstRecordedDate = firstEvent.recordedOn == undefined ?new Date(firstEvent.completedOn).getTime(): new Date(firstEvent.recordedOn).getTime();
      

      let lastRecordedDate = lastEvent.recordedOn == undefined? new Date(lastEvent.completedOn).getTime() : new Date(lastEvent.recordedOn).getTime() ;
      let totalDifference = lastRecordedDate - firstRecordedDate;
      let currentRecord = currentMarker.recordedOn == undefined? new Date(currentMarker.completedOn).getTime() :  new Date(currentMarker.recordedOn).getTime();
      let userTimeDifference;
      if(showingEvents.length == 0){
        userTimeDifference = currentRecord - firstRecordedDate;
      }
      else{
        let lastRecordedEvent = showingEvents[showingEvents.length-1].marker.recordedOn == undefined? showingEvents[showingEvents.length-1].marker.completedOn : showingEvents[showingEvents.length-1].marker.recordedOn;
        userTimeDifference = currentRecord -new Date(lastRecordedEvent).getTime();
      }
      let lineWidth = +(((userTimeDifference/totalDifference)*100));
      if(lineWidth == 0) {
        widthPercentage = 0;
      }
      else{
        widthPercentage = +(((userTimeDifference/totalDifference)*100)).toFixed(2);
      }
      
      return widthPercentage;
    }

    getTooltip(marker:MarkerSpecs){
      let date:Date = null;
      if(marker.recordedOn != null && marker.recordedOn != undefined){
        date = new Date(marker.recordedOn);
      }
      if(marker.completedOn != null && marker.completedOn != undefined){
        date = new Date(marker.completedOn);
      }
      return marker.userEvent.description+" at "+this.commonService.getTime(date.toString());
    }

    initTimeline(){
      this.minSlider  = this.playBar.getStartTime();
      this.maxSlider  = this.playBar.getEndTime();
      this.tiklength  = this.playBar.getTickLen();
      this.slideValue = this.playBar.getTime();
      this.currentPlayheadTime = new Date(this.playBar.getStartTime());

      this.startDate = new Date(this.minSlider);
      this.endDate   = new Date(this.maxSlider);
    }


    onPlayOrPause(){
      this.isPlaying = !this.isPlaying;
      if(this.isPlaying){
        this.startInterval();
        this.playBar.start();
      }
      else{
        this.playBar.stop();
        this.stopInterval();
      }
    }

    startInterval(){
      this.interval = setInterval(()=>{
        this.setPlayCursorAndRouteEvent(this.playBar._cursor,true);
        if(this.maxSlider == this.playBar._cursor){
          this.onPlayOrPause();
        }
      },50);
    }

    stopInterval(){
      if(this.interval){
        clearInterval(this.interval);
      }
    }

    // showRouteEventsOnPlay(date:any){
    //   let routeDate = new Date(date);
    //    if(this.previousDate == null || (this.previousDate !=null && this.previousDate != date )){
    //       this.previousDate = date;
    //       if(this.aUserRouteInfo){
    //         if(this.validUserMarkers.length>0){
    //           for(let i=0;i<this.validUserMarkers.length;i++){
    //             let userActivity:MarkerSpecs = this.validUserMarkers[i];
    //             let recordedOnDate = new Date(userActivity.recordedOn);
    //             if(this.listOfUserEvent.length==0 || (recordedOnDate < routeDate && this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event != userActivity.userEvent.event)){
    //               // if(this.listOfUserEvent.length ==0 || this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event == 'ATTND_OUT'){
    //               //   if(userActivity.userEvent.event != 'ATTND_IN'){
    //               //     continue;
    //               //   }
    //               // }  
    //               userActivity.userEvent.viewId = this.listOfUserEvent.length;
    //               this.listOfUserEvent.push(userActivity);
    //               this.validUserMarkers.splice(0,i+1);
                  
    //               // setTimeout(()=>{

    //               //   if(this.isScrollerInit){
    //               //     this.eventScroller.nativeElement.scrollLeft = this.eventScroller.nativeElement.scrollWidth;
    //               //   }
    //               //   //console.log(" view id  = "+"user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
    //               //  // this.scrollService.scrollTo("user"+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.viewId);
    //               // },200);
    //             }
    //             else{
                  
    //             }
               
    //           }
    //         }
    //       }
    //    } 
    //    if(this.listOfUserEvent.length>0){
    //       // console.log("last user event "+this.listOfUserEvent[this.listOfUserEvent.length-1].userEvent.event);
    //    }
       
    // }



    // displayedValue(){
    //   return this.currentPlayheadTime;
    // }

    // formatRateLabel = (value: number) => {
    //   console.log("formatted value = "+value);
    //   return  new Date(value);
    // }

    search:string="";

    setPlayCursorAndRouteEvent(time:number,isSliderChange?:boolean){
      this.playBar.setCursor(time);
      this.currentPlayheadTime = new Date(time);
      //this.showRouteEventsOnPlay(time);
      if(isSliderChange != undefined && isSliderChange){
        this.slideValue = time;
      }
    }

    onSliderChange(event:any){
      this.setPlayCursorAndRouteEvent(event.value,false);
    }

    moveSliderToMarker(marker:MarkerSpecs){
      let markerTime = new Date(marker.recordedOn).getTime();
      this.setPlayCursorAndRouteEvent(markerTime,true);
    }

    onBack(){
      //this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);
      this.user.playActive = true;
      if(this.leafletChildComponent){
        this.leafletChildComponent.removeAllMarkers();
        this.leafletChildComponent.removeOutletMarkers();
      }
      this.binosService.onBackChanged.next(this.currentPlayheadTime);
     
      // this.clickedUserInfo.emit(null);
    }



    ngOnDestroy(){
      //this.onBackChanged.unsubscribe();
      if(this.interval){
        clearInterval(this.interval);
      }
      this.onSingleUserLocationChange.unsubscribe();
      this.onLeafletComponentChanged.unsubscribe();
      this.binosService.onPlayActivated.next(false);
    }

    // pageSizeChanged(){
    //   this.pageState.size=this.resultPerPage;
    //   this.pageState.page=this.current_page;
    //   this.pageValueChanged.emit(this.pageState);
    // }
}
export class PaginateValue{
  length:number;
  pageIndex:number;
  pageSize:number;
  constructor(){};
}
