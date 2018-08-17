import { APPROVEDOUTLET } from '../../../../core/services/common.service';

import { Subscription } from 'rxjs/Subscription';
import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../core/services/common.service';
import { Injectable, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Subject } from 'rxjs/Subject';

import { FuseUtils } from '../../../../core/fuseUtils';
import {HttpRestClientService} from '../../../../core/security/http-client.service';
import { of } from 'rxjs/observable/of';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../core/security/session-helper.service';
import {User , UserBasicDetail , UserBasicDetailList,PendingUserObject, UserSearch, AccountDetails, AccountStatus,Outlet,OutletList,OutletSearch,OutletApprove, PendingOutlets, DropDown} from './outlet-new.model';
import { OutletService } from './outlet-basic-info/outlet/outlet.service';

export const PENDING:string = "PENDING";
export const APPROVED:string = "APPROVED";
export const UNASSIGNED:string = "UNASSIGNED";


@Injectable()
export class OutletNewService implements Resolve<any>,OnInit,OnDestroy
{


    //previos    _userEndPoints                  = "accounts/user/find/user";//99/manager";
    _outletApproveOrRejectEndPoints = "accounts/outlet/approve";
    _managerDataEndPoints           = "accounts/user/find/userId";
    _outletListEndPoints            = "accounts/outlet/outlet"//99?status=PENDING"
    _outletByIdEndPoints            = "accounts/outlet/find"//28/id";
    _managerPendingOutlets          = "accounts/outlet"//99/pending/";
    _managerApprovedOutlets         = "accounts/outlet/managerId";
    _managersUserList               = "accounts/user/child";
   // _outletUserMapping              = "accounts/outlet/map";//23/users"
     _outletUserMapping             = "accounts/outlet/map/users"//?mId=3453&oId=45
    _getOutletUsersEndPoints        = "accounts/outlet/users";//outletId=190&managerId=99
    _getCompanyIdEndPoints          = "accounts/companyAddress"//?uId=210"
    _getUnassignedOutlets           = "accounts/outlet/abandoned"//?cId=23"
    _deleteOutlets                  = "accounts/outlet/removeOutletList"//?outletIdList=34";

    _getAllCustomers                = "http://192.168.1.13:8765/api/vehiloop-accounts/controller/customer/manager/getAllCustomers";
    
     outlets:OutletSearch[]=new Array<OutletSearch>();

    onOutletChanged           :  BehaviorSubject<any> = new BehaviorSubject([]);

    onOutletListChanged       : BehaviorSubject<any> = new BehaviorSubject([]);
    onOutletsChanged          : BehaviorSubject<any> = new BehaviorSubject(null);

    onCustomerListChanged       : BehaviorSubject<any> = new BehaviorSubject([]);
    onCustomersChanged          : BehaviorSubject<any> = new BehaviorSubject(null);
    
    onSelectedOutletsChanged  : BehaviorSubject<any> = new BehaviorSubject([]);
    onSearchTextChanged       : Subject<any> = new Subject();
    onFilterChanged           : Subject<any> = new Subject();
    onManagerDataChanged      : BehaviorSubject<any> = new BehaviorSubject([]);

    onUserListChanged         : BehaviorSubject<any> = new BehaviorSubject([]);

    afterOutletUserMapping    : BehaviorSubject<any> = new BehaviorSubject([]);

    outletUserListChanged    : BehaviorSubject<any> = new BehaviorSubject([]);
    onUploadCSVChanged       : BehaviorSubject<any> = new BehaviorSubject([]);

    onOutletCSVSaved       : BehaviorSubject<any> = new BehaviorSubject([]);
    onMovetoFirstPage       : BehaviorSubject<boolean> = new BehaviorSubject(false);

    filterByChanged  : BehaviorSubject<boolean> = new BehaviorSubject(null);

    onSavedOutletChanged:Subscription;
    onFilterChangedSubscription:Subscription;

