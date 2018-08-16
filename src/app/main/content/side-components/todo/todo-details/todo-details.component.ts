import { TaskImageClass, COMPLETION, Booking } from './../todo.model';
import { IMAGE_END_POINT } from './../../../../../core/security/global';
import { CommonService } from '../../../../../core/services/common.service';
import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { TodoService } from '../todo.service';
import { Todo } from '../todo.model';
import { Subscription } from 'rxjs/Subscription';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { FuseUtils } from '../../../../../core/fuseUtils';
import { fuseAnimations } from '../../../../../core/animations';
import 'rxjs/add/operator/distinctUntilChanged';
import {Task,PRIORITY,STATUSES,TASK_TYPE, TaskSchedule,FREQUENCY_TYPE,User,Outlet} from '../todo.model';

import {InnerTaskService} from './inner-task/inner-task.service';
import {InnerTaskComponent} from './inner-task/inner-task.component';


@Component({
    selector   : 'fuse-todo-details',
    templateUrl: './todo-details.component.html',
    styleUrls  : ['./todo-details.component.scss'],
    animations : fuseAnimations
})
export class FuseTodoDetailsComponent implements OnInit, OnDestroy, AfterViewInit
{

    booking:Booking = new Booking();
    
    todo: Todo;
    tags: any[];
    formType: string;
    todoForm: FormGroup;

    downloadImagePath = IMAGE_END_POINT;



    @ViewChild('titleInput') titleInputField;
    @ViewChild(InnerTaskComponent) taskComponent:InnerTaskComponent;

    buttonLabel :string="Create";

    onFormChange: any;
   // onCurrentTodoChanged: Subscription;
    //onCurrentTaskChanged: Subscription;
    onCurrentBookingChanged:Subscription;
    //onTagsChanged: Subscription;
    //onNewTodoClicked: Subscription;
    onNewBookingClicked:Subscription;
    onTaskCreation    : Subscription;
    onUserListChanged:Subscription;
    onOutletListChanged:Subscription;


    childComponentInitialized:boolean = false;


    taskCompletionImages:TaskImageClass[] = [];
    taskSignatureImages:TaskImageClass[] = [];
    
    taskCompletionHasImages :boolean = false;
    taskSignatureHasImages :boolean = false;
        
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
        private commonService:CommonService
    )
    {
        
    }

    ngOnInit()
    {
        // Subscribe to update the current todo
        this.multipleTaskForm = this.getBaseForm();
        
        
        this.onUserListChanged=this.innerTaskService.onUsersListChanged.subscribe(
            (response:any)=>{
                if(response){     
                    if(response.length!=undefined){
                        this.users=<any>response;
                    }
                }
            }
          )
          this.onOutletListChanged=this.innerTaskService.onOutletListChanged.subscribe(
            (response:any)=>{
                if(response){
                    if(response.length!=undefined){
                        this.outlets=<any>response;
                      }      
                }
            }
          )

        this.onCurrentBookingChanged = this.todoService.onCurrentBookingChanged
                .subscribe(([booking,formType])=>{
                    if(booking && formType === 'edit'){
                        this.formType = 'edit';
                        this.booking = booking;
                        this.buttonLabel= "Update";
                        this.parseTaskImageList(this.booking);
                }
        });

        this.onTaskCreation = this.taskCreationService.onTaskAdded.subscribe(
            result=>{
                if(result){
                    console.log(" task created successfully ");
                    this.router.navigate(["/xyloop/task-new"]);
                }
                else{
                    console.log(" something went wrong ");
                }
            }
        );

        this.onNewBookingClicked =
            this.todoService.onNewBookingClicked
                .subscribe(() => {
                    this.multipleTaskForm = this.getBaseForm();
                    this.formItems = null;
                    this.booking   =   new Booking();
                    this.buttonLabel= "Create";
                    this.formType = 'new';
                    this.todoService.onCurrentBookingChanged.next([this.booking, 'new']);
                });
    }

    getBaseForm(): FormGroup{
       return this.formBuilder.group({
            formItems : this.formBuilder.array([this.createMultiTaskForm()])
        });    
    }

    parseTaskImageList(task:Booking){
        this.taskCompletionImages = [];
        this.taskSignatureImages  = [];
        if(task){
            if(task.taskImageList){
                if(task.taskImageList.length>0){
                    task.taskImageList.forEach((value,index)=>{
                        let taskImage = new TaskImageClass();
                        if(value.imageType === COMPLETION || value.imageType === null ){
                            taskImage.source = this.downloadImagePath+value.imagePath;
                            taskImage.alt = ""+index+1;
                            taskImage.title = "Completed Task Image";
                            this.taskCompletionImages.push(taskImage);
                            this.taskCompletionHasImages = true;
                        }
                        else{
                            taskImage.source = this.downloadImagePath+value.imagePath;
                            taskImage.alt = ""+index+1;
                            taskImage.title = "Task Signature Image";
                            this.taskSignatureImages.push(taskImage);
                            this.taskSignatureHasImages = true;
                        }
                    });
                }
                else{
                    this.taskCompletionHasImages = false;
                    this.taskSignatureHasImages = false;
                }
            }
        }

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

    uploadMultipleTasks(){
        let items:Task[] =  this.multipleTaskForm.getRawValue().formItems;
        console.log(this.multipleTaskForm.getRawValue().formItems);
        items.forEach(value=>{
            value.status = STATUSES.OPEN;
            value.createdBy = this.commonService.getManagerId();
        });
        this.todoService.uploadMultipleTask(items);
        console.log(this.multipleTaskForm.getRawValue());
    }

    focusTitleField()
    {
        setTimeout(() => {
            this.titleInputField.nativeElement.focus();
        });
    }

    ngAfterViewInit(){
        this.childComponentInitialized  =   true;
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


    toggleStar(event)
    {
        event.stopPropagation();
        this.todo.toggleStar();
    }

    createOrUpdateTask(){
        if(this.childComponentInitialized){
            this.taskComponent.addOrUpdateTask();
        }
    }

    toggleImportant(event)
    {
        event.stopPropagation();

        this.todo.toggleImportant();

      //  this.todoService.updateTodo(this.todo);
    }

    /**
     * Toggle Completed
     * @param event
     */
    toggleCompleted(event)
    {
        event.stopPropagation();

        this.todo.toggleCompleted();

      //  this.todoService.updateTodo(this.todo);
    }

    /**
     * Toggle Deleted
     * @param event
     */
    toggleDeleted(id:number)
    {
        event.stopPropagation();
        this.todoService.deleteTask(id);

      //  this.todoService.updateTodo(this.todo);
    }

    toggleTagOnTodo(tagId)
    {
        this.todoService.toggleTagOnTodo(tagId, this.todo);
    }

    addTodo()
    {
      //  this.todoService.updateTodo(this.todoForm.getRawValue());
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
        this.onCurrentBookingChanged.unsubscribe();
        this.onTaskCreation.unsubscribe();
        this.onUserListChanged.unsubscribe();
        this.onOutletListChanged.unsubscribe();
        if(this.onNewBookingClicked){
            this.onNewBookingClicked.unsubscribe();
        }
        //
        // this.onNewTodoClicked.unsubscribe();
    }
}
