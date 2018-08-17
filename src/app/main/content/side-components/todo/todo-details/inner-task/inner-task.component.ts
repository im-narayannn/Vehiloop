import { OutletFormDialogComponent } from './../../../outlets-new/outlet-form/outlet-form.component';
import { MatDialog } from '@angular/material/dialog';
import { User } from './../../../users-new/users.model';
import { Booking, PickAndDropAddress, taskCompleteOptions, } from './../../todo.model';
import { OutletSearch } from './../../../outlets-new/outlet-new.model';
import { Observable } from 'rxjs/Observable';
import { CommonService } from '../../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation, ViewChild, AfterViewInit, Input, SimpleChanges, OnChanges, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { fuseAnimations } from '../../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material';
import {Task,PRIORITY,STATUSES,TASK_TYPE,Module,Day,DAYS, TaskSchedule,FREQUENCY_TYPE,Outlet, TaskType} from '../../todo.model';

import {DatePickerComponent } from 'ng2-date-picker';
import {InnerTaskService} from './inner-task.service';
import * as moment from 'moment';
import { TodoService } from '../../todo.service';

@Component({
    selector     : 'task-new-create-edit',
    templateUrl  : './inner-task.component.html',
    styleUrls    : ['./inner-task.component.scss'],
    // encapsulation: ViewEncapsulation.Native,
    animations   : fuseAnimations

})
export class InnerTaskComponent implements OnInit, OnDestroy, OnChanges,AfterViewInit,AfterViewChecked
{
    @Input() task:Task;
    @Input() booking:Booking;

    onTaskChanged           :Subscription;
    onOutletListChanged     :Subscription;
    onUserListChanged       :Subscription;
    onTaskTypeChanged       :Subscription;

    onSelectedOutletChanged :Subscription;
    onSelectedUserChanged   :Subscription;
    onSelectedCustomerChanged :Subscription;

    onBookingChanged        :Subscription;

    dialogRef:any;

    selectedOutlet:OutletSearch;
    selectedUser: any;

    pageType: string;
    taskForm: FormGroup;
    bookingForm:FormGroup;

    filteredOutlets : Observable<OutletSearch[]>;
    filteredUsers   : Observable<User[]>
    
    PRIORITY=PRIORITY;
    STATUSES=STATUSES;
    TASKTYPE=TASK_TYPE;
    FREQUENCY=FREQUENCY_TYPE;

    allTaskTypes: TaskType[] = [];
    
    moduleList:Module[];
    shedularRepetition :string[]=["One Time","Repetitive"];
    bookingStatus:string[] = ['SCHEDULED','ONTHEWAY','INPROGRESS','COMPLETED'];

    

    

    taskFrequency:any[]=["DAY","DATE","ALL"];
    shedular:string;
    taskList:Task[];

    
    outlets:Outlet[];



    users:User[];
    multiSeletedDates:moment.Moment[];

    childInitialized:boolean=false;

    minDueDate:Date;

    fromToDate:Date[];
    firstTimeEntry=true;
    
    @ViewChild('dayPicker') datePicker: DatePickerComponent;


    repetitionType=[{id:'DAY'},{id:'DATE'},{id:"ALL"}];
    days:Day[]=DAYS;
    selectedDays:Day[]=[];
    shedularType:string;
    currentDate=new Date();

    settings = {
      bigBanner: true,
      timePicker: true,
      format: 'dd-MM-yyyy hh:mm a',
      defaultOpen: false
    }

    ngOnChanges(changes: SimpleChanges) {
      for (let propName in changes) {  
        if(propName=="booking"){
          this.booking = changes[propName].currentValue;
          if(this.booking != undefined){
            this.booking.pickUpDate = new Date(this.booking.pickUpDate);
          }
          this.selectedUser = null;
        }
      }
   }

    constructor(
        private innerTaskService: InnerTaskService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        private commonService:CommonService,
        private changeDetection:ChangeDetectorRef,
        private todoService: TodoService,
        private dialog:MatDialog
    )
    {
    }

    ngAfterViewInit(){
      this.childInitialized=true;
    }
    ngAfterViewChecked(){
      // if(this.task.taskSchedule){
      //   if(this.task.taskSchedule.id != undefined || this.task.taskSchedule.id !=null){
      //     let frequencyType = this.task.taskSchedule.frequencyType;
      //     if(frequencyType == "DAY"){
      //       this.task.taskSchedule.frequencyType = this.taskFrequency[0];
      //     }
      //     else if(frequencyType == "DATE"){
      //       this.task.taskSchedule.frequencyType = this.taskFrequency[1];
      //     }
      //     else{
      //       this.task.taskSchedule.frequencyType = this.taskFrequency[2];
      //     }
      //     this.changeDetection.detectChanges();
      //   }
          
      // }
    }

    // searchOutlets(event:any){
    //   this.innerTaskService.getAllOutlets(event.query);
    // }


