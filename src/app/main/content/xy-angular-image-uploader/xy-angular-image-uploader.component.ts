import { COMMON_ERROR_MESSAGE } from '../../../core/services/common.service';
import { HttpRestClientService } from '../../../core/security/http-client.service';
import { SessionHelperService } from '../../../core/security/session-helper.service';
import { Component, OnInit, NgZone, Input, ViewEncapsulation, OnChanges, SimpleChanges, EventEmitter, Output } from '@angular/core';
import {API_END_POINT} from '../../../core/security/global';
import { HttpEventType } from '@angular/common/http';

@Component({
    selector:"xy-angular-image-upload",
    templateUrl:"./xy-angular-image-uploader.component.html",
    styleUrls:["./xy-angular-image-uploader.component.scss"],
    encapsulation:ViewEncapsulation.None
})
export class XyAngularImageUploaderComponent implements OnInit{


    selectedFile:File =  null;


    imageUploadURL:string = API_END_POINT;

    urlItemId:number;
    urlEndPoints:string;

    progress:number= null;

    @Input() imageUrlEndPoint:string;
    @Input() itemId:number;

    @Output() onFileUploaded:EventEmitter<boolean>  = new EventEmitter();



    // ngOnChanges(changes: SimpleChanges){
    //   for (let propName in changes) {
    //     let change = changes[propName];
    //     if(propName=='imageUrlEndPoint'){
    //       this.urlEndPoints = change.currentValue;    
    //     }
    //     if(propName == 'itemId'){
    //       this.urlItemId = change.currentValue;
    //     }
    //   }
    // }

    constructor(private sessionHelper:SessionHelperService,private restClient:HttpRestClientService)
    {

    }
   
    ngOnInit() {

    }

    onFileSelected(event:any){
      this.selectedFile = <File>event.target.files[0];
      console.log(event);
    }

    setURL(){
      this.imageUploadURL = this.imageUploadURL+this.imageUrlEndPoint+"/"+this.itemId;
      console.log(this.imageUploadURL);
    }

    onUpload(){
      this.setURL();
      const fd = new FormData();
      fd.append('image',this.selectedFile,this.selectedFile.name);

      let endURL = this.imageUrlEndPoint+"/"+this.itemId;
      this.progress =0;
      this.restClient.uploadFile(endURL,fd).subscribe(
        event=>{
          if(event.type === HttpEventType.UploadProgress){
            this.progress = Math.round((event.loaded / event.total) * 100);
          }
          else if(event.type === HttpEventType.Response){
             this.progress = null;
             this.restClient.showMessage(" Image Uploaded Successfully");
             this.onFileUploaded.emit(true);
          }
          console.log(event);
        },
        error=>{
          this.progress = null;
          this.restClient.showMessage(COMMON_ERROR_MESSAGE);
          this.onFileUploaded.emit(false);
        }
      )

    }

    // beforeUpload(event:any){
    //     console.log("Before upload "+event);
    // }
   
    // handleUpload(data: any): void {
    //   this.zone.run(() => {
    //     this.response = data;
    //     this.progress = Math.floor(data.progress.percent / 100);
    //   });
    // }
}