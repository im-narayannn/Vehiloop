import { AccessToken } from './../../../model';
import { Subscription } from 'rxjs/Subscription';
import { API_END_POINT } from './../../../../../../core/security/global';
import { HttpRestClientService } from './../../../../../../core/security/http-client.service';
import { Component, OnInit, Input, SimpleChange, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {Account} from '../register/register.model';
import {Router} from '@angular/router';
import {RegistrationService} from '../register/register.service';
import {FileHolder, UploadMetadata} from 'angular2-image-upload';

@Component({
    selector   : 'xy-custom-image-upload',
    templateUrl: './custom-image-upload.component.html',
    styleUrls  : ['./custom-image-upload.component.scss'],
    animations : fuseAnimations,
})
export class CustomImageUploadComponent implements OnInit
{

    imageUploadURL:string="";

    onRefreshTokenChanged:Subscription;

    @Input() imageUrlEndPoint:string;
    @Input() itemId:string;

    token:string = '';
    myHeaders: { [name: string]: any } = {
        'Authorization': this.token,
    };

    ngOnChanges(changes: SimpleChanges){
        console.log()
        for (let propName in changes) {
          let change = changes[propName];
          if(propName=='itemId'){
            this.imageUploadURL = this.imageUploadURL+this.imageUrlEndPoint;
          }
          if(propName =='imageUrlEndPoint'){
              this.imageUploadURL = this.imageUploadURL+change.currentValue;
          }
        }
      }

    constructor(
        private fuseConfig: FuseConfigService,
        private sessionHelper: SessionHelperService,
        private router:Router,
        private restClient:HttpRestClientService
    )
    {
        // this.fuseConfig.setSettings({
        //     layout: {
        //         navigation: 'none',
        //         toolbar   : 'none',
        //         footer    : 'none'
        //     }
        // });
    }

    private fileCounter = 0;

    // onBeforeUpload = (metadata: UploadMetadata) => {
    //   // if (this.fileCounter % 2 === 0) {
    //   //   metadata.abort = true;
    //   // } else {
    //   //   // mutate the file or replace it entirely - metadata.file
    //   //   // metadata.url = 'http://somewhereelse.com'
    //   //
    //   // }
    // //  metadata.formData={'file':'myFile'};
    //   metadata.file.name="img";
    //   this.fileCounter++;
    //   return metadata;
    // };

    onUploadFinished(file: FileHolder) {
      console.log(JSON.stringify(file.serverResponse));
    }

    onRemoved(file: FileHolder) {
      // do some stuff with the removed file.
    }

    onUploadStateChanged(state: boolean) {
      console.log(JSON.stringify(state));
    }
    ngOnInit()
    {
        this.restClient.getRefreshToken();
        this.onRefreshTokenChanged = this.restClient.onRefreshingToken.subscribe(
            (response:AccessToken)=>{
                if(response){
                    if(response.access_token){
                        let sessionUser:AccessToken=this.sessionHelper.get("username");
                        this.token = "Bearer "+sessionUser.access_token;
                    }
                }
            }
        );
        this.imageUploadURL = API_END_POINT;
    }
}
