import { BinosService } from '../../../../main/content/side-components/dashboard/binos/binos.service';
import { UserEvent } from '../../../../main/content/side-components/dashboard/binos/binos.model';
import { DRIVING, ATTND_IN, GPS_OFF, BREAK_ON, BREAK_OFF, BATTERY_LOW, MEETING, ATTND_OUT, GPS_ON, GPS_OFF_D_BS, AIR_MODE_ON, STATIONARY } from '../binos-frontend.service';
import { HttpRestClientService } from '../../../security/http-client.service';
import { IMAGE_END_POINT } from '../../../security/global';
import { LeafletCustomComponent } from '../../leaflet-component/leaflet-map.component';
import { CustomLatLng, MarkerSpecs, Size } from '../../leaflet-component/leaflet-map.model';
import { CommonService } from '../../../services/common.service';
import { Component, Input, AfterContentChecked, SimpleChanges, ViewChild, OnDestroy, OnInit, AfterViewInit, Output, EventEmitter } from '@angular/core';
import {UserActivity,User, CompletedTaskList} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import { MouseEvent,} from '@agm/core';

import {DirectionsMapDirective} from './direction.directive';
import {MapUpdateService} from './dataupdate.service';
import {BinosCommonService} from '../binos-frontend.service';
import {Subscription} from 'rxjs/Subscription';

@Component({
    selector   : 'fuse-demo-content',
    templateUrl: './demo-content.component.html',
    styleUrls  : ['./demo-content.component.scss'],
    providers :[MapUpdateService]
})
export class FuseDemoContentComponent implements AfterContentChecked , OnInit, OnDestroy, AfterViewInit{

    downloadImagePath = IMAGE_END_POINT;

    private _attendanceIn          :boolean  = false;
    private _attendanceOut         :boolean  = false;
    private _gpsOn                 :boolean  = false;
    private _gpsOff                :boolean  = false;  
    private _breakOn               :boolean  = false; 
    private _breakOff              :boolean  = false;
    private _batteryLow            :boolean  = false;
    private _meeting               :boolean  = false;
    private _driving               :boolean  = false;
    private _stationary            :boolean  = false;
    private _airModeOn             :boolean  = false;
    private _isDestination         :boolean  = false;
    
    
    private _gpsOfDueToBatterySave :boolean  = false;


    private _taskCompleted         :boolean  = false;

    @Input() userActivity:UserActivity      =new UserActivity();
    @Input() aUserRouteInfo:any;
    @Input() completedTaskList:CompletedTaskList;

    @Output() onTimelineChangedValue = new EventEmitter<any>();

    // @ViewChild('sebm-google-map-directions') mapDirective: DirectionsMapDirective;

    @ViewChild(LeafletCustomComponent) leaflet:LeafletCustomComponent;

    onSingleUserLocationChange :Subscription;

    oneDayUserData:User[]=new Array<User>();
    constructor( private mapUpdateService:MapUpdateService , 
                 private binosCommonService:BinosCommonService, 
                 private commonService:CommonService,
                 private restClient:HttpRestClientService,
                 private binosService:BinosService
                )
    {
      this.childInitialize=false;
    }
    zoom: number =8;
    minZoom:number =3;

    initLat: number;
    initLng: number;

    centerOfMap :CustomLatLng = new CustomLatLng();
    ori={};
    des={};

    markers:marker[]=[];
    routePath:routepath[]=[];

    origin:LatLong= new LatLong();
    destination:LatLong = new LatLong();

    originNew:WaypointsLagLang = new WaypointsLagLang();
    destinationNew :WaypointsLagLang = new WaypointsLagLang();

    waypoints:routepath[]=new Array<routepath>();
    dataAdded:boolean=false;
    multipleUser:boolean=false;
    singleUserData:User;

    singleUserMarkers:MarkerSpecs[] = [];

    completedTaskMarkers:MarkerSpecs[] = [];

    mapUsers:User[]=[];

    directions:Direction[] = []; 

    managerLat:number;
    managerLng:number;
    childInitialize:boolean = false;
    firstData:boolean=true;

