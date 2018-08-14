import { Location } from '@angular/common';
import { style } from '@angular/animations';
import { User } from './../../../main/content/side-components/dashboard/binos/binos.model';
import { OutletList, OutletSearch, Address } from './../../../main/content/side-components/outlets-new/outlet-new.model';
import { Subscription } from 'rxjs/Subscription';
import { CommonService } from './../../services/common.service';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { BinosService } from '../../../main/content/side-components/dashboard/binos/binos.service';
import { MarkerSpecs, Size, CustomLatLng, ROUTE_SERVICE } from './leaflet-map.model';
import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter, OnInit, ElementRef, AfterViewInit, OnDestroy, ViewChild, Renderer2 } from '@angular/core';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';

import { AntPath, antPath } from 'leaflet-ant-path';



declare var OverlappingMarkerSpiderfier;

//  import * as $ from 'jquery';

declare var L;
var markers = new Array();
var mymap;



const MAP_ICON_PATH = "assets/map/";

const myCustomColour = '#583470'
const userImage  = '/assets/images/Abbott.jpg';
const userImage1 = '/assets/images/alice.jpg';
const userImage2 = '/assets/images/andrew.jpg';
const userImage3 = '/assets/images/Arnold.jpg';
const userImage4 = '/assets/images/Blair.jpg';
const userImage5 = '/assets/images/Boyle.jpg';
const userImage6 = '/assets/images/carl.jpg';
const userImage7 = '/assets/images/Christy.jpg';

const outerlocationcircle=`
  background-image: url('/assets/map/updated-user.png');
  height: 100%; 
  width: 40px;
  background-size: 100%;
  background-repeat: no-repeat;
  `

const markerHtmlStylesTest =
` display: block;
  position: relative;
  border-radius: 3rem 3rem 0;
  display:block;
  height: 100%;
  width: 100%;
  background: transparent;
  background-image    : url(${userImage});
  border-radius: 53%;
  height: 48px;
  width: 46px;
  background-size: 53px 56px;
  background-repeat: no-repeat;
  background-position: 23px 13px;
    /* border-radius: 72px; */
    /* border: none; */
    height: 106px;
    width: 98px;`
  ;




@Component({
  selector: 'custom-leaflet',
  templateUrl: './leaflet-map.component.html',
  styleUrls: ['./leaflet-map.component.scss']
})
export class LeafletCustomComponent implements OnChanges, OnInit,AfterViewInit,OnDestroy{



  map:any;

  specs:MarkerSpecs[] = [];

  isRouteSet:boolean = false;

  interval:any = null;

  routeControlArray:any[] = [];

  userRoutePoliline:any;

  myMovingMarker:any;

  playback:any = null;

  choosedLocation = null;

  routeCordinates:any[] = [];

  sortedLatlng:MarkerSpecs[] = [];

  savedWaypoints:MarkerSpecs[] = [];

  mapAntPath:any[] = [];

  routeObservable:BehaviorSubject<any> = new BehaviorSubject(null);

  @Input() mapCenter:CustomLatLng = new CustomLatLng();

  @Input() zoom:number;

  @Output() onTimeChangedValue = new EventEmitter<any>();
  @Output() test = new EventEmitter<any>();

  popup = L.popup();

  oms :any;

  markers:any[] = [];
  outletMarkers:any[] =[];

  playingRoutes : any[] = [];

  timelineList :any[] = [];

  latLng:CustomLatLng = new CustomLatLng();

  onPlayActivated:Subscription;

  onManagerOutletChanged     : Subscription;
  onUserOutletChanged        : Subscription;
  onSingleUserLocationChange : Subscription;


  managerOutlets  :OutletSearch[] = [];
  userOutlets     :OutletSearch[] = [];

  managerOutletsMarkers:MarkerSpecs[] = [];
  userOutletsMarkers:MarkerSpecs[] = [];

  isOutletDataAvilable = false;

  totalOutletAvailable:number;
  totalOutletAvailableWithLocation:number;

  showExtraIcons:boolean = false;

  spiderfyOptions = {keepSpiderfied :true};

  playbackOptions = {
    playControl: true,
    dateControl: true,
    sliderControl: true,
    speed:10,
    tickLen:500 
    // orientIcons:true,
    // marker: function (featureData) {
    //             return {
    //                 getPopup: function (feature) {
    //                     return feature.properties.title;
    //                 }
    //             };
    //         }
};

 markerHtmlStyles:string =
` display: block;
  position: relative;
  border-radius: 3rem 3rem 0;
  display:block;
  height: 100%;
  width: 100%;
  background: transparent;
  /* background-image    : url(${userImage}); */
  border-radius: 53%;
  /*height: 48px;
  width: 46px;*/
  background-size: 100%;
  background-repeat: no-repeat;
  background-position: 0;
    /* border-radius: 72px; */
    /* border: none; */
    height: 40px;
    width: 100%; `
  ;