    //contacts: Contact[];
    users:User[]=new Array<User>();
    user: any;
    selectedOutlets: string[] = [];
    searchText: string;
    filterBy: string;
    usersDropdown:DropDown[] = new Array<DropDown>();
    mappedOutletId:number;

    outletUserIds:number[]=[];

    companyId:number;


    constructor(private http: HttpClient,
                private sessionHelper:SessionHelperService,
                private httpClientService:HttpRestClientService,
                private innerOutletService:OutletService,
                private commonService:CommonService)
    {
    }

    /**
     * The Contacts App Main Resolver
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, 
            state: RouterStateSnapshot
            ): Observable<any> | Promise<any> | any
    {

        // this.getUsers(null,null,"");
        this.getManager();
        //this.getOutlets(null,null);
        this.getCustomers();
        this.onUploadCSVChanged.next(false);
        this.getCompanyId();
    }

    ngOnInit(){
      this.filterBy = APPROVED;
      this.onSavedOutletChanged = this.innerOutletService.savedOutletIdChanged.subscribe(
        value=>{
          if(value){
            this.mappedOutletId = value.id;
          }
          else{
            this.mappedOutletId = null;
          }
        }
      );

      this.onFilterChangedSubscription = this.onFilterChanged.subscribe(
        value=>{
          if(value){
            this.filterBy = value;
          }
        }
      )

    }

    getCustomers(){
      this.http.get(this._getAllCustomers).subscribe(
        (httpResponse:any)=>{
          if(httpResponse.content){
            this.outlets = httpResponse.content;
            this.onCustomerListChanged.next(httpResponse);
            this.onCustomersChanged.next(httpResponse.content);
            // if(outletType == undefined || outletType == APPROVED){
            //   this.filterBy = APPROVED;
            //   this.onFilterChanged.next(APPROVED);
            // }
            // else{
            //   this.filterBy = outletType;
            //   this.onFilterChanged.next(outletType);
            // }
          }
        }
      );
    }

    getCompanyId(){
      let managerId = this.commonService.getManagerId().toString();
      let params = new HttpParams().set("uId",managerId);
      this.httpClientService.search(this._getCompanyIdEndPoints,params).subscribe(
        (response:number)=>{
          if(response){
            this.companyId = response;
          }
        }
      );
    }

    getUsersList(){
      let managerId = this.commonService.getManagerId();
      if(managerId){
        this.httpClientService.getData(this._managersUserList+"/"+managerId).subscribe(
          (httpResponse:UserBasicDetailList)=>{
            if(httpResponse.content){
              this.parseUserForDropdown(httpResponse);
              //this.onUserListChanged.next(httpResponse.content);;  
            }
          }
        )
      }
    }

    getOutletImage(){
      return "assets/images/logos/outletheader.png";
    }

    parseUserForDropdown(userList:UserBasicDetailList){
      let userDropdown:DropDown[] = new Array<DropDown>();
      userList.content.forEach(value=>{
        let user = new DropDown();
        user.id = value.id.toString();
        user.itemName = value.firstName+" "+value.lastName;
        userDropdown.push(user);
      });
      this.usersDropdown = userDropdown;
      if(this.outletUserIds.length>0){
        this.parseOutletUsers(this.outletUserIds);
      }
      this.onUserListChanged.next(userDropdown);
    }

    getOutletData(outletId:number){
      this.mappedOutletId = outletId;
      this.getOutletById(outletId);
      this.getOutletUsers(outletId);
    }

    getOutletUsers(outletId:number){
      if(outletId != null && outletId != undefined){
        let managerId = this.commonService.getManagerId();
        let params = new HttpParams().set('outletId',outletId.toString()).set('managerId',managerId.toString());
        this.httpClientService.search(this._getOutletUsersEndPoints,params).subscribe(
          (httpReponse:number[])=>{
            if(httpReponse){
              this.outletUserIds = httpReponse;
              this.parseOutletUsers(httpReponse);
            }
          }
        )
      }
    }

    parseOutletUsers(users:number[]){
      let selectedUserDropdown:DropDown[] =[];
      users.forEach(selected=>{
        this.usersDropdown.forEach(all=>{
          let userId:number = +all.id;
          if(selected == userId){
            selectedUserDropdown.push(all);
          }
        });
      });
      this.outletUserListChanged.next(selectedUserDropdown);
    }


    getOutletById(outletId:number){
      if(outletId!=null &&outletId != undefined){
        this.httpClientService.getData(this._outletByIdEndPoints+"/"+outletId+"/id").subscribe(
          (httpResponse:OutletSearch)=>{
            if(httpResponse.id){
              this.onOutletChanged.next(httpResponse);
            }
          }
        )
      }
    }


    outletUserMapping(selectedusers:DropDown[]){
      let selectedUsersIds : number[]=[];
      let outletId:number;
      if(selectedusers.length>0){
        selectedusers.forEach(value=>{
          let userId:number = +value.id;
          selectedUsersIds.push(userId);
        });
      }
      outletId = this.mappedOutletId;
      let savedSessionId =  <any> this.sessionHelper.get("outletId");
      if(savedSessionId){
        outletId = savedSessionId;
        this.sessionHelper.removeBykey("outletId");
      }
      if(outletId != null && outletId != undefined){
        let params = new HttpParams().set("mId",""+this.commonService.getManagerId()).set("oId",""+outletId);
        this.httpClientService.postData(this._outletUserMapping,selectedUsersIds,params).subscribe(
          httpResponse=>{
            this.httpClientService.showMessage("Outlet saved Successfully");

            this.mappedOutletId = null;
            this.getOutlets(null,null,null,this.filterBy);
            this.afterOutletUserMapping.next(true);
          }
        )
      }
      else{
        this.httpClientService.showMessage("Something went wrong ");
      }
    }

    getOutlets(currentPage?:number,pageSize?:number,searchParams?:string,outletType?:string,moveToFirstPage?:boolean){
      this.deselectOutlets();
        let managerId = this.commonService.getManagerId();
        currentPage = this.commonService.getCurrentPage(currentPage);
        pageSize    = this.commonService.getPageSize(pageSize);
        if(managerId){
          let httpParams:HttpParams;
          httpParams = new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
          if(searchParams != undefined && searchParams != null){
            httpParams = httpParams.append('searchParameter',searchParams);
          }
          if(outletType == undefined || outletType == APPROVED){
            httpParams = httpParams.append("status",APPROVED);
          }
          else{
              httpParams = httpParams.append("status",outletType);
          }
          this.httpClientService.search(this._managerApprovedOutlets+"/"+managerId,httpParams).subscribe(
            (httpResponse:OutletList)=>{
              if(httpResponse.content){
                this.outlets = httpResponse.content;
                this.onOutletListChanged.next(httpResponse);
                this.onOutletsChanged.next(httpResponse.content);
                if(outletType == undefined || outletType == APPROVED){
                  this.filterBy = APPROVED;
                  this.onFilterChanged.next(APPROVED);
                }
                else{
                  this.filterBy = outletType;
                  this.onFilterChanged.next(outletType);
                }
              }
            }
          );
        }
    }

    getPendingOutlets(currentPage?:number,pageSize?:number){
      this.deselectOutlets();
      let managerId = this.commonService.getManagerId();
      currentPage = this.commonService.getCurrentPage(currentPage);
      pageSize    = this.commonService.getPageSize(pageSize);
      if(managerId){
       let httpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
        this.httpClientService.search(this._managerPendingOutlets+"/"+managerId+"/pending/",httpParams).subscribe(
          (httpResponse:PendingOutlets)=>{
            if(httpResponse.content){
              this.parsePendingOutlets(httpResponse);
            }
          }
        );
      }
    }

    // getUnassignedOutlets(currentPage?:number,pageSize?:number){
    //   currentPage = this.commonService.getCurrentPage(currentPage);
    //   pageSize    = this.commonService.getPageSize(pageSize);
      
    //   if(this.companyId){
    //     let httpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
    //     this.httpClientService.search(this._getUnassignedOutlets,httpParams).subscribe(
    //       response=>{
            
    //       }
    //     )
    //   }
    // }

    parsePendingOutlets(outlets :PendingOutlets){
      let pendingOutletsList = new OutletList();
      let pendingOutlets:OutletSearch[] = new Array<OutletSearch>();
      outlets.content.forEach(
        value=>{
          let pendingOutlet:OutletSearch= new OutletSearch();
          pendingOutlet.id=value.outletId;
          pendingOutlet.name=value.outletName;
          pendingOutlet.status = value.status;
          pendingOutlet.cityName= value.cityName;
          pendingOutlet.region = value.region;
          pendingOutlets.push(pendingOutlet);
        }
      );
      pendingOutletsList.content = pendingOutlets;
      pendingOutletsList.totalElements = outlets.totalElements
      pendingOutletsList.size = outlets.size;
      this.outlets = pendingOutletsList.content;
      this.onOutletsChanged.next(pendingOutletsList.content);
      this.onOutletListChanged.next(pendingOutletsList);
      this.filterBy = PENDING;
      this.onFilterChanged.next(PENDING);

    }


    getManager(){
      let managerId:number;
      let currentUser=<any>this.sessionHelper.get('username');
      if(currentUser!=null && currentUser !=undefined){
        managerId=currentUser.userId;
        this.httpClientService.getData(this._managerDataEndPoints+"/"+managerId).subscribe(
          httpResponse=>{
              this.onManagerDataChanged.next(httpResponse);

          }
        );
      }
    }

    //
    // getPendingUsers(currentPage:number,pageSize:number){
    //   let managerId :number;
    //   let currentUser=<any>this.sessionHelper.get('username');
    //   currentPage=  this.getCurrentPage(currentPage);
    //   pageSize   =  this.getPageSize(pageSize);
    //  if(currentUser){
    //     managerId = this.getManagerId();
    //     let httpParams:HttpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
    //     this.httpClientService.search(this._pendingUsersEndPoints+"/"+managerId,httpParams).subscribe(
    //       (httpResponse:PendingUserObject)=>{
    //         if(httpResponse){
    //           this.filterBy= "APPROVED";
    //           this.onFilterChanged.next('PENDING');
    //           // parsePendingUsers();
    //         }
    //         //this.onManagerDataChanged.next(httpResponse);
    //       }
    //     );
    //   }
    //
    // }

    // parsePendingUsers(pendingUser:PendingUserObject){
    //   let users:User[]=new Array<User>();
    //   let userSearch:UserSearch= new UserSearch();
    //   pendingUser.content.forEach(value=>{
    //     let user = new User();
    //     user.id = value.accountId;
    //     user.emailId= value.emailId;
    //     user.phoneNo= value.phoneNo;
    //     user.accountDetail = new AccountDetails();
    //     user.accountDetail.firstName = value.firstName;
    //     user.accountDetail.middleName = "";
    //     user.accountDetail.lastName = value.lastName;
    //     user.accountStatus = new AccountStatus();
    //     user.accountStatus.status = value.status;
    //     users.push(user);
    //   });
    //   userSearch.content       = users;
    //   userSearch.totalElements = pendingUser.totalElements;
    //   userSearch.number        = pendingUser.number;
    //   userSearch.size          = pendingUser.size;
    //   this.users = users;
    //   this.onUsersChanged.next(users);
    //   this.onUserSearchChanged.next(userSearch);
    // }


    // approveAndRejectUsers(type:string,pendingUsers:PendingUser[]){
    //   let managerId=null;
    //   let currentUser=<any>this.sessionHelper.get('username');
    //   managerId=currentUser.userId;
    //   this.httpClientService.postData(this._approveUserEndPoints+"/"+managerId,pendingUsers).subscribe(
    //     (httpResponse)=>{
    //       if(type=='APPROVED'){
    //           this.httpClientService.showMessage(" Users added Succsufully.");
    //       }
    //       else{
    //           this.httpClientService.showMessage(" Users Removed Succsufully.");
    //       }
    //       this.getPendingUsers(null,null);
    //     },
    //     error=>{
    //       this.httpClientService.showMessage(" Something went wrong. Please try later");
    //     }
    //   );
    //


  //  }

    approveOrRejectSelectedContacts(type:string){
      let outlets:OutletApprove[]=this.parseSelectedOutletsToJSONObject(type);
      this.approveAndRejectOutlets(outlets,type);

    }

    approveAndRejectOutlets(approvingOutlets:OutletApprove[],type){
      let managerId = this.commonService.getManagerId();
      let httpParams:HttpParams=new HttpParams().set("managerId",managerId.toString());
      this.httpClientService.postData(this._outletApproveOrRejectEndPoints,approvingOutlets,httpParams).subscribe(
          httpResponse=>{
            this.httpClientService.showMessage(approvingOutlets[0].status+"  Successfully");
            this.getOutlets(null,null,null,PENDING);
            this.deselectOutlets();
          },
          error=>{
            this.httpClientService.showMessage("Something went wrong. Please try later.");
          }
        );
    }

    parseSelectedOutletsToJSONObject(type:string):OutletApprove[]{
      let approveingOutlets:OutletApprove[]=new Array<OutletApprove>();
      this.selectedOutlets.forEach(value=>{
        for(let i=0;i<this.outlets.length;i++){
          let selectedOutletValue:number = +value;
          let outlet = this.outlets[i];
          if(selectedOutletValue === outlet.id){
            let approveOutlet = new OutletApprove();
            approveOutlet.outletId    = outlet.id;
            approveOutlet.outletName  = outlet.name;
            approveOutlet.status      = type;
            approveingOutlets.push(approveOutlet);
          }
        }
      })
      return approveingOutlets;
    }

    deleteOutlet(ids:number[])
    {
        let httpParams:HttpParams=new HttpParams().set("outletIdList",ids.toString());
        this.httpClientService.deleteData(this._deleteOutlets,httpParams).subscribe(
            response=>{
                this.httpClientService.showMessage("Outlet Deleted Successfully.");
                this.getOutlets();
            },
            error=>{
                this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    deleteSelectedOutlets()
    {
        console.log(this.selectedOutlets);
        let outletArray:number[] = new Array();
        this.selectedOutlets.forEach(value=>{
            let outletId:number = +value;
           outletArray.push(outletId);
        });
        this.deleteOutlet(outletArray);
        console.log(" after conversion "+outletArray);
    }

    ngOnDestroy(){
      if(this.onSavedOutletChanged){
        this.onSavedOutletChanged.unsubscribe();
      }
      if(this.onFilterChangedSubscription){
        this.onFilterChangedSubscription.unsubscribe();
      }
    }


    //
    // parseUserToPendingObject(status:string):PendingUser[]{
    //   let pendingUsersList:PendingUser[]= new Array<PendingUser>();
    //   this.selectedUsers.forEach(value=>{
    //     for(let i=0;i<this.users.length;i++){
    //       let user= this.users[i];
    //       if(user.id.toString()==value){
    //         let pendingUser= new PendingUser();
    //         pendingUser.accountId = user.id;
    //         pendingUser.emailId   = user.emailId;
    //         pendingUser.firstName = user.accountDetail.firstName;
    //         pendingUser.lastName  = user.accountDetail.lastName;
    //         pendingUser.phoneNo   = user.phoneNo;
    //         pendingUser.status    = status;
    //         pendingUsersList.push(pendingUser);
    //       }
    //     }
    //   });
    //   return pendingUsersList;
    // }

    getUsersByFilter(filter:string){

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

    // getContacts(): Promise<any>
    // {
    //     return new Promise((resolve, reject) => {
    //             this.http.get('api/contacts-contacts')
    //                 .subscribe((response: any) => {
    //
    //                     this.contacts = response;
    //
    //                     if ( this.filterBy === 'starred' )
    //                     {
    //                         this.contacts = this.contacts.filter(_contact => {
    //                             return this.user.starred.includes(_contact.id);
    //                         });
    //                     }
    //
    //                     if ( this.filterBy === 'frequent' )
    //                     {
    //                         this.contacts = this.contacts.filter(_contact => {
    //                             return this.user.frequentContacts.includes(_contact.id);
    //                         });
    //                     }
    //
    //                     if ( this.searchText && this.searchText !== '' )
    //                     {
    //                         this.contacts = FuseUtils.filterArrayByString(this.contacts, this.searchText);
    //                     }
    //
    //                     this.contacts = this.contacts.map(contact => {
    //                         return new Contact(contact);
    //                     });
    //
    //                     this.onUsersChanged.next(this.contacts);
    //                     resolve(this.contacts);
    //                 }, reject);
    //         }
    //     );
    // }

    // getUserData(): Promise<any>
    // {
    //     return new Promise((resolve, reject) => {
    //             this.http.get('api/contacts-user/5725a6802d10e277a0f35724')
    //                 .subscribe((response: any) => {
    //                     this.user = response;
    //                     this.onUserDataChanged.next(this.user);
    //                     resolve(this.user);
    //                 }, reject);
    //         }
    //     );
    // }

    /**
     * Toggle selected contact by id
     * @param id
     */
    toggleSelectedOutlet(outlet,outletType?:string)
    {
        // First, check if we already have that todo as selected...
        if ( this.selectedOutlets.length > 0 )
        {
            const index = this.selectedOutlets.indexOf(outlet.toString());

            if ( index !== -1 )
            {
                this.selectedOutlets.splice(index, 1);

                // Trigger the next event
                this.onSelectedOutletsChanged.next(this.selectedOutlets);

                // Return
                return;
            }
        }

        // If we don't have it, push as selected
        if(outletType){
          this.filterBy   =outletType;
          this.onFilterChanged.next(outletType);
        }

        this.selectedOutlets.push(outlet.toString());

        // Trigger the next event
        this.onSelectedOutletsChanged.next(this.selectedOutlets);
    }

