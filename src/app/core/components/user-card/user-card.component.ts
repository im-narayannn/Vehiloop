import { HttpRestClientService } from './../../security/http-client.service';
import { CommonService } from './../../services/common.service';
import { BinosService } from './../../../main/content/side-components/dashboard/binos/binos.service';
import { User } from '../../../main/content/side-components/dashboard/binos/binos.model';
import { Component, Input, EventEmitter, Output, OnChanges, SimpleChanges, OnInit, OnDestroy } from '@angular/core';
import { IMAGE_END_POINT } from '../../security/global';
import { Subscription } from '../../../../../node_modules/rxjs/Subscription';
import { LeafletCustomComponent } from '../leaflet-component/leaflet-map.component';


declare var L;

@Component({
    selector        : "user-card-component",
    templateUrl     : "./user-card.component.html",
    styleUrls       : ["./user-card.component.scss"]
})

export class UserCardComponent implements OnChanges,OnInit,OnDestroy{

    @Input() users:User[];
    @Input() isToggleActive:boolean;
    @Output() clickedUser:EventEmitter<User> = new EventEmitter();

    onLeafletComponentChanged:Subscription;

    leafletComponent:LeafletCustomComponent;

    downloadImagePath = IMAGE_END_POINT;

    showLastLocation:boolean = true;
    lastLocationMarker:any;
    
    onBackChanged:Subscription;

    constructor(private binosService:BinosService, 
                private commonService:CommonService,
                private restClient: HttpRestClientService){}

   // geocodeService = L.esri.Geocoding.geocodeService();

    ngOnChanges(changes: SimpleChanges){
        for (let propName in changes) {
          let change = changes[propName];
          if(propName=='users'){
            this.users=change.currentValue;
          }
        }
    }

    getUserEvent(user:User){
        let userEvent = "no event found";
        if(user){
            if(user.userEvent){
                userEvent = user.userEvent.description;
            }
        }
        return userEvent;
    }

    ngOnInit(){
        //this.geocodeService.reverse().latlng(e.latlng).run(function(error, result) {
            this.onLeafletComponentChanged         = this.binosService.lefletComponent.subscribe(
                value=>{
                  if(value){
                    this.leafletComponent = value;
                  }
                }
              );
              this.onBackChanged = this.binosService.onBackChanged.subscribe(
                  value=>{
                      if(value){
                          this.removeLocationMarker();
                      }
                  }
              );
    }

    setUserLocationName(user:User){
        // let location:string = "Unknown";
        // if(user){
        //     if(user.latitude && user.longitude){
        //         this.geocodeService.reverse().latlng(user.latitude,user.longitude).run(function(error, result) {
        //             console.log(error + "error  ,  result = "+result);
        //         }); 
        //     }
        // }
        // return location;
    }

    toggle(user:User){
        this.removeLocationMarker();
        if(this.isToggleActive){
            this.binosService.onPlayActivated.next(true);
            this.clickedUser.emit(user);
        }
    }


    addMarkerInAList(allAvailableMarkers:any[],markers:any[]){
        if(this.leafletComponent){
            if(markers){
                if(markers.length>0){
                    this.leafletComponent.markers.forEach(value=>{
                        allAvailableMarkers.push(value);
                    })
                }
            }
        }
    }

    showUserLastLocation(event:any,user:User){
        let allAvailableMarkers:any[] = [];
        this.addMarkerInAList(allAvailableMarkers,this.leafletComponent.markers);
        this.addMarkerInAList(allAvailableMarkers,this.leafletComponent.outletMarkers);
        event.stopPropagation();
        if(user.latitude != null && user.longitude != null){
            if(this.showLastLocation){
                if(this.leafletComponent){
                    this.leafletComponent.removeMarkers(allAvailableMarkers);
                    
                    var pulsingIcon = L.icon.pulse({iconSize:[20,20],color:'red'});
                    this.lastLocationMarker = L.marker([user.latitude,user.longitude],{icon: pulsingIcon}).addTo(this.leafletComponent.map).bindPopup(`
                    <div>
                      Name&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: &nbsp;&nbsp;${user.firstName} <br/>
                      Last Seen &nbsp:&nbsp;&nbsp; ${this.commonService.getDateTime(user.lastTimestamp)} <br/>
                    </div>
                    `);

                    let markerBound:any[] = [];
                    let marker = L.latLng(user.latitude, user.longitude);
                    markerBound.push(marker);
                    this.leafletComponent.map.fitBounds(markerBound);
                }
            }
            else{
                this.removeLocationMarker();
                this.leafletComponent.addAvailableMarkers(allAvailableMarkers);
            }
            this.showLastLocation = !this.showLastLocation;
        }
        else{
            this.restClient.showMessage("Last Location of that \""+user.firstName+" "+user.lastName+"\" Not available ")
        }   

        
    }

    removeLocationMarker(){
        if(this.lastLocationMarker){
            let markers:any[] = [];
            markers.push(this.lastLocationMarker);
            this.leafletComponent.removeMarkers(markers);
        }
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

    getIconClass(user:User){
        let iconclass = "fa fa-battery-empty";
        if(user.batteryLevel){
            if(user.batteryLevel >= 90){
                iconclass = "fa fa-battery-full";
            }
            else if(user.batteryLevel >= 70 && user.batteryLevel < 90){
                iconclass = "fa fa-battery-three-quarters";
            }
            else if(user.batteryLevel >=50  && user.batteryLevel < 70){
                iconclass = "fa fa-battery-half"
            }
            else if(user.batteryLevel >=20 && user.batteryLevel < 50){
                iconclass = "fa fa-battery-quarter";
            }
            else if(user.batteryLevel < 20){
                iconclass = "fa fa-battery-empty";
            }
        }
        return iconclass;        
    }

    getIconColor(user:User){
        let color = "black";
        // if(user.batteryLevel){
        //     if(user.batteryLevel >= 90){
        //         color = "darkgreen";
        //     }
        //     else if(user.batteryLevel >= 70 && user.batteryLevel < 90){
        //         color = "green";
        //     }
        //     else if(user.batteryLevel >=50  && user.batteryLevel < 70){
        //         color = "lawngreen"
        //     }
        //     else if(user.batteryLevel >=20 && user.batteryLevel < 50){
        //         color = "gold";
        //     }
        //     else if(user.batteryLevel < 20){
        //         color = "red";
        //     }
        // }
        return color;
    }

    getLastTimestamp(user:User){
        let lastTimestamp = "";
        if(user.lastTimestamp !== null){
            lastTimestamp = this.commonService.getShortTime(user.lastTimestamp);
        }
        return lastTimestamp;
    }

    fullName(firstName:string,lastName:string):string{
        return firstName+" "+lastName;
      }
  
      getUserImage(value:User):string{
        let imagePath:string;
        if(value.imagePath){
          imagePath = this.downloadImagePath+value.imagePath;
        }
        else{
          imagePath = "assets/images/avatars/profile.jpg";
        }
        return imagePath;
      }

      ngOnDestroy(){
        this.onBackChanged.unsubscribe();
        this.onLeafletComponentChanged.unsubscribe();
      }
}