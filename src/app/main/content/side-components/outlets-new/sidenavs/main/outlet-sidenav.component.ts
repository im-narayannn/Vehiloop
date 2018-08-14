import { CommonService } from './../../../../../../core/services/common.service';
import { APPROVED, PENDING, UNASSIGNED } from './../../outlet-new.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs/Subscription';

import { OutletNewService } from '../../outlet-new.service';
import {User} from '../../outlet-new.model';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';



@Component({
    selector   : 'outlet-new-sidenav',
    templateUrl: './outlet-sidenav.component.html',
    styleUrls  : ['./outlet-sidenav.component.scss']
})
export class OutletMainSidenavComponent implements OnDestroy, OnInit
{
    user: User=new User();
    filterBy: string;

    managerName:string = "";

    onUserDataChangedSubscription: Subscription;

    constructor(private outletNewService: OutletNewService,private sessionHelper:SessionHelperService,public commonService:CommonService)
    {
        this.filterBy = this.outletNewService.filterBy || APPROVED;
        this.onUserDataChangedSubscription =
            this.outletNewService.onManagerDataChanged.subscribe(user => {
              if(user){
                this.user= user;
              }
              else{
                this.user= new User();
              }
            });
    }

    changeFilter(filter)
    {
        this.filterBy = filter;
        this.outletNewService.onFilterChanged.next(this.filterBy);
        if(this.filterBy == APPROVED){
          
          this.outletNewService.getOutlets(null,null,null,APPROVED);
        }
        else if(this.filterBy == PENDING){
          this.outletNewService.getOutlets(null,null,null,PENDING);
        }
        else{
          this.outletNewService.getOutlets(null,null,null,UNASSIGNED);
        }

        // this.usersService.onFilterChanged.next(this.filterBy);
    }

    ngOnInit(){
      this.filterBy = APPROVED;
      this.initManager();
    }

    getActiveNavBackgroundColor(filterBy:string){
      let bgColor = "white";
      if(this.filterBy === filterBy){
        bgColor = "#38ceaf";
      }
      return bgColor;
    }

    initManager(){
      let currentUser=<any>this.sessionHelper.get('username');
      this.managerName = currentUser.firstName+" "+currentUser.lastName;
    }


    ngOnDestroy()
    {
        this.onUserDataChangedSubscription.unsubscribe();
    }
}
