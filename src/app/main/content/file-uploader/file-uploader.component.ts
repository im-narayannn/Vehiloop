import { HttpParams, HttpEventType } from '@angular/common/http';
import { FileUploaderService } from './file-uploader.service';
import { CommonService } from '../../../core/services/common.service';
import { Router } from '@angular/router';
import { HttpRestClientService } from '../../../core/security/http-client.service';
import { Component, Output, EventEmitter, Input, OnChanges , SimpleChanges } from '@angular/core';
import { FileUploader } from 'ng2-file-upload';
 
// const URL = '/api/';
//const URL = 'https://evening-anchorage-3159.herokuapp.com/api/';
 
@Component({
  selector     : 'xy-file-uploader',
  templateUrl  : './file-uploader.component.html',
  styleUrls    : ['./file-uploader.component.scss'],
  providers : [FileUploaderService]
})
export class XyFileUploadComponent  {
  outletUploadEndPoints = "accounts/outlet/save/csv";
  userUploadEndPoints   = "accounts/user/bulk/save";


 
  fileToUpload: File = null;
  formData: FormData = new FormData();

  screenName:string;
  downloadFileURL = "";

  outletSampleFileDownloadURL = "http://35.231.29.251:8765/api/accounts/user/downloadOutletCSVTemplateFile";
  userSampleFileDownloadURL   = "http://35.231.29.251:8765/api/accounts/user/downloadUsersCSVTemplateFile";

  OUTLETSCREEN = 'OUTLET';

  progress:number = null;

  @Input() componentName:string;
  @Output() fileOuput:EventEmitter<boolean> = new EventEmitter();
  @Output() fileUploadStatus:EventEmitter<string> = new EventEmitter();

  sampleFilePath:string;
  fileUploading:boolean= false;
  
  ngOnChanges(changes:SimpleChanges){
    for(let propName in changes){
      let change = changes[propName];
      if(propName == 'componentName'){
        if(change.currentValue == this.OUTLETSCREEN){
          this.downloadFileURL = this.outletSampleFileDownloadURL;
        }
        else{
          this.downloadFileURL = this.userSampleFileDownloadURL;
        }
        this.screenName = change.currentValue;
      }
    }
  }

  constructor(private httpRestClient:HttpRestClientService,
    private route:Router,private commonService:CommonService,
    private fileUploaderService:FileUploaderService){}

  downloadTempExcelFile(){
      this.fileUploaderService.downloadSampleFile(this.screenName);
    
  }
  handleFileInput(files: FileList) {
    this.fileToUpload = files.item(0);
  }

  uploadFileToActivity() {
    let params:HttpParams = new HttpParams();
    if(this.screenName == this.OUTLETSCREEN){
      params  = params.append("mId",this.commonService.getManagerId().toString());
    }
    
    this.formData.append('file', this.fileToUpload, "file");
    this.httpRestClient.showSpinner();
    this.fileUploadStatus.emit("STARTED");
    this.fileUploading = true;
    this.progress = 0;
    this.httpRestClient.uploadFile(this.outletUploadEndPoints,this.formData,params).subscribe(
        response=>{
            console.log(response);
            if(response.type === HttpEventType.UploadProgress){
              this.progress = Math.round((response.loaded / response.total) * 100);
              console.log(this.progress);
            }
            else if(response.type === HttpEventType.Response){
              this.fileUploadStatus.emit("UPLOADED");
              this.httpRestClient.showMessage("CSV Uploaded Successfully");
              this.httpRestClient.hideSpinner();
              this.fileOuput.emit(true);
              this.progress = null;
              this.fileUploading = false;
            }
        },
        error=>{
            this.fileUploadStatus.emit("ERROR");
            this.httpRestClient.showMessage("Something went wrong. Please try later");
            this.httpRestClient.hideSpinner();
            this.fileOuput.emit(false);
            this.progress = null;
            this.fileUploading = false;
        }
    )
  }


}