    /**
     * Toggle select all
     */
    toggleSelectAll()
    {
        if ( this.selectedOutlets.length > 0 )
        {
            this.deselectOutlets();
        }
        else
        {
            this.selectOutlets();
        }
    }

    selectOutlets(filterParameter?, filterValue?)
    {
        this.selectedOutlets = [];

        // If there is no filter, select all todos
        if ( filterParameter === undefined || filterValue === undefined )
        {
            this.selectedOutlets = [];
             this.outlets.map(user => {
                 this.selectedOutlets.push(user.id.toString());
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



        this.onSelectedOutletsChanged.next(this.selectedOutlets);
    }

    // updateContact(contact)
    // {
    //     return new Promise((resolve, reject) => {
    //
    //         this.http.post('api/contacts-contacts/' + contact.id, {...contact})
    //             .subscribe(response => {
    //                 this.getContacts();
    //                 resolve(response);
    //             });
    //     });
    // }


    updateUserData(userData)
    {
        // return new Promise((resolve, reject) => {
        //     this.http.post('api/contacts-user/' + this.user.id, {...userData})
        //         .subscribe(response => {
        //             this.getUserData();
        //             this.getContacts();
        //             resolve(response);
        //         });
        // });
    }

    deselectOutlets()
    {
        this.selectedOutlets = [];

        // Trigger the next event
        this.onSelectedOutletsChanged.next(this.selectedOutlets);
    }

    deleteContact(contact)
    {
        // const contactIndex = this.contacts.indexOf(contact);
        // this.contacts.splice(contactIndex, 1);
        // this.onUsersChanged.next(this.contacts);
    }

    deleteSelectedContacts()
    {
        // for ( const selectedUser of this.selectedUsers )
        // {
        //     const _user = this.users.find(user => {
        //         return user === selectedUser;
        //     });
        //    const userIndex = this.users.indexOf(_user);
        //    this.users.splice(userIndex, 1);
        // }
        // this.onUsersChanged.next(this.contacts);
        // this.deselectContacts();
    }

}
