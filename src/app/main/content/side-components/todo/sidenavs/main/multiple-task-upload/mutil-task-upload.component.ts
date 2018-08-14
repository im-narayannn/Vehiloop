import { MatDialogRef } from '@angular/material';
import { TodoService } from '../../../todo.service';

import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';

import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { FuseUtils } from '../../../../../../../core/fuseUtils';
import { fuseAnimations } from '../../../../../../../core/animations';
import 'rxjs/add/operator/distinctUntilChanged';
import {Task,PRIORITY,STATUSES,TASK_TYPE,Module,Day,DAYS, TaskSchedule,FREQUENCY_TYPE,User,Outlet} from '../../../todo.model';
import { InnerTaskComponent } from '../../../todo-details/inner-task/inner-task.component';
import { InnerTaskService } from '../../../todo-details/inner-task/inner-task.service';
import { CommonService } from '../../../../../../../core/services/common.service';



@Component({
    selector   : 'multi-task-upload',
    templateUrl: './multi-task-upload.component.html',
    styleUrls  : ['./multi-task-upload.component.scss'],
    animations : fuseAnimations
})
export class MultiTaskUploadComponent implements OnInit, OnDestroy
{

    tags: any[];
    formType: string;
    todoForm: FormGroup;



    @ViewChild('titleInput') titleInputField;

    buttonLabel :string="Create";

    onFormChange: any;
   // onCurrentTodoChanged: Subscription;
    onCurrentTaskChanged: Subscription;
    //onTagsChanged: Subscription;
    onNewTodoClicked: Subscription;
    onTaskCreation    : Subscription;
    onUserListChanged:Subscription;
    onOutletListChanged:Subscription;


    childComponentInitialized:boolean = false;


        
    PRIORITY=PRIORITY;
    STATUSES=STATUSES;
    TASKTYPE=TASK_TYPE;
    FREQUENCY=FREQUENCY_TYPE;

    multipleTaskForm:FormGroup;
    formItems:FormArray ;
    multipleTask:Task = new Task();

    users:User[]=[];
    outlets:Outlet[] = [];

    minDateOfTask = new Date();

    constructor(
        private todoService: TodoService,
        private taskCreationService :InnerTaskService,
        private formBuilder: FormBuilder,
        private router:Router,
        private innerTaskService:InnerTaskService,
        private changeDetection:ChangeDetectorRef,
        private commonService:CommonService,
        public dialogRef: MatDialogRef<MultiTaskUploadComponent>,
    )
    {

    }

    ngOnInit()
    {
        // Subscribe to update the current todo
        this.multipleTaskForm = this.getBaseForm();
        this.onUserListChanged=this.innerTaskService.onUsersListChanged.subscribe(
            (response:any)=>{
              if(response.length!=undefined){
                this.users=<any>response;
              }
            }
          )
          this.onOutletListChanged=this.innerTaskService.onOutletListChanged.subscribe(
            (response:any)=>{
              if(response.length!=undefined){
                this.outlets=<any>response;
              }
            }
          )
    }
    createMultiTaskForm(): FormGroup
    {
        return this.formBuilder.group({
            name            : ['',Validators.required],
            description     : [],
            priority        : ['',Validators.required],
            currentAssignee : ['',Validators.required],
            outletId        : [],
            taskType        : ['',Validators.required],
            dueDate         : ['',Validators.required],
        });
    }

    getBaseForm(): FormGroup{
       return this.formBuilder.group({
            formItems : this.formBuilder.array([this.createMultiTaskForm()])
        });    
    }
    addItem(){
        this.formItems = this.multipleTaskForm.get("formItems") as FormArray;
        this.formItems.push(this.createMultiTaskForm());
        this.changeDetection.detectChanges();
    }
    
    removeTask(index:number){
        if(this.formItems){
            if(this.formItems.length>1){
                this.formItems.removeAt(index);
            }
        }       
    }

    closeDialog(){
        this.dialogRef.close();
    }

    uploadMultipleTasks(){
        let items:Task[] =  this.multipleTaskForm.getRawValue().formItems;
        console.log(this.multipleTaskForm.getRawValue().formItems);
        items.forEach(value=>{
            value.status = STATUSES.OPEN;
            value.createdBy = this.commonService.getManagerId();
        });
        this.todoService.uploadMultipleTask(items);
        console.log(this.multipleTaskForm.getRawValue());
        this.closeDialog();
    }

    ngOnDestroy()
    {
        // if ( this.onFormChange )
        // {
        //     this.onFormChange.unsubscribe();
        // }
        //
      // this.onCurrentTodoChanged.unsubscribe();
        this.multipleTaskForm = null;
        //
        // this.onNewTodoClicked.unsubscribe();
    }
}