    renderOpts = {
      suppressMarkers: true,
    };
    
    options = {
      suppressMarkers: true,
      draggable: false,
      preserveViewport:true
      // markerOptions: {
      //   icon: 'my_marker.png'
      // }
    };

    markerOpts = {
      origin: {
        icon: 'assets/images/avatars/start-icon.png',
        data:" You Begin Here",
        value:" Sekeke"
      },
      destination: {
        icon: 'assets/images/avatars/destination.png',
        opacity: 0.8,
        data: " End Point"
        // ... properties
      },
    };

    ngOnChanges(changes: SimpleChanges){
     
      for (let propName in changes) {
        let change = changes[propName];

        if(propName=='userActivity'){
          this.userActivity = change.currentValue;
          this.initAllUserLocation();
        }
        if(propName=='aUserRouteInfo'){
          this.aUserRouteInfo = change.currentValue;
          this.parseOneUserData();
        }
        if(propName == 'completedTaskList'){
          this.completedTaskList = change.currentValue;
          //if(this.userActivity){
           // this.parseCompletedTask(change.currentValue);
          //}
        }
      }
      
    }

    ngOnInit(){
      // this.markers.push({location:{lat:51.58994943226868,lng:7.454330921173096},stopover:false,visible:false},
      //                   {location:{lat:51.4532313744015,lng:8.080551624298096},stopover:false});
      // this.ori=this.markers[0].location;
      // this.des=this.markers[this.markers.length-1].location;
      //this.routePath.push({location:{lat:51.373858,lng:7.215982},stopover:true},{location:{lat:51.719451612273346,lng:7.240097522735596},stopover:true});
      this.singleUserMarkers = [];
      this.onSingleUserLocationChange =  this.binosService.singleUserLocationOnMap.subscribe(
        (user:User)=>{
          if(user){
            this.parseSingleUser(user);
            //this.singleUserMarkers = [];
          }
        }
      );

      this.setCurrentPosition();

    }

    ngAfterViewInit(){
      this.childInitialize=true;
      this.initAllUserLocation();
      this.binosService.lefletComponent.next(this.leaflet);
    }

    getBasicMarker(value:any){
      let markerSpec            = new MarkerSpecs();
      if(value.latitude != null && value.latitude != undefined){
        markerSpec.lat            = value.latitude;
      }
      if(value.longitude != null && value.longitude != undefined){
        markerSpec.lng            = value.longitude;
      }
      if(value.lng != null && value.lng != undefined){
        markerSpec.lng            = value.lng;
      }
      if(value.lat != null && value.lat != undefined){
        markerSpec.lat            = value.lat;
      }
      
      
      markerSpec.size           = new Size();
      markerSpec.size.height    = 40;
      markerSpec.size.width     = 40;
      if(value.userEvent != null && value.userEvent != undefined){
        markerSpec.userEvent      = Object.assign({},value.userEvent);
      }
      if(value.recordedOn != null && value.recordedOn != undefined){
        markerSpec.recordedOn     = value.recordedOn;
      }
      if(value.dueDate != null && value.dueDate != undefined){
        markerSpec.dueDate = value.dueDate;
      }
      if(value.assigneeName != null && value.assigneeName != undefined){
        markerSpec.assigneeName = value.assigneeName;
      }
      if(value.lastTimestamp != null && value.lastTimestamp != undefined){
        markerSpec.lastSeen       = value.lastTimestamp;
      }
      if(value.completedOn != null && value.completedOn != undefined){
        markerSpec.completedOn = value.completedOn;
      }
      return markerSpec;
    }

    onTimelineChange(value:any){      
      if(value){
        this.onTimelineChangedValue.emit(value);
      }
    }

    testCheck(event:any){
    }


    getUserImage(value:User):string{
      let imagePath:string = "assets/images/avatars/profile.jpg";  
      if(this.singleUserData){
        if(this.singleUserData.imagePath != undefined && this.singleUserData.imagePath !=null ){
          imagePath = this.downloadImagePath+this.singleUserData.imagePath;
        }
      }
      return imagePath;
    }