  constructor(private binosService:BinosService,
              private elementRef:ElementRef,
              private commonService:CommonService,
              private renderer:Renderer2) { 

  }

  ngOnChanges(changes: SimpleChanges){
    for (let propName in changes) {
      let change = changes[propName];

      if(propName=='mapCenter'){
        this.mapCenter =change.currentValue;
      }
      if(propName=='zoom'){
        this.zoom = change.currentValue;
      }
    }
  }

  ngOnInit() {
    this.onPlayActivated = this.binosService.onPlayActivated.subscribe(
      value=>{
        if(value !== null){
          this.showExtraIcons = value;
        }
      }
    );

    this.onSingleUserLocationChange =  this.binosService.singleUserLocationOnMap.subscribe(
      (user:User)=>{
        if(user){
          this.binosService.getUserOutlets(user.userId);
        }
      }
    );

    this.onManagerOutletChanged   = this.binosService.onManagerOutletChanges.subscribe(
      value=>{
        if(value){
          this.managerOutlets = value.content;
          this.managerOutletsMarkers = this.parseOutlets(value);
          this.totalOutletAvailable = this.managerOutlets.length;
          this.totalOutletAvailableWithLocation = this.managerOutletsMarkers.length;
        }
      }
    );

    this.onUserOutletChanged   = this.binosService.onUserOutletChanges.subscribe(
      value=>{
        if(value){
          this.userOutlets = value.content;
          this.userOutletsMarkers = this.parseOutlets(value)
          this.isOutletDataAvilable = true;
          this.totalOutletAvailable = this.managerOutlets.length;
          this.totalOutletAvailableWithLocation = this.managerOutletsMarkers.length;
        }
      }
    );

    if(this.map== null || this.map == undefined){
      this.initMap();
    }
    

  }
  ngAfterViewInit(){
    // you'll get your through 'elements' below code
    this.removeUnnecessaryClasses();
  }