    ngOnInit()
    {
      this.initBasicFunctions();
        this.onUserListChanged=this.innerTaskService.onUsersListChanged.subscribe(
          (response:any)=>{
            if(response){
              if(response.length!=undefined){
                this.users=<any>response;
              }
            }
            
          }
        );
        this.onTaskTypeChanged = this.todoService.onTaskTypeChanged.subscribe(
          value=>{
            if(value){

            }
          }
        );

        this.onSelectedCustomerChanged = this.innerTaskService.onSelectedCustomerChanged.subscribe(
          (response)=>{
            if(response){
              this.selectedUser = response;
            }
          }
        )
        

        this.filteredUsers   = this.innerTaskService.getUserObservable("");

        this.onOutletListChanged=this.innerTaskService.onOutletListChanged.subscribe(
          (response:any)=>{
            if(response){
              if(response.length!=undefined){
                this.outlets = <any>response;
              }
            }
            
          }
        );


        // this.taskForm.get("outletId").valueChanges.subscribe(
        //     (value:any)=>{
        //       if(typeof value == 'string'){  
        //         if(value){
        //           this.filteredOutlets = this.innerTaskService.getOutletsObservable(value);
        //         }
        //       }
        //     }
        // );

        this.bookingForm.get("customerId").valueChanges.subscribe(
          (value:any)=>{
            if(typeof value === 'string'){  
              if(value){
                this.filteredUsers = this.innerTaskService.getUserObservable(value);
              }
            }
          }
      );

        this.onSelectedCustomerChanged = this.innerTaskService.onSelectedCustomerChanged.subscribe(
          value=>{
            if(value){
              this.selectedUser = value;
              Observable.merge(this.filteredUsers,Observable.of(this.selectedUser)).subscribe(
                value=>{
                  console.log(value);
                }
              )
            }
          }
        )


                this.onBookingChanged =
                this.innerTaskService.onBookingChanged
                    .subscribe(booking => {
    
                        if ( booking )
                        {
                            this.booking = booking;
                            this.pageType = 'edit';
                            this.booking.uploadImage = this.booking.uploadImage == null || this.booking.uploadImage == false? taskCompleteOptions[0].key :taskCompleteOptions[1].key;
                            this.booking.uploadSignature = this.booking.uploadImage == null || this.booking.uploadImage == false? taskCompleteOptions[0].key :taskCompleteOptions[1].key;
                        }
                        else
                        {
                            this.pageType = 'new';
                            this.booking = new Booking();
                        }                    
                    });      


        }



    createTaskForm(){
      return this.formBuilder.group({
        name          : [this.task.name],
        description   : [this.task.description],
        priority      : [this.task.priority],
        status        : [this.task.status],
        assineeId     : [this.task.currentAssignee],
        taskType      : [this.task.taskType],
        outletId      : [this.task.outletId],
        schedularType : [this.task.schedularType]
      });
    }
    createBookingForm(){
      return this.formBuilder.group({
        description   : [this.booking.description],
        priority      : [this.booking.priority],
        status        : [this.bookingStatus[0]],
        assineeId     : [this.booking.currentAssignee],
        taskType      : [this.booking.taskType],
        customerId    : [this.booking.customerId],
      });
    }

    initBasicFunctions(){
      //this.taskForm = this.createTaskForm();
      this.bookingForm = this.createBookingForm();
      this.innerTaskService.getUsers();
      this.innerTaskService.getAllOutlets();
      this.minDueDate = new Date();      
      this.initAllTaskTypes();
    }

    initAllTaskTypes(){
      this.allTaskTypes = [];
      for(let i=0;i<this.TASKTYPE.values.length;i++){

      }
    }

    setDueDate(){
      console.log(this.task.dueDate);
    }
    setDate(){
      this.task.taskSchedule.startDate = new Date(this.fromToDate[0]);
      this.task.taskSchedule.endDate   = new Date(this.fromToDate[1]);
      
      console.log(this.fromToDate);
    }



    displayFn(outlet?: OutletSearch): string {
      if(this.task){
        console.log(this.task.outletId);
      }
      return outlet?outlet.name:undefined;
    }

    // displayFn(user?)

    checkValue(value:any){
      console.log(value);

    }

    initRepetetiveValues(){
        this.selectedDays = [];
        this.fromToDate = [];
        this.multiSeletedDates=[];
        this.task.dueDate = null;
        if(this.task){
          this.task.taskSchedule.frequency = null;
        }
        if(this.task.taskSchedule){
          this.task.taskSchedule.startDate = null;
          this.task.taskSchedule.endDate   = null;
        }
        this.days.forEach(value=>{
          value.selected  =false;
        })
      
    }

