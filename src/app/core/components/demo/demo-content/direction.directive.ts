import { Directive,  Input, SimpleChanges} from '@angular/core';
declare var google: any;
import {GoogleMapsAPIWrapper} from '@agm/core';
import {MapUpdateService} from './dataupdate.service';

@Directive({
  selector: 'sebm-google-map-directions',
  providers : [MapUpdateService]
})
export class DirectionsMapDirective {
  @Input() origin:any ;
  @Input() destination:any;
  @Input() originPlaceId:any;
  @Input() destinationPlaceId:any;
  @Input() waypoints:any;
  @Input() directionsDisplay:any;
  @Input() estimatedTime : any;
  @Input() estimatedDistance : any;

  constructor (private gmapsApi: GoogleMapsAPIWrapper,private mapUpdate:MapUpdateService) {
    mapUpdate.mapUpdateEvent$.subscribe(()=>{
      this.updateDirections();
    });
  }
  ngOnInit(){
    this.updateDirections();
  }
  ngOnChanges(changes: SimpleChanges){
    console.log()
    for (let propName in changes) {
      let change = changes[propName];

      if(propName=='origin'){
        this.origin=change.currentValue;
      }
      if(propName=='destination'){
        this.destination=change.currentValue;
      }
      if(propName=='waypoints'){
        this.waypoints=change.currentValue;
      }
    }
  }
  updateDirections(){
    var request = {
      origin: {lat: this.origin.latitude, lng: this.origin.longitude},
      destination: {lat: this.destination.latitude, lng: this.destination.longitude},
      waypoints: this.waypoints,
      optimizeWaypoints: false,
      travelMode: 'DRIVING'
    };
    this.gmapsApi.getNativeMap().then(map => {
              var directionsService = new google.maps.DirectionsService;
              var directionsDisplay = new google.maps.DirectionsRenderer;
              directionsDisplay.setMap(map);
              directionsService.route(request , function(response, status) {
                                if (status === 'OK') {
                                  directionsDisplay.setDirections(response);
                                } else {
                                  window.alert('Directions request failed due to ' + status);
                                }
              });

    });
  }


//  constructor (private gmapsApi: GoogleMapsAPIWrapper) {
    //this.updateDirections();
  //}
  // updateDirections(){
  //   this.gmapsApi.getNativeMap().then(map => {
  //             var directionsService = new google.maps.DirectionsService;
  //             var me = this;
  //             var latLngA = new google.maps.LatLng({lat: this.origin.latitude, lng: this.origin.longitude });
  //             var latLngB = new google.maps.LatLng({lat: this.destination.latitude, lng: this.destination.longitude });
  //             this.directionsDisplay.setMap(map);
  //             this.directionsDisplay.setOptions({
  //               polylineOptions: {
  //                           strokeWeight: 8,
  //                           strokeOpacity: 0.7,
  //                           strokeColor:  '#00468c'
  //                       }
  //               });
  //             this.directionsDisplay.setDirections({routes: []});
  //             directionsService.route({
  //                     origin: {placeId : this.originPlaceId },
  //                     destination: {placeId : this.destinationPlaceId },
  //                     waypoints: this.waypoints,
  //                     travelMode: google.maps.DirectionsTravelMode.DRIVING
  //                     //travelMode: 'DRIVING'
  //                   }, function(response: any, status: any) {
  //                               if (status === 'OK') {
  //                                 me.directionsDisplay.setDirections(response);
  //                                 map.setZoom(30);
  //                                 //console.log(me.getcomputeDistance (latLngA, latLngB));
  //                                 var point = response.routes[ 0 ].legs[ 0 ];
  //                                 me.estimatedTime = point.duration.text ;
  //                                 me.estimatedDistance = point.distance.text;
  //                                 console.log(me.estimatedTime);
  //                                 console.log( 'Estimated travel time: ' + point.duration.text + ' (' + point.distance.text + ')' );
  //
  //                               } else {
  //                                 console.log('Directions request failed due to ' + status);
  //                               }
  //             });
  //   });
  //
  // }

  private getcomputeDistance(latLngA: any , latLngB: any )
  {
    return (google.maps.geometry.spherical.computeDistanceBetween(latLngA, latLngB) / 1000).toFixed(2);
  }
}