  initMap(){
    let centerMap = new L.latLng(30.703170, 76.701077);
    this.mapCenter = (this.mapCenter.lat == null || this.mapCenter.lat==undefined)?centerMap:this.mapCenter;
    this.zoom = this.zoom == null || this.zoom == undefined ? 8 : this.zoom;
    this.map = L.map('map',{
      center    : L.latLng(this.mapCenter.lat, this.mapCenter.lng),
      zoom      : this.zoom,
      touchZoom : true
  });

    L.tileLayer('http://{s}.tile.osm.org/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.oms = new OverlappingMarkerSpiderfier(this.map,this.spiderfyOptions);

    this.oms.addListener('mouseover',(marker)=>{
      this.popup.setContent(marker._popup._content);
      this.popup.setLatLng(marker.getLatLng());
      this.map.openPopup(this.popup);
    });

    this.oms.addListener('spiderfy', (markers)=>{
      this.map.closePopup();
    });
  }

  emitEvent(){
    this.test.emit(" Test case");
  }

  parseOutlets(outlets:OutletList){
    let returningOutlets:MarkerSpecs[] = [];
    if(outlets){
      outlets.content.forEach(
        value=>{
          let marker = new MarkerSpecs();
          if(value.latitude && value.longitude){
            marker.lat = value.latitude;
            marker.lng = value.longitude;
            marker._isOutletIcon = true;
            if(value.name){
              marker.outletName = value.name;
              
            }
            else{
              marker.outletName = "Undefined"
            }
            if(value.address == null){
              marker.outletAddress = "Undefined";
            }
            else{
              marker.outletAddress = this.getAddressString(value.address);
            }
            marker.popupText = this.getMarkerPopup(marker,false);

            returningOutlets.push(marker);
          }
        }
      )
    }
    return returningOutlets;
  }


  searchGeoLocation(){
    const myProvider = new OpenStreetMapProvider();

    const searchControl = new GeoSearchControl({
      provider: myProvider,                               // required
      showMarker: true,                                   // optional: true|false  - default true
      showPopup: true,                                   // optional: true|false  - default false
      marker: {                                           // optional: L.Marker    - default L.Icon.Default
        icon: new L.Icon.Default(),
        draggable: true,
      },
      popupFormat: ({ query, result }) => result.label,   // optional: function    - default returns result label
      maxMarkers: 1,                                      // optional: number      - default 1
      retainZoomLevel: false,                             // optional: true|false  - default false
      animateZoom: true,                                  // optional: true|false  - default true
      autoClose: false,                                   // optional: true|false  - default false
      searchLabel: 'Enter address',                       // optional: string      - default 'Enter address'
      keepResult: false   
    });

    this.map.addControl(searchControl);

    this.map.on('geosearch/showlocation',(event)=>{
      this.choosedLocation = event.marker._latlng;
    });
    this.map.on('geosearch/marker/dragend', (event)=>{
      this.choosedLocation = event.location;
    });
    this.setLocationSearchBoxStyle();

  }

  // userMarkerLocation(event:any){
  //   choosedLocation = event.location;
  // }
  setLocationSearchBoxStyle(){
    let searchBox = this.elementRef.nativeElement.querySelector('.geosearch.leaflet-bar.leaflet-control.leaflet-control-geosearch');

    if(searchBox){
        this.renderer.setStyle(searchBox,"margin-left","645px");
        this.renderer.setStyle(searchBox,"background","white");
    }
    
  }


  getAddressString(value:Address){
    let addressString = "";
    if(value.addressLine1 != null && value.addressLine1.trim() != ""){
      addressString = " Address : "+value.addressLine1;
    }
    if(value.addressLine2 != null && value.addressLine2.trim() != ""){
      addressString = " Address : "+value.addressLine2;
    }
    if(value.pincode != null && value.pincode.trim() != ""){
      addressString = " Pin Code : "+value.pincode;
    }
    return addressString;
  }


  
  onShowOutlets(event:any){
    console.log(event);
      this.removeOutletMarkers();
      if(event === "user"){
        console.log("totalMarkers User "+this.userOutletsMarkers.length);
        this.outletMarkers = this.setUsersMarkerIndipendently(this.userOutletsMarkers);
      }
      if(event === "manager"){
        console.log("totalMarkers Manager "+this.managerOutletsMarkers.length);
        this.outletMarkers = this.setUsersMarkerIndipendently(this.managerOutletsMarkers);
      }
  }


  setZoom(event:any){
    console.log(this.map.getZoom() +" event = "+event);
    if(event === "add"){
      console.log(this.map.getZoom())
      this.map.setZoom(this.map.getZoom()+1);
    }
    else{
      this.map.setZoom(this.map.getZoom()-1);
    }
  }

  getNextMarkers(markers:MarkerSpecs[]){
    let firstMarker:MarkerSpecs = null;
    let routeMarkers:MarkerSpecs[] = [];
    let firstTimeInitialized = false;
    for(let i=0;i<markers.length;i++){
      let nextMarker = markers[i];
      if(this.sortedLatlng.length>0 && this.sortedLatlng.indexOf(nextMarker) != -1){
        if(markers.length-1 == i ){
          markers.splice(0,i);
        }
        else{
          continue;
        }
      }
      else if(!firstTimeInitialized){
        firstMarker = markers[i];
        routeMarkers.push(firstMarker);
        firstTimeInitialized = true;
      }
      else{
        if(firstMarker.lat != nextMarker.lat || firstMarker.lng != nextMarker.lng){
          routeMarkers.push(nextMarker);
          markers.splice(0,i);
          break;
        }
        else{
          if(i == markers.length-1){
            routeMarkers.push(nextMarker);
            markers.splice(0,i);
            break;
          }

        }
      }
    }
    return routeMarkers;
  }

  setInitialRoutes(allAvailableRoutes:MarkerSpecs[]){
    this.savedWaypoints = JSON.parse(JSON.stringify(allAvailableRoutes));
  }

  setRouteIntervally(markerSpecs:MarkerSpecs[]){
    this.setInitialRoutes(markerSpecs);
   // console.log(" legnth of markers = "+markerSpecs.length);
    //this.clearPreviousRoute(false);
    this.sortedLatlng = [];
    
    for(let i=0;true;i++){

      if(markerSpecs.length>=1){
        if(markerSpecs.length >= 2){
          let templatlng:MarkerSpecs[] = this.getNextMarkers(markerSpecs);
          templatlng.forEach(value=>{
            this.sortedLatlng.push(value);
          });
        }
        else{
          markerSpecs.forEach(value=>{
            this.sortedLatlng.push(value);
          });
          break;
        }
      }
      else{
        break;
      }
      if(i>1000){
        break;
      }

    }
    this.setRouteWaypoints(this.sortedLatlng);
   
  }


  removeUnnecessaryClasses(){
    let unusedBox = this.elementRef.nativeElement.querySelectorAll('.leaflet-routing-container');
    let indexOfWaypointsInPlayRoute = this.elementRef.nativeElement.querySelectorAll('.leaflet-control-layers-expanded .leaflet-control-layers-list');
    let unusedButtons = this.elementRef.nativeElement.querySelectorAll('.leaflet-touch .leaflet-control-layers, .leaflet-touch .leaflet-bar ');
    
    if(unusedButtons){
      unusedButtons.forEach(element=>{
        //element.style.display = "none";
        this.renderer.setStyle(element,"display","none");
      })
    }
    if(unusedBox.length>0){
      unusedBox.forEach(ele=>{
        ele.style.display = "none";
       // this.renderer.setStyle(ele,"display","none");
      })
    }
    if(indexOfWaypointsInPlayRoute){
      indexOfWaypointsInPlayRoute.forEach(ele=>{
        ele.style.display = "none";
        //this.renderer.setStyle(ele,"display","none");
      });
    }
  }


  getPartialWaypoints(markerSpecs:MarkerSpecs[]){
    let wayPoints:any[] = [];
    markerSpecs.forEach(value=>{
      wayPoints.push(L.latLng(value.lat, value.lng));
    });
    return wayPoints;
  }

  showOutlets(event:string){
    if(event){
      
    }
  }



  getColorOfMarker(marker:MarkerSpecs){
    let color= null;
    switch(marker.userEvent.event){
      // case "ATTND_IN":
      //   color = "green";
      //   break;
      // case "ATTND_OUT":
      //   color = "red";
      //   break; 
      // case "GPS_ON":
      //   color = "gray";
      //   break;  
      // case "GPS_OFF":
      //   color = "yellow";
      //   break;  
      case "BREAK_ON":
        color = "purple";
        break;    
      case "BREAK_OFF":
        color = "pink";
        break;    
      case "BATTERY_LOW":
        color = "magenta";
        break;     
      case "DRIVING":
        color = "blue";
        break;    
      case "STATIONARY":
        color = "darkgray";
        break;     
      case "MOVING":
        color = "blue";
        break;    
      // case "AIR_MODE_ON":
      //   color = "violet";
      //   break;   
      // case "AIR_MODE_OFF":
      //   color = "springgreen";
      //   break;   
      default :
        color = "red";
    }
    return color;
  }



  setRouteWaypoints(markerSpecs:MarkerSpecs[]){
    //this.setInitialRoutes(markerSpecs)
    //let sortedMarkers = markerSpecs;
    let sortedMarkers = this.commonService.getSortedRouteAsPerAttendance(markerSpecs);
    let parialRoute = JSON.parse(JSON.stringify(markerSpecs));
    this.setRoute(parialRoute,"red");
    this.setUsersMarker(markerSpecs);
    this.addPlayer(markerSpecs);
    this.removeUnnecessaryClasses();
  }


  setRouteMethod(wayPoints:any[], lineColor:string){
    let routeControl = L.Routing.control({
      serviceUrl: ROUTE_SERVICE,
      waypoints: wayPoints,
      autoRoute:true,
      routeWhileDragging: false,
      showAlternatives: false,
      show: false,
      addWaypoints: false,
      // lineOptions : {
      //   styles : [{color: 'blue', opacity: 0.40, weight: 10}]
      // },
      // routeLine: function(route) {

      //   var line = L.multiOptionsPolyline(route.coordinates, {
      //       multiOptions: {
      //         optionIdxFn: function (latLng, prevLatLng,index) {
      //           return Math.floor(index / 3) % 3;
      //       },
      //       options: [
      //           {color: '#0000FF'}, {color: '#0040FF'}, {color: '#0080FF'},
      //           {color: '#00FFB0'}, {color: '#00E000'}, {color: '#80FF00'},
      //           {color: '#FFFF00'}, {color: '#FFC000'}, {color: '#FF0000'}
      //       ]
      //     },
      //     weight: 5,
      //     lineCap: 'butt',
      //     opacity: 0.75,
      //     smoothFactor: 1
      //   });
    
      //   line.on('mouseover', function() {
      //     this.setText('    ►    ', {
      //       repeat: true,
      //       attributes: {
      //         fill: 'white'
      //       }
      //     });
      //   });
      //   line.on('mouseout', function() {
      //     this.setText(null);
      //   });
      //   return line;
      // },
      lineOptions : {
        styles : [{color: lineColor, opacity: 0.5, weight: 4}]
      },
      createMarker: function() { return null; }
    },
    ).addTo(this.map);

    // routeControl.on('routesfound', (e)=>{
    //   this.showRoutePath(e.routes[0].coordinates)
    //   //this.routeControlArray.push(routeControl);

    // });

    this.routeControlArray.push(routeControl);
  
  }

  sleep(milliseconds) {
    var start = new Date().getTime();
    for (var i = 0; i < 1e7; i++) {
      if ((new Date().getTime() - start) > milliseconds){
        break;
      }
    }
  }

  setRoute(wayPoints:any[],lineColor:string){

    if(wayPoints.length>200){
      while(wayPoints.length>0){
        if(wayPoints.length>200){
          let temWaypoints = wayPoints.slice(0,200);
          wayPoints.splice(0,199);
          this.setRouteMethod(temWaypoints,"red");  
          //this.sleep(3500);
        }
        else{
          let temWaypoints = wayPoints.splice(0,wayPoints.length);
          this.setRouteMethod(temWaypoints,"red");
          break;
        }
      }
    }
    else{
      this.setRouteMethod(wayPoints,lineColor);
    }

  }

  showRoutePath(coordinates:any){

    
    // ... or use the factory
    //let antPolyline = antPath(coordinates);   
    let options ={
      paused:false,
      reverse:false,
      delay:1300,
      dashArray:[10,20]
    }

    let antPolyline = new L.Polyline.AntPath(coordinates, options);
    
    // ... or use the factory
    // antPolyline = L.polyline.antPath(latlngs, options);
    antPolyline.addTo(this.map);

    this.mapAntPath.push(antPolyline);
    //console.log(routeControl);
    // try{
    //   this.userRoutePoliline = L.polyline(coordinates, {snakingSpeed: 100});
    //   this.userRoutePoliline.addTo(this.map).snakeIn();
    // }
    // catch(err){
    //   console.log(" user route not available ");
    // }
  
  }  

  showSearchBox(){

  }

  addPlayer(sortedMarkers:MarkerSpecs[]){

    let latLngArray:any[] = [];
    let dateTimeArray:any[] = [];

    if(sortedMarkers){
      sortedMarkers.forEach(value=>{

        let lat = value.lat;
        let lng = value.lng;

        let subArray = new Array();

        subArray.push(lng);
        subArray.push(lat);
        let date:Date = null;
        if(value.recordedOn){
          date = new Date(value.recordedOn);
        }
        if(value.completedOn){
          date = new Date(value.completedOn);
        }
          
        let usertime = date.getTime();
        
        latLngArray.push(subArray);
        dateTimeArray.push(usertime);
      });
    }

    var items = {
      "type": "Feature",
      "geometry": {
        "type": "MultiPoint",
        "coordinates": latLngArray
      },
      "properties": {
        "time": dateTimeArray
      }
    }


    this.playback = new L.Playback(this.map, items, this.onTimeChange, this.playbackOptions);
    //let playbackCopy = Object.assign({},this.playback);
    this.onTimeChangedValue.emit(this.playback);

  }

  onTimeChange(event:any){
  }

  setUsersMarker(markerSpecs:MarkerSpecs[]){
    let returningMarkers = this.setUsersMarkerIndipendently(markerSpecs);
    if(returningMarkers.length>0){
      returningMarkers.forEach(
        value=>{
          this.markers.push(value);
        }
      )
    }
    
  }

  setUsersMarkerIndipendently(markerSpecs:MarkerSpecs[]){
    let markerBound:any[] = [];
    let localMarkers:any = [];
    if(this.map){
      markerSpecs.forEach(value=>{
        if(value.lat != null && value.lat != undefined && value.lng != null && value.lng != undefined){
          let riseOnMouseHover = value.riseOnHover == null ? true : value.riseOnHover;
          let markerIcon  = this.getIcon(value);
          let localMarker = L.marker([value.lat, value.lng],{icon:markerIcon},{riseOnHover:riseOnMouseHover}).addTo(this.map).bindPopup(value.popupText);
          let marker = L.latLng(value.lat, value.lng);
          this.oms.addMarker(localMarker);
          markerBound.push(marker);
          localMarkers.push(localMarker);
        }
        
      });
      if(markerBound.length>0){
        this.map.fitBounds(markerBound);
      }
    }
    return localMarkers;
  }


  addPlayLayer(){

    // var mstart = L.marker(routeCordinates[0]).addTo(this.map);
    // var mend = L.marker(routeCordinates[routeCordinates.length - 1]).addTo(this.map);

    // this.max = this.routeCordinates.length;

    // console.log(" Marker length = "+this.max);

    // this.routeCordinates = this.routeControl._routes[0].coordinates;

    // this.myMovingMarker = L.Marker.movingMarker(this.routeCordinates, 15000, {
    //   autostart: false,
    //   loop:false
    // });

    // for(let i=0;i<this.routeCordinates.length;i++){
    //   this.myMovingMarker.addStation(i,250);
    // }

    //this.myMovingMarker.options.icon = this.markers[0];

    // this.map.addLayer(this.myMovingMarker);

    // this.myMovingMarker.start();
  }


  removeOutletMarkers(){
    if(this.outletMarkers.length>0){
      this.outletMarkers.forEach(
        value=>{
          this.map.removeLayer(value);
        }
      )
    }
    this.outletMarkers = [];
  }

  removeMarkers(markers:any[]){

    if(markers.length>0){
      markers.forEach(value=>{
        this.map.removeLayer(value);
      });
    }
  }

  addAvailableMarkers(markers:any[]){
    let markerBound:any[] = [];
    if(markers.length>0){
      markers.forEach(
        value=>{
          value.addTo(this.map);
          let marker = L.latLng(value._latlng.lat, value._latlng.lng);
          markerBound.push(marker);
        }
      )
      this.map.fitBounds(markerBound);
    }
  }

  removeAllMarkers(){
    if(this.markers.length>0){
      this.markers.forEach(value=>{
        this.map.removeLayer(value);
      });
    }
    this.markers = [];
    // let clear = L.markerClusterGroup();
    // clear.clearLayers();
    // if(this.map != undefined){
    //   //console.log(this.map._layers);

    //   this.map.eachLayer(layer=>{
    //     console.log(layer);
    //   });
    // }
    
  }


  clearPreviousRouteAndMarkers(clearPreviousMarkerAndRoute?:boolean){
    if(clearPreviousMarkerAndRoute){
      this.removeAllMarkers();
      if(this.playback != null){
        this.playback.destroy();
        this.playback = null;
      }
      if(this.routeControlArray && this.routeControlArray.length !=0){
        //this.map.removeControl(this.routeControl);
        this.routeControlArray.forEach(value=>{
          value.getPlan().setWaypoints([]);
        })
        //this.routeControl.getPlan().setWaypoints([]);
        this.routeControlArray = [];
        this.myMovingMarker = null;
      }
      if(this.userRoutePoliline){
        this.map.removeLayer(this.userRoutePoliline);
        this.userRoutePoliline = null;
      }
      if(this.mapAntPath.length>0){
        this.mapAntPath.forEach(value=>{
          this.map.removeLayer(value);
        });
        this.mapAntPath = [];
      }
      if(this.interval != null || this.interval != undefined){
        clearInterval(this.interval);
      }
    }
  }



  getIcon(markerSpec:MarkerSpecs){
    let icon:any = null;
    //console.log(" _airModeOn :"+markerSpec._airModeOn+"  _attendanceIn:"+markerSpec._attendanceIn+" _attendanceOut:"+markerSpec._attendanceOut+" _batteryLow:"+markerSpec._batteryLow+"  _breakOff"+markerSpec._breakOff+" _breakOn:"+markerSpec._breakOn+" _driving:"+markerSpec._driving+" _gpsOfDueToBatterySave:"+markerSpec._gpsOfDueToBatterySave+" _gpsOff:"+markerSpec._gpsOff+" _gpsOff:"+markerSpec._gpsOff+" _gpsOn:"+markerSpec._gpsOn+" _isDestination:"+markerSpec._isDestination+" _isOutletIcon:"+markerSpec._isOutletIcon+" _isTaskCompleted:"+markerSpec._isTaskCompleted+" _isUserIcon:"+markerSpec._isUserIcon+" _isWaypoint:"+markerSpec._isWaypoint+ " _meeting:"+markerSpec._meeting+"  _stationary:"+markerSpec._stationary);
    if(markerSpec._isUserIcon || (markerSpec._isUserIcon !=null && markerSpec._isUserIcon != undefined)){
      icon = this.getUserIcon(markerSpec);
    }
    else{
      icon = this.getImageIcon(markerSpec);
    }
    return icon;
  }

  getUserIcon(markerSpec:MarkerSpecs):any{
    let userImageCss = this.markerHtmlStyles+this.getImageInCss(markerSpec.userImagePath);
    let myIcon = L.divIcon({
      iconSize      : new L.Point(markerSpec.size.width,markerSpec.size.height),
      html          : `<div style="${outerlocationcircle}"><span style="${userImageCss}"><span></div>`,
      className     : "my-div-icon",
      shadowSize    : [50, 64],
      iconAnchor    : [Math.round(markerSpec.size.width/2),markerSpec.size.height-1],
      shadowAnchor  : [25,63],
      popupAnchor   : [0, -markerSpec.size.height]
    });
    return myIcon;
  }


  getImageIcon(markerSpec:MarkerSpecs){
    let imageIcon:any = null;

    imageIcon = L.Icon.extend({
      options: {
          //shadowUrl: 'leaf-shadow.png',
          iconSize:     [40, 40],
         // shadowSize:   [50, 64],
          iconAnchor:   [20, 40],
          //shadowAnchor: [4, 62],
          popupAnchor:  [0, -40]
      }
    });
    if(markerSpec._isWaypoint || markerSpec._driving ||markerSpec._stationary || markerSpec._breakOff){
      imageIcon = null;
      imageIcon = L.icon({
        iconUrl       : MAP_ICON_PATH+'way-point-small.png',
        iconSize      : [10, 10], // size of the icon
        shadowSize    : [27, 34], // size of the shadow
        iconAnchor    : [5, 5], // point of the icon which will correspond to marker's location
        shadowAnchor  : [4, 62],  // the same for the shadow
        popupAnchor   : [0, -5] // point from which the popup should open relative to the iconAnchor
      });
    }
    else if(markerSpec._isDestination){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'stop.png'});
      // imageIcon = L.icon({
      //   iconUrl       : 'assets/map/stop.png',
      //   iconSize      : [50, 50], // size of the icon
      //   //shadowSize    : [27, 34], // size of the shadow
      //   iconAnchor    : [25, 49], // point of the icon which will correspond to marker's location
      //   //shadowAnchor  : [4, 62],  // the same for the shadow
      //   popupAnchor   : [0, -49] // point from which the popup should open relative to the iconAnchor
      // });
    }
    // else if(markerSpec._isTaskCompleted){
    //   // imageIcon = L.icon({
    //   //   iconUrl       : 'assets/map/taskCompleted.png',
    //   //   iconSize      : [35, 50], // size of the icon
    //   //   //shadowSize    : [27, 34], // size of the shadow
    //   //   iconAnchor    : [17.5, 49], // point of the icon which will correspond to marker's location
    //   //   //shadowAnchor  : [4, 62],  // the same for the shadow
    //   //   popupAnchor   : [0, -49] // point from which the popup should open relative to the iconAnchor
    //   // });
    //   imageIcon = new imageIcon({iconUrl: 'assets/map/task-completed.png'});
    // }
    else if(markerSpec._airModeOn){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'airplane-on.png'});
    }
    else if(markerSpec._attendanceIn){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'attendance-in.png'});
    }
    else if(markerSpec._attendanceOut){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'tracking-stopped.png'});
    }
    else if(markerSpec._batteryLow){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'battery_low.png'});
    }
    // else if(markerSpec._breakOff){
    //   imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'stop.png'});
    // }
    else if(markerSpec._breakOn){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'break.png'});
    }
    // else if(markerSpec._driving){
    //   imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'driving.png'});
    // }
    else if(markerSpec._gpsOfDueToBatterySave){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'gps_off_cuz_battery_saver.png'});
    }
    else if(markerSpec._gpsOff){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'gps_off.png'});
    }
    else if(markerSpec._gpsOn){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'gps_on.png'});
    }
    else if(markerSpec._isOutletIcon){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'outlet.png'});
    }
    else if(markerSpec._isTaskCompleted){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'task-completed.png'});
    }
    else if(markerSpec._meeting){
      imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'meeting.png'});
    }
    // else if(markerSpec._stationary){
    //   imageIcon = new imageIcon({iconUrl: MAP_ICON_PATH+'stationary.png'});
    // }
    

    return imageIcon;
  }

  getImageInCss(path:string){
    return ` background-image    : url(${path}); `;
  }

  showUsers(){
    let myIcon = L.divIcon({
          iconSize      : new L.Point(98, 106),
          html          : `<span style="${markerHtmlStylesTest}"><img src="assets/images/test.png" style=" height: 106px; width: 98px;"><span>`,
          className     : "my-div-icon",
          shadowSize    : [50, 64],
          iconAnchor    : [49, 105],
          shadowAnchor  : [25,63],
          popupAnchor   : [0, -106],
    });
    //this.setUsers();
    //this.setRoute();
    //L.marker([30.733338, 76.233322],{icon:myIcon}).addTo(this.map).bindPopup('<h3>this is user</h3>').openPopup();
    // L.marker([30.737888, 76.695465],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 2');
    // L.marker([30.737393, 76.694611],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 3');
    // L.marker([30.737323, 76.692434],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 4');
    // L.marker([30.737855, 76.692443],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 5');
    // L.marker([30.738594, 76.622128],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 6');
    // L.marker([30.738633, 76.642128],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 7');
    // L.marker([30.732811, 76.668868],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 8');
    // L.marker([30.785834, 76.612234],{riseOnHover:true}).addTo(this.map).bindPopup('Test case 9');
  }

  


  // setUsers(){


  //   let latlng = new CustomLatLng();
  //   latlng.lat = 30.703170;
  //   latlng.lng = 76.701077;


  //   let latlng1 = new CustomLatLng();
  //   latlng1.lat = 30.711905;
  //   latlng1.lng = 76.729207;

  //   let latlng2 = new CustomLatLng();
  //   latlng2.lat = 30.705517;
  //   latlng2.lng = 76.734109;

  //   let latlng3 = new CustomLatLng();
  //   latlng3.lat = 30.692273;
  //   latlng3.lng = 76.728285;


  //   let routers:CustomLatLng[] = [];

  //   for(let i =0; i<350;i++){
  //     let lt = new CustomLatLng();
  //     lt.lat = 30.692273 - (0.0008 * (i*34)) ;
  //     lt.lng = 76.728285 + (0.0005 * (i*22)) ;
  //     //console.log(" lat = "+lt.lat+" lng = "+lt.lng);
  //     routers.push(lt);
  //   }

  //   this.specs = [];

  //   routers.forEach((value,index)=>{
  //     let markerSpecs = new MarkerSpecs();
  //     if(index == 0){
  //       markerSpecs.userImagePath = userImage;
  //       markerSpecs._isUserIcon    = true;
  //       markerSpecs.userName      = "Bhai Saheb";
  //       markerSpecs.lastSeen      = new Date();
  //     }
  //     // else if(index == 1){
  //     //   markerSpecs.isTaskCompleted     = true;
  //     //   markerSpecs.userName            = "Bhai Saheb";
  //     //   markerSpecs.lastSeen            = new Date();
  //     //   markerSpecs.dueDate             = new Date();
  //     //   markerSpecs.taskCompletionDate  = new Date();
  //     // }
  //     else if(index !=0  && index !=routers.length-1){
  //       markerSpecs.isWaypoint = true;
  //       markerSpecs.userName      = "Bhai Saheb";
  //       markerSpecs.lastSeen      = new Date();
  //     }
  //     else{
  //       markerSpecs.isDestination = true;
  //       markerSpecs.userName      = "Bhai Saheb";
  //       markerSpecs.lastSeen      = new Date();
  //     }
  //     markerSpecs.lat           = value.lat;
  //     markerSpecs.lng           = value.lng;
  //     markerSpecs.popupText     = this.getMarkerPopup(markerSpecs);
  //     markerSpecs.size =  new Size();
  //     markerSpecs.size.height   = 106;
  //     markerSpecs.size.width    = 98;


  //     this.specs.push(markerSpecs);
  //   });

  //   //this.setUsersMarker(this.specs);
  // }

  getFormattedTime(){

  }

  getMarkerPopup(specs:MarkerSpecs,isAllUser:boolean){
    let css:string = ``;
    if(specs.dueDate){
      css = `
      <div>
        Name&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: &nbsp;&nbsp;${specs.userName} <br />
        Task Name :&nbsp;&nbsp; ${specs.taskName} <br />
        Outlet Name : ${specs.outletName} <br />
        <span>Due Date : &nbsp;&nbsp ${this.commonService.getDateTime(specs.dueDate)}</span><br />
        Completed Date : ${this.commonService.getDateTime(specs.completedOn)}<br />
        
      </div>
    `
    }
    else if(specs._isOutletIcon){
      css = `
      <div>
        Outlet Name :&nbsp;&nbsp;${specs.outletName} <br/>
        Address &nbsp;&nbsp;&nbsp :  ${specs.outletAddress} <br/>
      </div>
    `  
    }
    else{
      if(isAllUser){
        css =`
      <div>
        Name&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: &nbsp;&nbsp;${specs.userName} <br/>
        Last Seen :&nbsp;&nbsp; ${this.commonService.getTime(specs.lastSeen)} <br/>
        
      </div>
      `
      }
      else{
        css =`
      <div>
        Name&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: &nbsp;&nbsp;${specs.userName} <br/>
        Last Seen :&nbsp;&nbsp; ${this.commonService.getTime(specs.recordedOn)} <br/>
        Event &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp:&nbsp;&nbsp;&nbsp; ${specs.userEvent.description}  
      </div>
      `
      }
      
      //
    }

    return css;
    ;
  }
  
  ngOnDestroy(){
    this.clearPreviousRouteAndMarkers(true);
    this.onPlayActivated.unsubscribe();
    this.onManagerOutletChanged.unsubscribe();
    this.onUserOutletChanged.unsubscribe();
    this.onSingleUserLocationChange.unsubscribe();
  }

}



