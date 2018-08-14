import { Component, ElementRef, OnInit, ViewChild,ChangeDetectorRef} from '@angular/core';
import { Subscription } from 'rxjs/Subscription';
import {TasksService } from './tasks.service';
import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs/Observable';
import { fuseAnimations } from '../../../../../core/animations';
import { MatPaginator, MatSort } from '@angular/material';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { FuseUtils } from '../../../../../core/fuseUtils';
import {MatDatepicker} from '@angular/material';
import {MatMenuTrigger} from '@angular/material/menu'
import {ManagerTasks,STATUSES,Task} from '../task.model'
import {DatePipe} from '@angular/common';


@Component({
    selector   : 'tasks-search',
    templateUrl: './tasks.component.html',
    styleUrls  : ['./tasks.component.scss'],
    animations : fuseAnimations
})
export class TasksComponent implements OnInit
{

    searchByTaskDueDate:Date;
    serviceData:Subscription;
    tableData:ManagerTasks;
    filteredTableData:ManagerTasks;
    tasks:Task[];

    resultPerPage:number=5;
    current_page:number=0;
    total:number;
    resultsPerPage=[{value:5,viewValue:'5'},{value:10,viewValue:'10'},{value:20,viewValue:'20'},{value:50,viewValue:'50'}];

    search="";
    //
    // @ViewChild(MatPaginator) paginator: MatPaginator;
    // @ViewChild('filter') filter: ElementRef;
    // @ViewChild(MatSort) sort: MatSort;
    // @ViewChild(MatMenuTrigger) matMenuTrigger:MatMenuTrigger;



    constructor(
        private tasksService: TasksService
    )
    {
    }

    ngOnInit()
    {
        this.serviceData=this.tasksService.onManagerTasksChanged.subscribe((data:ManagerTasks)=>{
          if(data.content){
            this.tableData=data;
            this.tasks=data.content;
            this.total=data.totalElements;
            this.current_page=data.number+1;
          }

        })

    }

    changeFilterType(type:string){
      switch(type){
        case "dueDate": {
          console.log("dueDate");
          let datePipe= new DatePipe("en-US");
          let dateValue = datePipe.transform(this.searchByTaskDueDate, 'yyyy-MM-dd hh:mm:ss');
          console.log("date value - "+dateValue);
          break;
       }
       case "visit": {
          console.log("visit");
          break;
       }
       case "misc": {
          console.log("misc");
          break;
       }
       case "high": {
          this.priorityFilter("HIGH");
          break;
       }
       case "medium": {
          this.priorityFilter("MEDIUM");
          break;
       }
       case "low": {
          this.priorityFilter("LOW");
          break;
       }
       case "active": {
          this.statusFilter("ACTIVE");
          break;
       }
       case "pending": {
          this.statusFilter("PENDING");
          break;
       }
       case "completed": {
          this.statusFilter("COMPLETED");
          break;
       }
       default: {
          break;
       }
      }
    }

    allData(){
      this.tasks=this.tableData.content;
    }
    deleteTask(id:number){
      this.tasksService.deleteTask(id);
    }

    pageNumber(id:number){
      return (this.resultPerPage*(this.current_page-1)+id);
    }

    pageChanged(val:any){
      this.tasksService.getTasks(val,5);
    }
    statusFilter(value:string){
      if(this.tableData!=null || this.tableData!=undefined){
        this.tasks=[];

        this.tableData.content.forEach(data=>{
          if(value==data.status.toString()){
            this.tasks.push(data);
          }
        });
      }
    }
    priorityFilter(value:string){
      if(this.tableData!=null || this.tableData!=undefined){
        this.tasks=[];

        this.tableData.content.forEach(data=>{
          if(value==data.priority.toString()){
            this.tasks.push(data);
          }
        });
      }
    }
    // taskTypeFilter(value:string){
    //   if(this.tableData!=null || this.tableData!=undefined){
    //     this.tasks=[];
    //
    //     this.tableData.content.forEach(data=>{
    //       if(value==data.taskType..toString()){
    //         this.tasks.push(data);
    //       }
    //     });
    //   }
    // }

}

// export class FilesDataSource extends DataSource<any>
// {
//     _filterChange = new BehaviorSubject('');
//     _filteredDataChange = new BehaviorSubject('');
//
//     get filteredData(): any
//     {
//         return this._filteredDataChange.value;
//     }
//
//     set filteredData(value: any)
//     {
//         this._filteredDataChange.next(value);
//     }
//
//     get filter(): string
//     {
//         return this._filterChange.value;
//     }
//
//     set filter(filter: string)
//     {
//         this._filterChange.next(filter);
//     }
//
//     constructor(
//         private tasksService: TasksService,
//         private _paginator: MatPaginator,
//         private _sort: MatSort
//     )
//     {
//         super();
//         // this.filteredData = this.tasksService.managerTasks.content;
//     }
//
//     /** Connect function called by the table to retrieve one stream containing the data to render. */
//     connect(): Observable<any[]>
//     {
//         const displayDataChanges = [
//             this.tasksService.onManagerTasksChanged,
//             this._paginator.page,
//             this._filterChange,
//             this._sort.sortChange
//         ];
//
//         return Observable.merge(...displayDataChanges).map(() => {
//           if(this.tasksService.managerTasks!=undefined){
//             let data = this.tasksService.managerTasks.content.slice();
//
//             data = this.filterData(data);
//
//             this.filteredData = [...data];
//
//             data = this.sortData(data);
//
//             // Grab the page's slice of data.
//             const startIndex = this._paginator.pageIndex * this._paginator.pageSize;
//             return data.splice(startIndex, this._paginator.pageSize);
//           }
//         });
//     }
//
//     filterData(data)
//     {
//         if ( !this.filter )
//         {
//             return data;
//         }
//         return FuseUtils.filterArrayByString(data, this.filter);
//     }
//
//     sortData(data): any[]
//     {
//         if ( !this._sort.active || this._sort.direction === '' )
//         {
//             return data;
//         }
//
//         return data.sort((a, b) => {
//             let propertyA: number | string = '';
//             let propertyB: number | string = '';
//
//             switch ( this._sort.active )
//             {
//                 case 'id':
//                     [propertyA, propertyB] = [a.id, b.id];
//                     break;
//                 case 'taskName':
//                     [propertyA, propertyB] = [a.taskName, b.taskName];
//                     break;
//             }
//
//             const valueA = isNaN(+propertyA) ? propertyA : +propertyA;
//             const valueB = isNaN(+propertyB) ? propertyB : +propertyB;
//
//             return (valueA < valueB ? -1 : 1) * (this._sort.direction === 'asc' ? 1 : -1);
//         });
//     }
//
//     disconnect()
//     {
//     }
// }
