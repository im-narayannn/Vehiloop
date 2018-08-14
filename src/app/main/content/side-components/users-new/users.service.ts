import { APPROVEDOUTLET, PENDINGOUTLET } from './../../../../core/services/common.service';
import { DropDown, OutletList } from '../outlets-new/outlet-new.model';
import { CommonService, COMMON_ERROR_MESSAGE, UNASSIGNEDOUTLET } from '../../../../core/services/common.service';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Subject } from 'rxjs/Subject';

import { FuseUtils } from '../../../../core/fuseUtils';

import {HttpParams } from '@angular/common/http';
import { Contact } from './users.model';
import {HttpRestClientService} from '../../../../core/security/http-client.service';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../core/security/session-helper.service';
import {User,PendingUser,PendingUserObject, UserSearch, AccountDetails, AccountStatus} from './users.model';




@Injectable()
export class UsersService implements Resolve<any>
{


    //previos    _userEndPoints                  = "accounts/user/find/user";//99/manager";
    _userEndPoints                  = "accounts/user";
    _managerDataEndPoints           = "accounts/user/find/userId";
    _usersSearcyByKeywordEndPoints  = "accounts/user/search" //"/119";
    _userApprovalKeywordsEndPoints  = "accounts/user/approvalKeywords";
    _pendingUsersEndPoints          = "accounts/user/pending";
    _approveUserEndPoints           = "accounts/user/approve";
    _userOutletMapping              = "accounts/user/outlets/mapping";
    _getUserOutlets                 = "accounts/outlet/outlet";//id
    _managerApprovedOutlets         = "accounts/outlet/managerId";
    _deleteUser                     = "accounts/user/removeUserList"; //?uId=23"
    


    onUsersChanged: BehaviorSubject<any> = new BehaviorSubject(null);
    onSelectedUsersChanged: BehaviorSubject<any> = new BehaviorSubject(null);
    onUserDataChanged: BehaviorSubject<any> = new BehaviorSubject(null);
    onSearchTextChanged: Subject<any> = new Subject();
    onFilterChanged: Subject<any> = new Subject();
    onManagerDataChanged:BehaviorSubject<any> = new BehaviorSubject(null);
    onUserSearchChanged:BehaviorSubject<any> = new BehaviorSubject(null);

    onUploadCSVChanged:BehaviorSubject<any> = new BehaviorSubject(null);

    onApprovedOutletDropdownChanged:BehaviorSubject<any> = new BehaviorSubject(null);
    onSelectedOutletDropdownChanged:BehaviorSubject<any> = new BehaviorSubject(null);
    onUnassignedOutletDropdownChanged:BehaviorSubject<any> = new BehaviorSubject(null);

    afterOutletUserMapping:BehaviorSubject<any> = new BehaviorSubject(null);
    onUserCSVSaved:BehaviorSubject<any>   = new BehaviorSubject(null);

    contacts: Contact[];
    users:User[]=new Array<User>();
    user: any;
    selectedUsers: string[] = [];

    editUserId:number;

    searchText: string;
    filterBy: string;
    approvedOutletDropdown:DropDown[] = new Array<DropDown>();
    unassignedOutletDropdown:DropDown[] = new Array<DropDown>();
    selectedOutletDropdown:DropDown[] = [];
    userOutlets:OutletList;


    constructor(private http: HttpClient,
                private sessionHelper:SessionHelperService,
                private httpClientService:HttpRestClientService,
                private router:Router,
                private commonService:CommonService
              )
    {
    }

