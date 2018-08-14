import { Component, OnDestroy, OnInit, ViewEncapsulation, ViewChild} from '@angular/core';
import { DatePipe } from '@angular/common';
import { TaskService } from './task.service';
import { fuseAnimations } from '../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FuseUtils } from '../../../../../core/fuseUtils';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';
import {Task,PRIORITY,STATUSES,TASK_TYPE,Module,Day,DAYS, TaskSchedule,FREQUENCY_TYPE} from "../task.model";

import {IDatePickerConfig,DatePickerComponent} from 'ng2-date-picker';

import {User} from '../../users/user.model';
import {Outlet} from '../../outlets/outlet.model';

@Component({
    selector     : 'task-create-edit',
    templateUrl  : './task.component.html',
    styleUrls    : ['./task.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class TaskComponent implements OnInit, OnDestroy
{
    task = new Task();
    onTaskChanged: Subscription;
    onModuleListChange:Subscription;
    pageType: string;
    taskForm: FormGroup;
    PRIORITY=PRIORITY;
    STATUSES=STATUSES;
    TASKTYPE=TASK_TYPE;
    FREQUENCY=FREQUENCY_TYPE;
    moduleList:Module[];
    shedularRepetition=[{id:'One Time'},{id:"Repetitive"}];
    shedular:string;
    taskList:Task[];

    onOutletListChanged:Subscription;
    outlets:Outlet[];

    onUserListChanged:Subscription;

    users:User[];

    @ViewChild('dayPicker') datePicker: DatePickerComponent;


    repetitionType=[{id:'Day'},{id:'Date'},{id:"All Days"}];
    days:Day[]=DAYS;
    selectedDays:Day[]=[];
    shedularType:string;
    currentDate=new Date();


    constructor(
        private taskService: TaskService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        private location: Location
    )
    {
    }

    ngOnInit()
    {

        this.onUserListChanged=this.taskService.onUsersListChanged.subscribe(
          (response:any)=>{
            if(response.length!=undefined){
              this.users=<any>response;
            }
          }
        )
        this.onOutletListChanged=this.taskService.onOutletListChanged.subscribe(
          (response:any)=>{
            if(response.length!=undefined){
              this.outlets=<any>response;
            }
          }
        )

        // this.onModuleListChange = this.taskService.onModuleListChange.subscribe(
        //   list=>{
        //     if(list){
        //         this.moduleList=list;
        //     }
        //   }
        // );
        this.onTaskChanged =
            this.taskService.onTaskChanged
                .subscribe(task => {

                    if ( task )
                    {
                        this.task = task;
                        this.pageType = 'edit';
                    }
                    else
                    {
                        this.pageType = 'new';
                        this.task = new Task();
                        this.task.taskSchedule=new TaskSchedule();
                    }

                    this.taskForm = this.createTaskForm();
                });

    }
    createTaskForm(){
      return this.formBuilder.group({
        name          : [this.task.name],
        description   : [this.task.description],
        priority      : [this.task.priority],
        status        : [this.task.status],
        assineeId      : [this.task.currentAssignee],
        taskType      : [this.task.taskType],
        outletId      : [this.task.outletId],
        shedulerType  : [],
      });
    }

    openCalender(){
      this.datePicker.api.open();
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
      this.taskService.updateTask(this.task);
    }
    checkDay(){
      if(this.task.taskSchedule.frequencyType.toString()=="DAY"){
        this.task.taskSchedule.frequency="";
        this.selectedDays.forEach((val,i)=>{

          this.task.taskSchedule.frequency=this.task.taskSchedule.frequency+val.name;

          if((this.selectedDays.length!=1) && (i!=this.selectedDays.length-1)){
            this.task.taskSchedule.frequency=this.task.taskSchedule.frequency+",";
          }

        })
      }
    }
    checkDate(){
      if(this.task.taskSchedule.frequencyType.toString()=="DATE"){
        let frequencyOfDate=<any>this.task.taskSchedule.frequency;
        console.log(""+this.task.taskSchedule.frequency);
        this.task.taskSchedule.frequency="";
        frequencyOfDate.forEach((val,i)=>{
          let date=new Date(val._d);
          var datePipe = new DatePipe("en-US");
          let customDate = datePipe.transform(date, 'yyyy-MM-dd h:mm:ss');

          this.task.taskSchedule.frequency= this.task.taskSchedule.frequency+customDate;
          if((frequencyOfDate.length!=1) && (i!=frequencyOfDate.length-1)){
            this.task.taskSchedule.frequency=this.task.taskSchedule.frequency+",";
          }
        })
      }
    }
    addTask()
    {
        if(this.task.taskSchedule.frequencyType!=null && this.task.taskSchedule.frequencyType !=undefined){
          this.checkDay();
          this.checkDate();
        }
        if(this.task.dueDate!=null && this.task.dueDate!=undefined){
          let date=new Date(this.task.dueDate);
          var datePipe = new DatePipe("en-US");
          let customDate = datePipe.transform(date, 'yyyy-MM-dd h:mm:ss');
          this.task.dueDate=<any>customDate;
          this.task.taskSchedule=null;
        }
        const data = this.taskForm.getRawValue();
        data.handle = FuseUtils.handleize(data.name);
        this.taskService.addTask(this.task);
    }

    ngOnDestroy()
    {
        this.onTaskChanged.unsubscribe();
        this.onUserListChanged.unsubscribe();
        this.onOutletListChanged.unsubscribe();
      //  this.onModuleListChange.unsubscribe();
    }
}
