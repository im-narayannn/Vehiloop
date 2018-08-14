import { SessionHelperService } from '../../../core/security/session-helper.service';
import { Component, OnInit, NgZone, Input, ViewEncapsulation  } from '@angular/core';
import {API_END_POINT} from '../../../core/security/global';

@Component({
    selector:"xy-image-upload",
    templateUrl:"./image-uploader.component.html",
    styleUrls:["./image-uploader.component.scss"],
    encapsulation:ViewEncapsulation.None
})
export class ImageUploaderComponent implements OnInit{
    private zone: NgZone;
    private options: Object;
    private progress: number = 0;
    private response: any = {};

    @Input() pathEndPoints:string;
    @Input() itemId:string;

    constructor(private sessionHelper:SessionHelperService)
    {}
   
    ngOnInit() {
      this.zone = new NgZone({ enableLongStackTrace: false });
      this.options = {
        url: API_END_POINT+"/"+this.itemId,
        filterExtensions: true,
        allowedExtensions: ['image/png', 'image/jpg'],
        calculateSpeed: true,
        data: {
            image: true
        },
        customHeaders: {
          'custom-header': 'value'
        },
        authToken: 'asd123b123zxc08234cxcv',
        authTokenPrefix: 'Bearer'
      };
    }

    beforeUpload(event:any){
        console.log("Before upload "+event);
    }
   
    handleUpload(data: any): void {
      this.zone.run(() => {
        this.response = data;
        this.progress = Math.floor(data.progress.percent / 100);
      });
    }
}