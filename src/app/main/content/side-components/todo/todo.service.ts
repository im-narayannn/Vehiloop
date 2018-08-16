import { OutletSearch } from './../outlets-new/outlet-new.model';
import { InnerTaskService } from './todo-details/inner-task/inner-task.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Todo } from './todo.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { FuseUtils } from '../../../../core/fuseUtils';
import { Subject } from 'rxjs/Subject';
import { Location } from '@angular/common';

import {HttpRestClientService} from '../../../../core/security/http-client.service';
import {SessionHelperService} from '../../../../core/security/session-helper.service';

import {TaskList,Task, TaskSearch} from './todo.model';
import { CommonService } from '../../../../core/services/common.service';


@Injectable()
export class TodoService implements Resolve<any>
{
    todos: Todo[];
    selectedTodos: Todo[];
    currentTodo: Todo;
    searchText = '';

    filters: any[];
    tags: any[];
    routeParams: any;

    public taskSearch :TaskSearch = new TaskSearch();
    tasks:Task[];

    onTasksChanged :BehaviorSubject<any> = new BehaviorSubject([]);

    searchTaskByStatus      :string = "";
    searchTaskByPriority    :string = "";
    searchKeywords          :string = "";
    _allTaskOfManagerUsersEndPoints = "tasks/task/getTaskDashboardDataByManagerId";          
    //_allTaskOfManagerUsersEndPoints = "tasks/task/getTaskDashboardData";///99" Get All Task Of Manager
    _getTaskById                    = "tasks/task/getTaskById";
    _deleteTaskById                 = "tasks/task/deleteTask";
    _uploadMultipleTasks    :string = "tasks/task/multiTaskUpload";
    _taskType               :string = "tasks/task/getAllTaskTypeValues"
    


    onTodosChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onSelectedTodosChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onCurrentTodoChanged: BehaviorSubject<any> = new BehaviorSubject([]);


    onCurrentTaskChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onCurrentBookingChanged:BehaviorSubject<any> = new BehaviorSubject([]);

    onFiltersChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onTagsChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onSearchTextChanged: BehaviorSubject<any> = new BehaviorSubject('');
   
    onNewTodoClicked: Subject<any> = new Subject();
    onNewBookingClicked: Subject<any> = new Subject();

    onSortByDueDateChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onSortByCreatedDateChanged: BehaviorSubject<any> = new BehaviorSubject([]);
    onTaskTypeChanged: BehaviorSubject<any> = new BehaviorSubject(null);