    /**
     * The Contacts App Main Resolver
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {

        this.getUsers(null,null,"");
        this.getManager();
        this.onUploadCSVChanged.next(false);
        this.getManagerOutlets();
        this.getManagerOutlets(UNASSIGNEDOUTLET);
    }

    getManager(){
      let managerId:number = this.commonService.getManagerId();
      if(managerId!=null && managerId !=undefined){
        this.httpClientService.getData(this._managerDataEndPoints+"/"+managerId).subscribe(
          httpResponse=>{
              this.onManagerDataChanged.next(httpResponse);
          }
        );
      }
    }

    getManagerOutlets(params?:string){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let httpParams:HttpParams = new HttpParams();
            if(params == undefined || params == APPROVEDOUTLET){
                httpParams = httpParams.append("status",APPROVEDOUTLET);
            }
            else if(params == UNASSIGNEDOUTLET){
                httpParams = httpParams.append("status",UNASSIGNEDOUTLET);
            }
            this.httpClientService.search(this._managerApprovedOutlets+"/"+managerId,httpParams).subscribe(
                (httpResponse:OutletList)=>{
                    if(httpResponse.content){
                        if(params == undefined || params == APPROVEDOUTLET){
                            this.approvedOutletDropdown = this.outletParsingToDropDown(httpResponse);
                            // if(this.userOutlets){
                            //     this.parseUsersOutlet(this.userOutlets);
                            // }
                            this.removeSelectedOutletsFromApprovedOutlet();
                            this.onApprovedOutletDropdownChanged.next(this.approvedOutletDropdown);
                        }
                        else if(params == UNASSIGNEDOUTLET){
                            this.unassignedOutletDropdown  =  this.outletParsingToDropDown(httpResponse);
                            this.onUnassignedOutletDropdownChanged.next(this.unassignedOutletDropdown);
                        }
                    }
                }
            );
        }
    }

    outletParsingToDropDown(list:OutletList){
        let userDropdown:DropDown[] = new Array<DropDown>();
        list.content.forEach(value=>{
          let user = new DropDown();
          user.id = value.id.toString();
          user.itemName = value.name;
          userDropdown.push(user);
        });
        return userDropdown;
    }

    removeSelectedOutletsFromApprovedOutlet(){
        if(this.selectedOutletDropdown){
            if(this.selectedOutletDropdown.length>0){
                if(this.approvedOutletDropdown){
                    if(this.approvedOutletDropdown.length>0){
                        for(let i=0;i<this.selectedOutletDropdown.length;i++){
                            for(let j=0;j<this.approvedOutletDropdown.length;j++){
                                let selectedOutlet = this.selectedOutletDropdown[i];
                                let approvedOutlet = this.approvedOutletDropdown[j];
                                if(selectedOutlet.id === approvedOutlet.id){
                                    this.approvedOutletDropdown.splice(j,1);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    getUserOutlets(userId:number){
        this.editUserId = userId;
        if(userId != null && userId != undefined){
          this.httpClientService.getData(this._getUserOutlets+"/"+userId).subscribe(
            (httpReponse:OutletList)=>{
                if(httpReponse){
                    this.userOutlets = httpReponse;
                    this.selectedOutletDropdown = this.outletParsingToDropDown(this.userOutlets);
                    this.removeSelectedOutletsFromApprovedOutlet();
                    this.onSelectedOutletDropdownChanged.next(this.selectedOutletDropdown);
                }
            }
          );
        }
    }
  
    parseUsersOutlet(outlets:OutletList){
        let selectedUserDropdown:DropDown[] =[];
        outlets.content.forEach(selected=>{
          this.approvedOutletDropdown.forEach(all=>{
            let outletId:number = +all.id;
            if(selected.id === outletId){
              selectedUserDropdown.push(all);
            }
          });
        });
        this.onSelectedOutletDropdownChanged.next(selectedUserDropdown);
    }

    getPendingUsers(currentPage:number,pageSize:number){
        this.deselectUsers();  
        let managerId= this.commonService.getManagerId();
        currentPage = this.commonService.getCurrentPage(currentPage);
        pageSize    = this.commonService.getPageSize(pageSize);
        if(managerId){
        let httpParams:HttpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
        this.httpClientService.search(this._pendingUsersEndPoints+"/"+managerId,httpParams).subscribe(
          (httpResponse:PendingUserObject)=>{
            if(httpResponse){
              this.parsePendingUsers(httpResponse);
              this.filterBy= PENDINGOUTLET;
              this.onFilterChanged.next(PENDINGOUTLET);

            }
          }
        );
      }
    }




    parsePendingUsers(pendingUser:PendingUserObject){
      let users:User[]=new Array<User>();
      let userSearch:UserSearch= new UserSearch();
      pendingUser.content.forEach(value=>{
        let user = new User();
        user.id = value.accountId;
        user.emailId= value.emailId;
        user.phoneNo= value.phoneNo;
        user.accountDetail = new AccountDetails();
        user.accountDetail.firstName = value.firstName;
        user.accountDetail.middleName = "";
        user.accountDetail.lastName = value.lastName;
        user.accountStatus = new AccountStatus();
        user.accountStatus.status = value.status;
        users.push(user);
      });
      userSearch.content       = users;
      userSearch.totalElements = pendingUser.totalElements;
      userSearch.number        = pendingUser.number;
      userSearch.size          = pendingUser.size;
      this.users = users;
      this.onUsersChanged.next(users);
      this.onUserSearchChanged.next(userSearch);
    }


    approveAndRejectUsers(type:string,pendingUsers:PendingUser[]){
      let managerId= this.commonService.getManagerId();
      this.httpClientService.postData(this._approveUserEndPoints+"/"+managerId,pendingUsers).subscribe(
        (httpResponse)=>{
          if(type==APPROVEDOUTLET){
              this.httpClientService.showMessage(" Users added Succsufully.");
          }
          else{
              this.httpClientService.showMessage(" Users Removed Succsufully.");
          }
          this.deselectUsers();
          this.getPendingUsers(null,null);
        },
        error=>{
          this.httpClientService.showMessage(" Something went wrong. Please try later");
        }
      );
    }

    approveSelectedContacts(){
      let approvingUsers:PendingUser[]=this.parseUserToPendingObject(APPROVEDOUTLET);
      this.approveAndRejectUsers(APPROVEDOUTLET,approvingUsers);

    }

    rejectSelectedContacts(){
      let pendingUsers:PendingUser[]=this.parseUserToPendingObject('REJECTED');
      this.approveAndRejectUsers("REJECTED",pendingUsers);
    }

    parseUserToPendingObject(status:string):PendingUser[]{
      let pendingUsersList:PendingUser[]= new Array<PendingUser>();
      this.selectedUsers.forEach(value=>{
        for(let i=0;i<this.users.length;i++){
          let user= this.users[i];
          if(user.id.toString()==value){
            let pendingUser= new PendingUser();
            pendingUser.accountId = user.id;
            pendingUser.emailId   = user.emailId;
            pendingUser.firstName = user.accountDetail.firstName;
            pendingUser.lastName  = user.accountDetail.lastName;
            pendingUser.phoneNo   = user.phoneNo;
            pendingUser.status    = status;
            pendingUsersList.push(pendingUser);
          }
        }
      });
      return pendingUsersList;
    }

    userOutletMapping(selectedOutlets:DropDown[]){
        let selectedUserIds : number[]=[];
        let userId:number;
        selectedOutlets.forEach(value=>{
          let userId:number = +value.id;
          selectedUserIds.push(userId);
        });
        let newUser= <any>this.sessionHelper.get("newUserId");
        if(newUser != null && newUser != undefined){
            userId = newUser.id;
        }
        else{
            userId = this.editUserId;
        }

        if(userId != null && userId != undefined){
          let params = new HttpParams().set("userId",userId.toString());
          this.httpClientService.postData(this._userOutletMapping,selectedUserIds,params).subscribe(
            httpResponse=>{
              if(newUser != null && newUser != undefined){
                this.httpClientService.showMessage("User saved Successfully");
              }
              else{
                this.httpClientService.showMessage("User Updated Successfully");
              }
              this.afterOutletUserMapping.next(true);
              this.sessionHelper.removeBykey("newUserId");
            }
          )
        }
        else{
          this.httpClientService.showMessage("Something went wrong ");
        }
    }

    getUsers(currentPage?:number,pageSize?:number,searchParams?:string){
      this.deselectUsers();
      let managerId :number= this.commonService.getManagerId();
      currentPage = this.commonService.getCurrentPage(currentPage);
      pageSize    = this.commonService.getPageSize(pageSize);
      if(searchParams==undefined){
        searchParams="";
      }
      let httpParams:HttpParams=new HttpParams()
                      .set("size",pageSize.toString())
                      .set("page",currentPage.toString())
                      .set("search",searchParams)
                      .set("status",APPROVEDOUTLET);
       this.httpClientService.search(this._userEndPoints+"/"+managerId+"/employees",httpParams).subscribe(
         httpResponse=>{
           this.users=httpResponse.content;
           this.onUsersChanged.next(httpResponse.content);
           this.onUserSearchChanged.next(httpResponse);
           this.onFilterChanged.next(APPROVEDOUTLET)
           this.filterBy= APPROVEDOUTLET;
         },
         error=>{
           console.log(" Error occured");
         }
       );
    }

    deleteUser(ids:number[])
    {
        let httpParams:HttpParams=new HttpParams().set("uIdList",ids.toString());
        this.httpClientService.deleteData(this._deleteUser,httpParams).subscribe(
            response=>{
                this.httpClientService.showMessage("User Deleted Successfully.");
                this.getUsers();
            },
            error=>{
                this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    deleteSelectedUsers()
    {
        console.log(this.selectedUsers);
        let usersArray:number[] = new Array();
        this.selectedUsers.forEach(value=>{
            let userId:number = +value;
           usersArray.push(userId);
        });
        this.deleteUser(usersArray);
        console.log(" after conversion "+usersArray);
    }




  

    // getUsersByKeyword(keyword:string,currentPage:number,pageSize:number){
    //   if(keyword){
    //     let keywords = keyword.trim();
    //     if(currentPage==null){
    //       currentPage=0;
    //     }
    //     if(pageSize==null){
    //       pageSize=5;
    //     }
    //
    //     let manager=<any>this.sessionHelper.get('username');
    //     if(manager){
    //       let managerId=manager.userId;
    //       this.httpClientService.getData(this._usersSearcyByKeywordEndPoints+"/"+keywords+"/"+managerId).subscribe(
    //         httpResponse=>{
    //
    //         },
    //         error=>{
    //
    //         }
    //       );
    //     }
    //   }
    // }

    getContacts(): Promise<any>
    {
        return new Promise((resolve, reject) => {
                this.http.get('api/contacts-contacts')
                    .subscribe((response: any) => {

                        this.contacts = response;

                        if ( this.filterBy === 'starred' )
                        {
                            this.contacts = this.contacts.filter(_contact => {
                                return this.user.starred.includes(_contact.id);
                            });
                        }

                        if ( this.filterBy === 'frequent' )
                        {
                            this.contacts = this.contacts.filter(_contact => {
                                return this.user.frequentContacts.includes(_contact.id);
                            });
                        }

                        if ( this.searchText && this.searchText !== '' )
                        {
                            this.contacts = FuseUtils.filterArrayByString(this.contacts, this.searchText);
                        }

                        this.contacts = this.contacts.map(contact => {
                            return new Contact(contact);
                        });

                        this.onUsersChanged.next(this.contacts);
                        resolve(this.contacts);
                    }, reject);
            }
        );
    }

    getUserData(): Promise<any>
    {
        return new Promise((resolve, reject) => {
                this.http.get('api/contacts-user/5725a6802d10e277a0f35724')
                    .subscribe((response: any) => {
                        this.user = response;
                        this.onUserDataChanged.next(this.user);
                        resolve(this.user);
                    }, reject);
            }
        );
    }

    /**
     * Toggle selected contact by id
     * @param id
     */
    toggleSelectedContact(user,userType?)
    {
        // First, check if we already have that todo as selected...
        if ( this.selectedUsers.length > 0 )
        {
            const index = this.selectedUsers.indexOf(user.toString());

            if ( index !== -1 )
            {
                this.selectedUsers.splice(index, 1);

                // Trigger the next event
                this.onSelectedUsersChanged.next(this.selectedUsers);

                // Return
                return;
            }
        }

        // If we don't have it, push as selected
        if(userType){
          this.filterBy   =userType;
          this.onFilterChanged.next(userType);
        }

        this.selectedUsers.push(user.toString());

        // Trigger the next event
        this.onSelectedUsersChanged.next(this.selectedUsers);
    }

