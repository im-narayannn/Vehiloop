import { MultiTaskUploadComponent } from './multiple-task-upload/mutil-task-upload.component';
import { MatDialog } from '@angular/material/dialog';
import { CommonService } from '../../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { TodoService } from '../../todo.service';
import { Subscription } from 'rxjs/Subscription';
import { Router } from '@angular/router';
import { fuseAnimations } from '../../../../../../core/animations';

import {TaskSearch} from '../../todo.model';
import { InnerTaskService } from '../../todo-details/inner-task/inner-task.service';



@Component({
    selector   : 'fuse-todo-main-sidenav',
    templateUrl: './main-sidenav.component.html',
    styleUrls  : ['./main-sidenav.component.scss'],
    animations : fuseAnimations
})
export class FuseTodoMainSidenavComponent implements OnInit, OnDestroy
{
    folders: any[];
    filters: any[];
    tags: any[];
    accounts: object;
    selectedAccount: string;

    onFiltersChanged: Subscription;
    onTagsChanged: Subscription;

    onSortByDueDateChanged:Subscription;
    onSortByCreatedDateChanged:Subscription;
    onTaskDeselect:Subscription;

    filterBy:string ="";
    filterByPriority:boolean;
    filterByStatus:boolean;
    taskRepetition:boolean;

    fromDateInput:Date;
    toDateInput:Date;


    fromToDateFilter:Date[];

    taskSearch: TaskSearch=new TaskSearch();

    statuses:any =[{key:"OPEN",value:"Open"},{key:"PENDING",value:"Pending"},{key:"COMPLETED",value:"Completed"}];

    priorities: any = [{key:"HIGH",value:"High"},{key:"MEDIUM",value:"Medium"},{key:"LOW",value:"Low"}];

    selectedPriority:string="";
    selectedStatus  :string="";
    filterInit:boolean=false;

    constructor(public todoService: TodoService, 
                private router: Router,
                private commonService:CommonService,
                private innerTaskService:InnerTaskService,
                public dialog: MatDialog)
    {
        // Data
        this.accounts = {
            'creapond'    : 'johndoe@creapond.com',
            'withinpixels': 'johndoe@withinpixels.com'
        };

        this.selectedAccount = 'creapond';
    }

    ngOnInit()
    {
        this.onFiltersChanged =
            this.todoService.onFiltersChanged
                .subscribe(filters => {
                    this.filters = filters;
                });

        this.onTagsChanged =
            this.todoService.onTagsChanged
                .subscribe(tags => {
                    this.tags = tags;
                });
    }


    openMultiTakUploadDialog(){
        let dialogRef = this.dialog.open(MultiTaskUploadComponent, {
            width: '95%',
            height:'80%'
          });
    }


    dateChange(field:string){
        if(field == 'FROMDATE'){
            this.todoService.taskSearch.createdf = this.fromDateInput;
            this.todoService.taskSearch.duedf = this.fromDateInput;
        }
        else{
            this.todoService.taskSearch.createdt = this.toDateInput;
            this.todoService.taskSearch.duedt = this.toDateInput;
        }
        this.todoService.getAllManagerUserTask();
    }


    onDateFilterChange(){
        this.fromToDateFilter.forEach((value,i)=>{
            if(value){
                if(i==0){
                    this.todoService.taskSearch.createdf = value;
                    this.todoService.taskSearch.duedf = value;
                }
                else{
                    this.todoService.taskSearch.createdt = value;
                    this.todoService.taskSearch.duedt = value;
                }
            }
        });
        this.todoService.getAllManagerUserTask();
    }

    clearAllFilter(){
        this.fromToDateFilter=[];
        this.taskRepetition=false;
        this.filterByPriority = false;
        this.filterByStatus   = false;
        this.fromDateInput = null;
        this.toDateInput = null;
        this.filterBy = "ALL";
        this.selectedStatus   ="";
        this.selectedPriority ="";
        this.taskSearch =new TaskSearch();
        this.todoService.taskSearch = new TaskSearch();
        this.todoService.taskSearch.repetitive = false;
        this.innerTaskService.onTaskAdded.next(true);

    }


    filterByRepetition(){
        this.filterBy = null;
        if(!this.filterInit){
            this.taskRepetition=true;
            this.todoService.taskSearch.repetitive = true;
            this.filterInit = true;
        }
        else{
            this.taskRepetition= !this.todoService.taskSearch.repetitive;
            this.todoService.taskSearch.repetitive = !this.todoService.taskSearch.repetitive;
        }
        this.todoService.getAllManagerUserTask();
    }


    onFilterChange(filterType:string){
        this.filterBy = filterType;
        if(this.selectedStatus !=""){
            this.todoService.taskSearch.status = this.selectedStatus;
            if(this.selectedStatus == null){
                this.filterByStatus = false;
            }
            else{
                this.filterByStatus = true;
            }
            
        }
        if(this.selectedPriority !=""){
            this.taskSearch.priority=this.selectedPriority;
            this.todoService.taskSearch.priority = this.selectedPriority;
            this.filterByPriority = true;
            if(this.selectedPriority == null){
                this.filterByPriority = false;
            }
            else{
                this.filterByPriority = true;
            }
        }
        this.todoService.getAllManagerUserTask();
    }


    ngOnDestroy()
    {
        this.filterInit = false;
        this.onFiltersChanged.unsubscribe();
        this.onTagsChanged.unsubscribe();
    }

    newTodo()
    {
        // this.router.navigate(['/apps/todo/all']).then(() => {
        //     setTimeout(() => {
               
        //     });
        // });
        //this.todoService.onNewTodoClicked.next('');
        this.todoService.onNewBookingClicked.next('');
    }
}