    constructor(
        private httpClientService:HttpRestClientService,
        private sessionHelper:SessionHelperService,
        private http: HttpClient,
        private commonService:CommonService,
        private location: Location, // Set current todo
        private innerTaskService:InnerTaskService
    )
    {
        this.selectedTodos = [];
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {
        this.routeParams = route.params;
        this.getAllManagerUserTask();
        this.getTaskType();
    }



    getManagerId():number{
      let currentUser=<any>this.sessionHelper.get('username');
      let managerId=null;
      if(currentUser!=null || currentUser!=undefined){
        managerId  = currentUser.userId;
      }
      return managerId;
    }

    getCurrentPage(page:any){
      let currentPage=0;
      if(page!=null){
        currentPage=page;
      }
      return currentPage;
    }
    getPageSize(size:any){
      let pageSize= 10;
      if(size!=null){
        pageSize=size;
      }
      return pageSize;
    }

    getTaskType(){
        this.httpClientService.getData(this._taskType).subscribe(
            value=>{
                if(value){
                    this.onTaskTypeChanged.next(value);
                }
            }
        )
    }

    setParamsForManagerTaskSearch(currentPage:number,pageSize:number){
        let httpParams = new HttpParams();

        // Begin assigning parameters
        httpParams = httpParams.append('size',pageSize.toString());
        httpParams = httpParams.append('page',currentPage.toString());
        if(this.taskSearch){
            if(this.taskSearch.searchKeyword){
                httpParams = httpParams.append('searchKeyword', this.taskSearch.searchKeyword);
            }
            if(this.taskSearch.status){
                httpParams = httpParams.append('status',this.taskSearch.status);
            }
            if(this.taskSearch.priority){
                httpParams = httpParams.append('priority',""+this.taskSearch.priority);
            }
            if(this.taskSearch.repetitive){
                httpParams = httpParams.append('repetitive',""+this.taskSearch.repetitive);
            }
            if(this.taskSearch.dueDate){
                if(this.taskSearch.duedf){
                    httpParams = httpParams.append('duedf',this.commonService.convertDateTimeLocalToGMT(true,null,this.taskSearch.duedf));
                }
                if(this.taskSearch.duedt){
                    httpParams = httpParams.append('duedt',this.commonService.convertDateTimeLocalToGMT(false,null,this.taskSearch.duedt));
                }
            }
            else{
                if(this.taskSearch.createdf){
                    httpParams = httpParams.append('createdf',this.commonService.convertDateTimeLocalToGMT(true,null,this.taskSearch.createdf));
                }
                if(this.taskSearch.createdt){
                    httpParams = httpParams.append('createdt',this.commonService.convertDateTimeLocalToGMT(false,null,this.taskSearch.createdt));
                }
            }
            if(this.taskSearch.sortBy){
                httpParams = httpParams.append('sortBy',this.taskSearch.sortBy);
                if(this.taskSearch.customDirection){
                    httpParams = httpParams.append('customDirection',this.taskSearch.customDirection);    
                }
                else{
                    this.taskSearch.customDirection = "asc";
                    httpParams = httpParams.append('customDirection',this.taskSearch.customDirection);    
                }
            }
            else{                            
                this.taskSearch.sortBy = "createdOn";
                this.taskSearch.customDirection = "desc";
                httpParams = httpParams.append('sortBy',this.taskSearch.sortBy);
                httpParams = httpParams.append('customDirection',this.taskSearch.customDirection);    
            }
            

            // if(this.searchKeywords != "" || (taskSearch.searchKeyword !=null && taskSearch.searchKeyword !=undefined)){
            //     if( taskSearch.searchKeyword !=null && taskSearch.searchKeyword !=undefined){
            //         this.searchKeywords = taskSearch.searchKeyword;
            //     }
            //     httpParams = httpParams.append('searchKeyword', this.searchKeywords);
            // }
            // if(this.searchTaskByStatus != "" || ( taskSearch.status!=null && taskSearch.status!=undefined)){
            //     if( taskSearch.status !=null && taskSearch.status !=undefined){
            //         this.searchTaskByStatus = taskSearch.status;
            //     }
            //     httpParams = httpParams.append('status',this.searchTaskByStatus);
            // }
            // if(this.searchTaskByPriority || (taskSearch.priority !=null && taskSearch.priority !=undefined)){
            //     if( taskSearch.priority !=null && taskSearch.priority !=undefined){
            //         this.searchTaskByPriority = taskSearch.priority;
            //     }
            //     httpParams = httpParams.append('priority',this.searchTaskByPriority);
            // }
        }

        return httpParams;
    }

    getAllManagerUserTask(currentPage?:number,pageSize?:number,taskSearch?:TaskSearch){
      let managerId = this.commonService.getManagerId();
      currentPage = this.commonService.getCurrentPage(currentPage);
      pageSize    = this.commonService.getPageSize(pageSize);
      if(managerId){
        let httpParams:HttpParams = new HttpParams();
        httpParams = this.setParamsForManagerTaskSearch(currentPage,pageSize);
        this.httpClientService.search(this._allTaskOfManagerUsersEndPoints+"/"+managerId,httpParams).subscribe(
          (httpResponse:TaskList)=>{
            if(httpResponse.content){
              this.parseTask(httpResponse);
            }
          }
        );

      }
    }

    parseTask(list:TaskList){
        list.content.forEach(task=>{
            if(task.completedOn){
                task.completedOn = this.commonService.convertGMTtoLocal(task.completedOn);
            }
            if(task.createdOn){
                task.createdOn = this.commonService.convertGMTtoLocal(task.createdOn);
            }
            if(task.dueDate){
                task.dueDate = this.commonService.convertGMTtoLocal(task.dueDate);
            }
        });
        this.tasks = list.content;
        this.onTasksChanged.next(list);
    }

    /**
     * Get all filters
     * @returns {Promise<any>}
     */

    deleteTask(id:number){
        this.httpClientService.deleteData(this._deleteTaskById+"/"+id).subscribe(
            response=>{
                this.httpClientService.showMessage(" Task Deleted Successfully");
                //this.getAllManagerUserTask();
                this.innerTaskService.onTaskAdded.next(true);
            },
            error =>{
                this.httpClientService.showMessage(" Something went wrong. Please try later");
            }
        );
    }

    uploadMultipleTask(data:any){
        this.httpClientService.postData(this._uploadMultipleTasks,data).subscribe(
            response=>{
                if(response){
                    this.httpClientService.showMessage(" Task uploaded successfully ");
                    this.innerTaskService.onTaskAdded.next(true);    
                }
                else{
                    this.httpClientService.showMessage("Something went wrong. Please try later ");
                }
            }
        )
    }
    // getFilters(): Promise<any>
    // {
    //     return new Promise((resolve, reject) => {
    //         this.http.get('api/todo-filters')
    //             .subscribe((response: any) => {
    //                 this.filters = response;
    //                 this.onFiltersChanged.next(this.filters);
    //                 resolve(this.filters);
    //             }, reject);
    //     });
    // }

    /**
     * Get all tags
     * @returns {Promise<any>}
     */
    // getTags(): Promise<any>
    // {
    //     return new Promise((resolve, reject) => {
    //         this.http.get('api/todo-tags')
    //             .subscribe((response: any) => {
    //                 this.tags = response;
    //                 this.onTagsChanged.next(this.tags);
    //                 resolve(this.tags);
    //             }, reject);
    //     });
    // }

    /**
     * Get todos
     * @returns {Promise<Todo[]>}
     */
    // getTodos(): Promise<Todo[]>
    // {
    //     if ( this.routeParams.tagHandle )
    //     {
    //         return this.getTodosByTag(this.routeParams.tagHandle);
    //     }
    //     if ( this.routeParams.filterHandle )
    //     {
    //         return this.getTodosByFilter(this.routeParams.filterHandle);
    //     }
    //     return this.getTodosByParams(this.routeParams);
    // }

    /**
     * Get todos by params
     * @param handle
     * @returns {Promise<Todo[]>}
     */
    // getTodosByParams(handle): Promise<Todo[]>
    // {
    //     return new Promise((resolve, reject) => {
    //
    //         this.http.get('api/todo-todos')
    //             .subscribe((todos: any) => {
    //                 this.todos = todos.map(todo => {
    //                     return new Todo(todo);
    //                 });
    //
    //                 this.todos = FuseUtils.filterArrayByString(this.todos, this.searchText);
    //
    //                 this.onTodosChanged.next(this.todos);
    //
    //                 resolve(this.todos);
    //             });
    //     });
    // }

    /**
     * Get todos by filter
     * @param handle
     * @returns {Promise<Todo[]>}
     */
    // getTodosByFilter(handle): Promise<Todo[]>
    // {
    //
    //     let param = handle + '=true';
    //
    //     if ( handle === 'dueDate' )
    //     {
    //         param = handle + '=^$|\\s+';
    //     }
    //
    //     return new Promise((resolve, reject) => {
    //
    //         this.http.get('api/todo-todos?' + param)
    //             .subscribe((todos: any) => {
    //
    //                 this.todos = todos.map(todo => {
    //                     return new Todo(todo);
    //                 });
    //
    //                 this.todos = FuseUtils.filterArrayByString(this.todos, this.searchText);
    //
    //                 this.onTodosChanged.next(this.todos);
    //
    //                 resolve(this.todos);
    //
    //             }, reject);
    //     });
    // }

    /**
     * Get todos by tag
     * @param handle
     * @returns {Promise<Todo[]>}
     */
    // getTodosByTag(handle): Promise<Todo[]>
    // {
    //     return new Promise((resolve, reject) => {
    //         this.http.get('api/todo-tags?handle=' + handle)
    //             .subscribe((tags: any) => {
    //
    //                 const tagId = tags[0].id;
    //
    //                 this.http.get('api/todo-todos?tags=' + tagId)
    //                     .subscribe((todos: any) => {
    //
    //                         this.todos = todos.map(todo => {
    //                             return new Todo(todo);
    //                         });
    //
    //                         this.todos = FuseUtils.filterArrayByString(this.todos, this.searchText);
    //
    //                         this.onTodosChanged.next(this.todos);
    //
    //                         resolve(this.todos);
    //
    //                     }, reject);
    //             });
    //     });
    // }

    /**
     * Toggle selected todo by id
     * @param id
     */
    // toggleSelectedTodo(id)
    // {
    //     // First, check if we already have that todo as selected...
    //     if ( this.selectedTodos.length > 0 )
    //     {
    //         for ( const todo of this.selectedTodos )
    //         {
    //             // ...delete the selected todo
    //             if ( todo.id === id )
    //             {
    //                 const index = this.selectedTodos.indexOf(todo);
    //
    //                 if ( index !== -1 )
    //                 {
    //                     this.selectedTodos.splice(index, 1);
    //
    //                     // Trigger the next event
    //                     this.onSelectedTodosChanged.next(this.selectedTodos);
    //
    //                     // Return
    //                     return;
    //                 }
    //             }
    //         }
    //     }
    //
    //     // If we don't have it, push as selected
    //     this.selectedTodos.push(
    //         this.todos.find(todo => {
    //             return todo.id === id;
    //         })
    //     );
    //
    //     // Trigger the next event
    //     this.onSelectedTodosChanged.next(this.selectedTodos);
    // }

    /**
     * Toggle select all
     */
    toggleSelectAll()
    {
        if ( this.selectedTodos.length > 0 )
        {
            this.deselectTodos();
        }
        else
        {
            this.selectTodos();
        }

    }

    selectTodos(filterParameter?, filterValue?)
    {
        this.selectedTodos = [];

        // If there is no filter, select all todos
        if ( filterParameter === undefined || filterValue === undefined )
        {
            this.selectedTodos = this.todos;
        }
        else
        {
            this.selectedTodos.push(...
                this.todos.filter(todo => {
                    return todo[filterParameter] === filterValue;
                })
            );
        }

        // Trigger the next event
        this.onSelectedTodosChanged.next(this.selectedTodos);
    }

    deselectTodos()
    {
        this.selectedTodos = [];

        // Trigger the next event
        this.onSelectedTodosChanged.next(this.selectedTodos);
    }

    /**
     * Set current todo by id
     * @param id
     */
    // setCurrentTodo(id)
    // {
    //     this.currentTodo = this.todos.find(todo => {
    //         return todo.id === id;
    //     });
    //
    //     this.onCurrentTodoChanged.next([this.currentTodo, 'edit']);
    //
    //     const tagHandle    = this.routeParams.tagHandle,
    //           filterHandle = this.routeParams.filterHandle;
    //
    //     if ( tagHandle )
    //     {
    //         this.location.go('apps/todo/tag/' + tagHandle + '/' + id);
    //     }
    //     else if ( filterHandle )
    //     {
    //         this.location.go('apps/todo/filter/' + filterHandle + '/' + id);
    //     }
    //     else
    //     {
    //         this.location.go('apps/todo/all/' + id);
    //     }
    //
    // }

    searchTaskByKeywords(value:string){

    }

    setCurrentTask(id){
        this.httpClientService.getData(this._getTaskById+"/"+id).subscribe(
            (httpResponse:Task)=>{
                if(httpResponse){
                    this.innerTaskService.getOutletById(httpResponse.outletId);
                    //this.onCurrentTaskChanged.next([httpResponse,'edit']);
                    this.onCurrentBookingChanged.next([httpResponse,'edit']);
                }
            }
        );
    }

    


    /**
     * Toggle tag on selected todos
     * @param tagId
     */
    toggleTagOnSelectedTodos(tagId)
    {
        this.selectedTodos.map(todo => {
            this.toggleTagOnTodo(tagId, todo);
        });
    }

    toggleTagOnTodo(tagId, todo)
    {

        const index = todo.tags.indexOf(tagId);

        if ( index !== -1 )
        {
            todo.tags.splice(index, 1);
        }
        else
        {
            todo.tags.push(tagId);
        }
      //  this.updateTodo(todo);
    }

    /**
     * Update the todo
     * @param todo
     * @returns {Promise<any>}
     */
    // updateTodo(todo)
    // {
    //     return new Promise((resolve, reject) => {
    //
    //         this.http.post('api/todo-todos/' + todo.id, {...todo})
    //             .subscribe(response => {
    //
    //                 this.getTodos().then(todos => {
    //
    //                     resolve(todos);
    //
    //                 }, reject);
    //             });
    //     });
    // }

    /**
     * Update the todo
     * @param todos
     * @returns {Promise<any>}
     */
    updateTodos(todos)
    {

        /*  return new Promise((resolve, reject) => {

              this.http.post('api/todo-todos/', {...todos})

                  .subscribe(response => {

                      this.getTodos().then(_todos => {
                          console.log(response);
                          resolve(_todos);
                      }, reject);
                  });
          });*/

    }
}
