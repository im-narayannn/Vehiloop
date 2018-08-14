import { CommonService } from '../../../core/services/common.service';
import { HttpRestClientService } from '../../../core/security/http-client.service';
import { SessionHelperService } from '../../../core/security/session-helper.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpClientModule, HttpParams, HttpResponse } from '@angular/common/http';
import { BehaviorSubject } from  "rxjs/BehaviorSubject";

import { DatePipe } from '@angular/common';

@Injectable()
export class FileUploaderService
{
    
    userSampleFileEndPoints      = "accounts/user/downloadUsersCSVTemplateFile"
    outletSampleFileEndPoints    = "tasks/task/downloadCSVFile";
    //outletSampleFileEndPoints    = "accounts/user/downloadOutletCSVTemplateFile";
 
    constructor(
        private sessionHelper  : SessionHelperService,
        private httpClient : HttpRestClientService,
        private commonService : CommonService
    )
    {
    }
    downloadSampleFile(screenName:string){
        let fileUrl:string="";
        if(screenName == 'OUTLET'){
            fileUrl = this.outletSampleFileEndPoints;
        }
        else{
            fileUrl = this.userSampleFileEndPoints;
        }
        this.httpClient.getSampleFile(fileUrl).subscribe(
            response=>{
                
            }
        )
    }


}
 