    iniAllMarkers(){
      this._airModeOn               = false;
      this._attendanceIn            = false;
      this._attendanceOut           = false;
      this._batteryLow              = false;
      this._breakOff                = false;
      this._breakOn                 = false;
      this._driving                 = false;
      this._gpsOfDueToBatterySave   = false;
      this._gpsOff                  = false;      
      this._gpsOff                  = false;
      this._gpsOn                   = false;
      this._meeting                 = false;    
      this._stationary              = false;
      this._taskCompleted           = false;
    }


    setCompletedTaskInMarkers(completedTaskList:CompletedTaskList){
      this.completedTaskMarkers = [];
      if(this.completedTaskList){
        if(this.completedTaskList.content){
          if(this.completedTaskList.content.length >0){
            this.completedTaskList.content.forEach(
              (value,index)=>{
                let marker = this.getBasicMarker(value);
                marker._isTaskCompleted = true;
                let userEvent = new UserEvent();
                userEvent.id          = index * 37;
                userEvent.description = "Task Completed";
                userEvent.event       = "TASK_COMPLETED";
                userEvent.viewId      = index * 67;
                marker.completedOn  = new Date(value.completedOn).toString();
                marker.userEvent = userEvent;
                marker.userName = this.singleUserData.firstName+" "+this.singleUserData.lastName;
                marker.lastSeen  = new Date(value.completedOn).toString();
                marker.taskName  = value.name;
                marker.outletName = value.outlet == null? "Task has no Outlets" : value.outlet.name;
                marker.popupText      = this.leaflet.getMarkerPopup(marker,false);
                this.completedTaskMarkers.push(marker);
              }
            );
            this.leaflet.setUsersMarker(this.completedTaskMarkers);
          }
        }
      }


    }

