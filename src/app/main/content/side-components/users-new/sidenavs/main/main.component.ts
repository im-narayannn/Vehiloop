import { CommonService } from './../../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs/Subscription';

import { UsersService } from '../../users.service';
import {User} from '../../users.model';

import {SessionHelperService} from '../../../../../../core/security/session-helper.service';


const APPROVED = "APPROVED";
const REJECTED = "REJECTED";

@Component({
    selector   : 'fuse-contacts-main-sidenav',
    templateUrl: './main.component.html',
    styleUrls  : ['./main.component.scss']
})
export class FuseContactsMainSidenavComponent implements OnDestroy, OnInit
{
    user: User=new User();
    filterBy: string;

    onUserDataChangedSubscription: Subscription;

    managerName:string = "";

    constructor(private usersService: UsersService,
                private sessionHelper:SessionHelperService,
                public commonService:CommonService)
    {
        this.filterBy = this.usersService.filterBy || APPROVED;

    }

    changeFilter(filter)
    {
        this.filterBy = filter;
        if(filter==APPROVED){
          this.usersService.getUsers(null,null);
        }
        else{
          this.usersService.getPendingUsers(null,null);
        }

        // this.usersService.onFilterChanged.next(this.filterBy);
    }

    ngOnInit(){
      this.filterBy = APPROVED;
      this.initManager();
      this.onUserDataChangedSubscription = this.usersService.onManagerDataChanged.subscribe(user => {
        if(user){
          this.user= user;
        }
        else{
          this.user= new User();
        }
      });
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