// let LeafIcon = L.Icon.extend({
//   options: {
//       //iconUrl
//     //iconSize      : [80, 51],
//     //  shadowUrl     : 'assets/images/test.png',
//       shadowSize    : [50, 64],
//       //iconAnchor  : [40, 50],
//       shadowAnchor  : [25,63],
//       popupAnchor   : [0, -106],

//   }
// });


  // width: 3rem;
  // height: 3rem;
  // display: block;
  // left: -1.5rem;
  // top: -1.5rem;
  // position: relative;
  // border-radius: 3rem 3rem 0;
  // transform: rotate(45deg);
  // border: 1px solid #FFFFFF


     //let userIcon = new LeafIcon({iconUrl:"assets/images/start-icon.png",iconSize:[81,51],iconAnchor:[40,50]});
    //let userIcon = new LeafIcon({icon: myIcon});

    // let latlng  = L.latLng(30.732976, 76.69652);
    // let latlng1 = L.latLng(30.732976, 76.69222);
    // let latlng2 = L.latLng(30.732976, 76.69623);
    // let latlng3 = L.latLng(30.733436, 76.45452);
    // let latlng4 = L.latLng(30.732343, 76.67652);
    // let latlng5 = L.latLng(30.722223, 76.33352);
    // let latlng6 = L.latLng(30.733449, 76.11152);
    // let latlng7 = L.latLng(30.732329, 76.44452);

    // let routers:any[] = [];
    // routers.push(latlng);
    // routers.push(latlng1);
    // routers.push(latlng2);
    // routers.push(latlng3);
    // routers.push(latlng4);
    // routers.push(latlng5);
    // routers.push(latlng6);
    // routers.push(latlng7);


    // var marker = new L.Marker([30.733338, 76.233322], {
    //   icon: myIcon
    // });
    // this.map.addLayer(marker);

    //marker.getElement().addClass("my-div-icon");
    //marker.getElement().style = "my-div-icon";
    //marker.getElement().style.border = '5px dotted lime';
    // marker.getElement().style.width = '50px';
    // marker.getElement().style.height = '50px';
    //marker.getElement().style.background-image:url(/assets/images/start-icon.png);