    setMarkers(validUserMarkers:any[]){
      this.singleUserMarkers = [];

      validUserMarkers.forEach((value,index)=>{
        let marker = this.getBasicMarker(value);
        marker.userName       = this.singleUserData.firstName+" "+this.singleUserData.lastName;
        if(index==0){
          marker.userImagePath = this.getUserImage(value);
          marker._isUserIcon    = true;
        }
        else{
          switch(marker.userEvent.event){

            case ATTND_IN:
              if(!this._attendanceIn){
                this.iniAllMarkers();
                this._attendanceIn = true;
                marker._attendanceIn = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case ATTND_OUT:
              if(!this._attendanceOut){
                this.iniAllMarkers();
                this._attendanceOut = true;
                marker._attendanceOut = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case GPS_ON:
              if(!this._gpsOn){
                this.iniAllMarkers();
                this._gpsOn = true;
                marker._gpsOn = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case GPS_OFF:
              if(!this._gpsOff){
                this.iniAllMarkers();
                this._gpsOff = true;
                marker._gpsOff =true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case BREAK_ON:
              if(!this._breakOn){
                this.iniAllMarkers();
                this._breakOn = true;
                marker._breakOn = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case BREAK_OFF:
              if(!this._breakOff){
                this.iniAllMarkers();
                this._breakOff = true;
                marker._breakOff = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case BATTERY_LOW:
              if(!this._batteryLow){
                this.iniAllMarkers();
                this._batteryLow = true;
                marker._batteryLow = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case MEETING:
              if(!this._meeting){
                this.iniAllMarkers();
                this._meeting = true;
                marker._meeting = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case DRIVING:
              if(!this._driving){
                this.iniAllMarkers();
                this._driving = true;
                marker._driving = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break; 

            case GPS_OFF_D_BS:
              if(!this._gpsOfDueToBatterySave){
                this.iniAllMarkers();
                this._gpsOfDueToBatterySave = true;
                marker._gpsOfDueToBatterySave = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;

            case AIR_MODE_ON:
              if(!this._airModeOn){
                this.iniAllMarkers();
                this._airModeOn = true;
                marker._airModeOn = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;
            
            case STATIONARY:
              if(!this._stationary){
                this.iniAllMarkers();
                this._stationary = true;
                marker._stationary = true;
              }
              else{
                marker._isWaypoint = true;
              }
              break;


            default :
              marker._isWaypoint = true;
              break;     
          }
        }
        

        marker.popupText      = this.leaflet.getMarkerPopup(marker,false);
        this.singleUserMarkers.push(marker);
      });
      this.leaflet.clearPreviousRouteAndMarkers(true);
      this.setCompletedTaskInMarkers(this.completedTaskList);
      this.leaflet.setRouteWaypoints(this.singleUserMarkers);
    }
    
    parseOneUserData(){
      if(this.aUserRouteInfo !=undefined && this.aUserRouteInfo !=null && this.childInitialize){
        if(this.aUserRouteInfo.length>0){
            this.setMarkers(this.aUserRouteInfo);
        }
        else{
            this.restClient.showMessage(" No Routes are available for this User.");
        } 
      }
    }


    initAllUserLocation(){
      if(this.childInitialize){
        let markers:MarkerSpecs[] = [];
        if(this.userActivity){
          if(this.userActivity.content){
            if(this.userActivity.content.length>0){
              this.userActivity.content.forEach(
                value=>{
                  if(value.latitude != null || value.longitude != null){
                    let markerSpec:MarkerSpecs  = this.getBasicMarker(value);
                    markerSpec.userName         = value.firstName+" "+value.lastName;
                    markerSpec.userImagePath    = this.binosCommonService.getUserImage(value);
                    markerSpec._isUserIcon       = true;
                    markerSpec.popupText        = this.leaflet.getMarkerPopup(markerSpec,true);
                    markers.push(markerSpec);
                  }
                }
              );
              this.leaflet.clearPreviousRouteAndMarkers(true);
              this.leaflet.setUsersMarker(markers);
            }
          }
        }
      }
    }

    parseSingleUser(user:User){
      // this.oneDayUserData=[];
      // this.waypoints= [];
      // this.multipleUser = false;
      // this.initLat = user.latitude;
      // this.initLng = user.longitude;
      // this.centerOfMap.lat = user.latitude;
      // this.centerOfMap.lng = user.longitude;

      // this.origin = null;
      // this.destination = null;
      this.singleUserData = new User();
      this.singleUserData = user;
    }

    parseCompletedTask(completedTaskList:CompletedTaskList){
      if(completedTaskList){
        if(completedTaskList.content){
          completedTaskList.content.forEach(completedTask=>{
            completedTask.completedOn = this.commonService.convertGMTtoLocal(completedTask.completedOn);
            completedTask.dueDate  = this.commonService.convertGMTtoLocal(completedTask.dueDate);
          });
         // this.setCompletedTaskInMarkers(completedTaskList);
        }
        
      }
    }

    parseEntireUserData(currentUserActivity:UserActivity){
      this.aUserRouteInfo =null;
      if(currentUserActivity !=undefined && currentUserActivity !=null){
        if(currentUserActivity.content !=undefined && currentUserActivity.content !=null){
          if(currentUserActivity.content.length!=0){
            this.userActivity   = currentUserActivity;
            let userList:User[] = this.userActivity.content;
            this.setInitMapViewForAllUser(userList);
            this.multipleUser=true;
            this.mapUpdateService.updateMap();
          }
        }
      }
    }


    addWaypoints(waypointsPartial:User[]){
      this.waypoints = [];
      this.directions = [];

      let tempWayPoints;
      if(waypointsPartial.length>20){
          let tempUser:User[] =[];
          tempUser = waypointsPartial.slice(0,20);
          waypointsPartial.splice(0,19);
          this.setWayPoints(tempUser);
          this.mapUpdateService.updateMap();
          setTimeout(()=>{
            this.addWaypoints(waypointsPartial);
          },2000);
      }
      else{
        let tempUser:User[] = [];
        tempUser = waypointsPartial.slice(0,waypointsPartial.length);
        this.setWayPoints(tempUser);
        return;
      }
      //this.mapUpdateService.updateMap();
    }

    setWayPoints(users:User[]){

      let origin:WaypointsLagLang = new WaypointsLagLang();
      let destination:WaypointsLagLang = new WaypointsLagLang();

      origin.lat       = users[0].latitude;
      origin.lng       = users[0].longitude;
      
      destination.lat    = users[users.length-1].latitude;
      destination.lng    = users[users.length-1].longitude;


      let direction = new Direction();
      direction.origin = origin;
      direction.destination = destination;

      for(let i=1;i<users.length-1;i++){
        let user = users[i];
        let latlong:WaypointsLagLang=new WaypointsLagLang();
        latlong.lat = user.latitude;
        latlong.lng = user.longitude;
        let routePath:routepath=new routepath();
        routePath.location = latlong;
        routePath.stopover= false;
        this.waypoints.push(routePath);
      }
      direction.waypoints = this.waypoints;
      this.directions.push(direction);
      this.mapUpdateService.updateMap();
    }

    setUserRounteForHaultTime(userList:User[]){
      this.oneDayUserData = [];
      userList.forEach(value=>{
        let pauseTime:number= +value.haltTime;
        let totalHours:string;
        let totalMinutes:string;
        if(pauseTime>=30){
          if(pauseTime>=60){
            let hours:number= pauseTime/60;
            let totalTime=hours.toFixed(2);
            let stringTotalTime=totalTime.toString();
            let convertedTime = stringTotalTime.split(".");
            totalHours        = convertedTime[0];
            totalMinutes      = convertedTime[1];
            value.hours=totalHours;
            value.minutes=totalMinutes;
          }
          else if(pauseTime<60){
            let minutes:number=pauseTime;
            totalMinutes= ""+pauseTime;
            value.minutes=totalMinutes;
          }
          this.oneDayUserData.push(value);
        }
      });
    }



    ngAfterContentChecked(){
    }

    setCurrentPosition() {
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition((position) => {
            this.managerLat = position.coords.latitude;
            this.managerLng = position.coords.longitude;
            if(this.centerOfMap.lat ==null){
              this.centerOfMap.lat = this.managerLat;
              this.centerOfMap.lng = this.managerLng;
            }
          });
        }
    }

    setInitMapViewForAllUser(users :User[]){
      users.forEach(value=>{
        if(value.latitude != null && (this.initLat == null || this.initLat == undefined)){
          this.initLat = value.latitude;
          this.initLng = value.longitude;
          this.centerOfMap.lat = value.latitude;
          this.centerOfMap.lng = value.longitude;
        }
      });
      if(this.initLat ==null || this.initLng == undefined){
        this.initLat = 30.726439;
        this.initLng = 76.767128;

        this.centerOfMap.lat = 30.726439;
        this.centerOfMap.lng = 76.767128;
      }
    }

    setInitMapView(lat:number,lng:number){
      this.initLat = lat;
      this.initLng = lng;
      this.centerOfMap.lat = lat;
      this.centerOfMap.lng = lng;
    }

    clickedMarker(m: User, index: number) {
      //console.log("first Name"+m.firstName+" last name "+m.lastName);
    }

    ngOnChangeRoutes(){
      this.markers=[];
      this.routePath=[];
    }

    fullName(firstName:string,lastName:string):string{
      return firstName+" "+lastName;
    }

    getUserLocationHistory(){

    }


    mapClicked($event: MouseEvent) {

    }

    markerDragEnd(m: marker, $event: MouseEvent) {
    }

    ngOnDestroy(){
      if(this.onSingleUserLocationChange){
        this.onSingleUserLocationChange.unsubscribe();
      }
    }

  }

  export class routepath{
    location:WaypointsLagLang;
    stopover:boolean;
    constructor(){}

  }
  // just an interface for type safety.
  interface marker {
  	location:{lat:number,lng:number};
  	stopover:boolean;
    userId:number;
  	label?: string;
    visible?:boolean;
  }
  export class LatLong{
    latitude:number;
    longitude:number;
    constructor(){};
  }
  export class WaypointsLagLang{
    lat:number;
    lng:number;

    constructor(){}
  }

  export class Direction{
    origin:WaypointsLagLang;
    destination:WaypointsLagLang;
    waypoints:routepath[];
    constructor(){}
  } 