    /**
     * Toggle select all
     */
    toggleSelectAll()
    {
        if ( this.selectedUsers.length > 0 )
        {
            this.deselectUsers();
        }
        else
        {
            this.selectUsers();
        }
    }

    selectUsers(filterParameter?, filterValue?)
    {
        this.selectedUsers = [];

        // If there is no filter, select all todos
        if ( filterParameter === undefined || filterValue === undefined )
        {
            this.selectedUsers = [];
             this.users.map(user => {
                 this.selectedUsers.push(user.id.toString());
             });
        }
        else
        {
             //  this.selectedUsers.push(
             //     this.users.filter(user => {
             //         return todo[user.id] === filterValue;
             //     })
             // );
        }

        // Trigger the next event



        this.onSelectedUsersChanged.next(this.selectedUsers);
    }

    updateContact(contact)
    {
        return new Promise((resolve, reject) => {

            this.http.post('api/contacts-contacts/' + contact.id, {...contact})
                .subscribe(response => {
                    this.getContacts();
                    resolve(response);
                });
        });
    }


    updateUserData(userData)
    {
        return new Promise((resolve, reject) => {
            this.http.post('api/contacts-user/' + this.user.id, {...userData})
                .subscribe(response => {
                    this.getUserData();
                    this.getContacts();
                    resolve(response);
                });
        });
    }

    deselectUsers()
    {
        this.selectedUsers = [];

        // Trigger the next event
        this.onSelectedUsersChanged.next(this.selectedUsers);
    }




}
