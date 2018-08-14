import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { OutletList } from './../../../../main/content/side-components/outlets-new/outlet-new.model';
import { HttpParams } from '@angular/common/http';
import { CommonService } from './../../../services/common.service';
import { HttpRestClientService } from './../../../security/http-client.service';
import { Injectable } from "../../../../../../node_modules/@angular/core";

@Injectable()
export class UserTimeLineService{

    _managerApprovedOutlets         = "accounts/outlet/managerId/";

    _userOutlets                    = "accounts/outlet/outlet/"///23?status=APPROVED"
    
    onManagerOutletChanges:BehaviorSubject<any>          = new BehaviorSubject(null);

    onUserOutletChanges:BehaviorSubject<any>             = new BehaviorSubject(null);




    constructor(private httpClient:HttpRestClientService,
                private commonService:CommonService){}


    getManagerOutlets(){
        let managerId = this.commonService.getManagerId();
        let httpParams = new HttpParams().set("size","9999999").set("page","0");
        this.httpClient.search(this._managerApprovedOutlets+managerId,httpParams).subscribe(
            value=>{
                if(value){
                    this.onManagerOutletChanges.next(value);
                }
            }
        )
    }

    getUserOutlets(userId:number){
        let httpParams = new HttpParams().set("size","9999999").set("page","0").set("status","APPROVED");
        this.httpClient.search(this._userOutlets+userId,httpParams).subscribe(
            value=>{
                if(value){
                    this.onUserOutletChanges.next(value);
                }
            }
        )
    }
}