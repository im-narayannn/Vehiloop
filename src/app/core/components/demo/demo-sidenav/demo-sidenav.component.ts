import { LeafletCustomComponent } from '../../leaflet-component/leaflet-map.component';
import { BinosService } from '../../../../main/content/side-components/dashboard/binos/binos.service';
import { FormControl } from '@angular/forms';
import { CompletedTaskList } from '../../../../main/content/side-components/dashboard/binos/binos.model';
import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnDestroy, ViewChild } from '@angular/core';
import {UserActivity} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import {User} from '../../../../main/content/side-components/dashboard/binos/binos.model';
import {PageState} from './pagination.model'
import {Subject} from 'rxjs/Subject';
import {BinosCommonService} from '../binos-frontend.service';

import {HttpRestClientService} from '../../../security/http-client.service';
import { Subscription } from 'rxjs/Subscription';
import { IMAGE_END_POINT } from '../../../security/global';

@Component({
    selector   : 'fuse-demo-sidenav',
    templateUrl: './demo-sidenav.component.html',
    styleUrls  : ['./demo-sidenav.component.scss'],
})
export class FuseDemoSidenavComponent implements OnInit , OnDestroy
{
    @Input() userActivity:UserActivity;
    @Output() clickedUserInfo: EventEmitter<User> = new EventEmitter();
    @Output() pageValueChanged = new EventEmitter<PaginateValue>();
    @Input() completedTaskList:CompletedTaskList;

    downloadImagePath = IMAGE_END_POINT;
    

    pageState: PageState= new PageState();

    onBackChanged : Subscription;

    searchInput:FormControl;

    userSearchText:string;
    selectedDate:Date = new Date();

    resultPerPage:number=10;
    current_page:number=0;
    total:number=0;
    resultsPerPage=[5,10,20,50];

    maxDate:Date = new Date();
    private enableLoad = new Subject<any>();

    private disableLoad= new Subject<any>();

  

   // Observable string streams

    ngOnChanges(changes: SimpleChanges){
      for (let propName in changes) {
        let change = changes[propName];
        if(propName=='userActivity'){
          this.userActivity=change.currentValue;
          this.initPagination();
        }
        if(propName == 'completedTaskList'){
        }
      }
    }


    ngOnInit(){
      this.selectedDate = new Date();

      this.searchInput.valueChanges
      .debounceTime(600)
      .distinctUntilChanged()
      .subscribe(searchText => {
        this.userSearchText = searchText.trim();
        this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);
      });

      this.onBackChanged = this.binosService.onBackChanged.subscribe(
        value=>{
            if(value){
                this.selectedDate = value;
            }
        }
    )
      // this.onBackChanged = this.binosService.onBackChanged.subscribe(
      //   value=>{
      //     if(value.userId){
      //       this.toggle(value);
      //     }
      //   }
      // )
    }

    userDataByDate(){

      this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);
    }

    onUserCardClick(user:User){
      
    }


    search:string="";
    constructor(private bionsCommonService:BinosCommonService, 
                private showMessage:HttpRestClientService,
                private binosService:BinosService
              )
    {
      this.searchInput = new FormControl('');
      this.pageState.size = this.resultsPerPage[1];
      this.pageState.page = 0;
      this.initPagination();
    }

    initPagination(){
      if(this.userActivity !=null && this.userActivity !=undefined ){
        this.total        = this.userActivity.totalElements;
      //  this.resultPerPage= this.userActivity.numberOfElements;
        this.current_page = this.userActivity.number+1;
      }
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
      if(user.latitude == null || user.latitude == undefined){
        this.showMessage.showMessage(" User Last Location Not Available");
      }
      else{
        this.binosService.singleUserLocationOnMap.next(user);
      }
    }

    toggle(user:User){
      user.playActive=!user.playActive;
      if(user.playActive){
        this.binosService.getSingleUserInfo(user,this.selectedDate);
        this.binosService.singleUserLocationOnMap.next(user);
      }
      else{
        this.binosService.searchUserActivities(null,null,this.selectedDate,this.userSearchText);      }
    }

    // pageNumberChanged(value:any){
    //   this.pageState.page=value;
    //   this.pageState.size= this.resultPerPage;
    //   this.pageSizeChanged();
    // }

    pageChanged(pageChange:PaginateValue){
      // console.log("page Changed");
      //   this.usersService.getUsers(pageChange.pageIndex,pageChange.pageSize);
      // }
      // else{
      //   this.usersService.getPendingUsers(pageChange.pageIndex,pageChange.pageSize);
      // }
      this.pageValueChanged.emit(pageChange);
    }

    ngOnDestroy(){
      this.onBackChanged.unsubscribe();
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