    onAddNewCustomer(){
          this.dialogRef = this.dialog.open(OutletFormDialogComponent, {
              panelClass: 'contact-form-dialog',
              data      : {
                  action: 'new'
              }
          });
  
          // this.dialogRef.afterClosed()
          //     .subscribe((response: FormGroup) => {
          //         if ( !response )
          //         {
          //             return;
          //         }
          // });
    }
    newOutlet()
    {
        this.dialogRef = this.dialog.open(OutletFormDialogComponent, {
            panelClass: 'contact-form-dialog',
            data      : {
                action: 'new'
            }
        });

        // this.dialogRef.afterClosed()
        //     .subscribe((response: FormGroup) => {
        //         if ( !response )
        //         {
        //             return;
        //         }
        // });
    }

    openCalender(event){
      event.stopPropagation();
      if(this.childInitialized){
        this.datePicker.api.open();
      }
     
    }
    onDaySelection(day:Day){
      day.selected=!day.selected;
      if(day.selected){
        this.selectedDays.push(day);
      }
      else{
        const index: number = this.selectedDays.indexOf(day);
        if (index !== -1) {
            this.selectedDays.splice(index, 1);
        }
      }
    }

    updateTask(){
      this.task.updatedOn="2018-03-07T13:28:05.258Z";
      this.innerTaskService.updateTask(this.task);
    }

    onSchedularChange(){
      console.log("Enter in onSchedularChange()");
      if(this.task.schedularType=='One Time'){
        this.task.taskSchedule = null;
        this.changeDetection.detectChanges();
      }
      else{
        if(!this.task.taskSchedule){
          // if(this.task.taskSchedule.id == null && this.task.taskSchedule.id == undefined){
          //   this.task.taskSchedule = new TaskSchedule();
          // }
          this.task.taskSchedule = new TaskSchedule();
        }
        this.changeDetection.detectChanges();
      }
    }
    

    setOutlet(task: Booking){
      if(this.selectedUser){
        this.task.outletId = this.selectedUser.id;
      }
      else{
        this.task.outletId = null;
      }

    }

    addOrUpdateTask()
    {
        if(this.multiSeletedDates.length>0){
          this.task.taskSchedule.frequency = "";
          this.task.taskSchedule.frequency = <any>this.multiSeletedDates;
        }
        this.setOutlet(this.booking);
        
        this.innerTaskService.processTaskInService(this.booking,this.selectedDays);
    }
    parseTask(task:Task){
      this.parseDueDate(task.dueDate);
      if(task.taskSchedule != null && task.taskSchedule != undefined){
        if(task.taskSchedule.id != null && task.taskSchedule.id != undefined){
          this.task.schedularType = this.shedularRepetition[1];
          let frequencyType = this.task.taskSchedule.frequencyType;
          if(frequencyType == "DAY"){
            this.task.taskSchedule.frequencyType = this.taskFrequency[0];
            this.parseForDays(task.taskSchedule.frequency);
            this.parseAllDates(this.task);
          }
          else if(frequencyType == "DATE"){
            this.task.taskSchedule.frequencyType = this.taskFrequency[1];
            this.parseForDates(this.task);
          }
          else{
            this.parseAllDates(this.task);
            this.task.taskSchedule.frequencyType = this.taskFrequency[2];
          }
          this.changeDetection.detectChanges();
        }
      }
      else{
        this.task.schedularType = this.shedularRepetition[0];
      }
    }

    parseForDates(task:Task){

      let dates = task.taskSchedule.frequency.split(",");
      this.multiSeletedDates =[];
      for(let i=0;i<dates.length;i++){
        let date = this.commonService.convertGMTtoLocal(new Date(dates[i]));
        let myMoment: moment.Moment = moment(date); 
        //this.task.taskSchedule.frequency =  myMoment;
        this.multiSeletedDates.push(myMoment);
      }
    }

    parseAllDates(task:Task){
      this.fromToDate = [];
      task.taskSchedule.startDate = this.commonService.convertGMTtoLocal(new Date(task.taskSchedule.startDate));
      task.taskSchedule.endDate   = this.commonService.convertGMTtoLocal(new Date(task.taskSchedule.endDate));
      this.fromToDate.push(task.taskSchedule.startDate);
      this.fromToDate.push(task.taskSchedule.endDate)
    }  
    parseDueDate(date:Date){
      
      this.task.dueDate = this.commonService.convertGMTtoLocal(new Date(date));
    } 
    parseForDays(selectedDays:string){
      let storedDays:string[] = selectedDays.split(",");
      this.selectedDays=[];
      storedDays.forEach(value=>{
        for(let i=0;i<this.days.length;i++){
          let day= this.days[i].name;
          if(day==value){
            let selectedDay:Day = this.days[i];
            selectedDay.selected=true;
            this.selectedDays.push(selectedDay);
          }
        }
      });
    }

    ngOnDestroy()
    {
      if(this.onBookingChanged != undefined){
        this.onBookingChanged.unsubscribe();
      }
        this.onSelectedCustomerChanged.unsubscribe(); 
        this.onUserListChanged.unsubscribe();
        this.onOutletListChanged.unsubscribe();
        this.onTaskTypeChanged.unsubscribe();
      //  this.onModuleListChange.unsubscribe();
    }
}
