import { LeafletCustomComponent } from './../leaflet-component/leaflet-map.component';

import { Component, Inject, ViewEncapsulation, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef, OnDestroy, ElementRef } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';


@Component({
    selector     : 'leaflet-outlet-dialog',
    templateUrl  : './leaflet-outlet-dialog.component.html',
    styleUrls    : ['./leaflet-outlet-dialog.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class LeafletChooseLocationDialog implements OnInit, OnDestroy,AfterViewInit
{

    @ViewChild(LeafletCustomComponent) leaflet:LeafletCustomComponent;
    

    isChildInit:boolean = false;

    constructor(
        public dialogRef: MatDialogRef<LeafletChooseLocationDialog>,
        @Inject(MAT_DIALOG_DATA) private data: any,
        private changeDetection: ChangeDetectorRef,
        private elementRef:ElementRef,
    )
    {

    }
    ngOnInit(){

     
    }


    ngAfterViewInit(){
        this.isChildInit = true;

        let map = this.elementRef.nativeElement.querySelector('#map');

        if(map){
            map.style.height = "72%";
            map.style.width = "59%";
        }
        
        this.leaflet.searchGeoLocation();

    }
    setUserLocation(){
        console.log(this.leaflet.map);
        let location =this.leaflet.choosedLocation;
        this.dialogRef.close(location);
    }

    ngOnDestroy(){

    }
  }