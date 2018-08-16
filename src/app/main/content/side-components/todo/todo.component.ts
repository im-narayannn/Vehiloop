import { InnerTaskService } from './todo-details/inner-task/inner-task.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs/Subscription';
import { TodoService } from './todo.service';
import { FormControl } from '@angular/forms';
import { Todo } from './todo.model';
import { fuseAnimations } from '../../../../core/animations';
import 'rxjs/add/operator/distinctUntilChanged';

import {Task, TaskSearch} from './todo.model';


@Component({
    selector   : 'fuse-todo',
    templateUrl: './todo.component.html',
    styleUrls  : ['./todo.component.scss'],
    animations : fuseAnimations
})
export class FuseTodoComponent implements OnInit, OnDestroy
{

    sortByDueDate = "dueDate";
    sortByCreatedDate = "createdOn";

    hasSelectedTodos: boolean;
    isIndeterminate: boolean;
    filters: any[];
    tags: any[];
    searchInput: FormControl;
    currentTodo: Todo;
    currentTask: Task;

    

    // onSelectedTodosChanged: Subscription;
    onFiltersChanged: Subscription;
    sortedBy:string;
    orderByASC:boolean=false;
    onlyRepetitiveTaskSearch = false;
    //onTagsChanged: Subscription;
    //onCurrentTodoChanged: Subscription;

    onCurrentTaskChanged: Subscription;
    onCurrentBookingChanged: Subscription;

    onTaskAdded         :  Subscription
    onTaskChangedSubscription :Subscription;

    constructor(public todoService: TodoService, private innerTaskService:InnerTaskService)
    {
        this.searchInput = new FormControl('');
    }

    ngOnInit()
    {
        this.sortedBy = this.sortByCreatedDate;
        // this.onSelectedTodosChanged =
        //     this.todoService.onSelectedTodosChanged
        //         .subscribe(selectedTodos => {
        //
        //             setTimeout(() => {
        //                 this.hasSelectedTodos = selectedTodos.length > 0;
        //                 this.isIndeterminate = (selectedTodos.length !== this.todoService.todos.length && selectedTodos.length > 0);
        //             }, 0);
        //         });

        this.onTaskAdded = this.innerTaskService.onTaskAdded.subscribe(
            value=>{
                if(value){
                    this.todoService.getAllManagerUserTask();
                    this.deSelectCurrentBooking();
                }
            }
        )
        this.onTaskChangedSubscription =this.todoService.onTasksChanged.subscribe(
            value=>{
                if(this.todoService.taskSearch){
                    this.onlyRepetitiveTaskSearch = this.todoService.taskSearch.repetitive;
                }
            }
        )

        this.onFiltersChanged =
            this.todoService.onFiltersChanged
                .subscribe(folders => {
                    this.filters = this.todoService.filters;
                });

        // this.onTagsChanged =
        //     this.todoService.onTagsChanged
        //         .subscribe(tags => {
        //             this.tags = this.todoService.tags;
        //         });

        this.searchInput.valueChanges
            .debounceTime(600)
            .distinctUntilChanged()
            .subscribe(searchText => {
                if(searchText){
                    let taskSearch=new TaskSearch();
                    taskSearch.searchKeyword = searchText.trim();
                    this.todoService.taskSearch.searchKeyword = searchText.trim();
                    this.todoService.getAllManagerUserTask();
                    this.todoService.onSearchTextChanged.next(searchText);
                }
            });

        // this.onCurrentTodoChanged =
        //     this.todoService.onCurrentTodoChanged
        //         .subscribe(([currentTodo, formType]) => {
        //             if ( !currentTodo )
        //             {
        //                 this.currentTodo = null;
        //             }
        //             else
        //             {
        //                 this.currentTodo = currentTodo;
        //             }
        //         });

        this.onCurrentBookingChanged =
            this.todoService.onCurrentBookingChanged
                .subscribe(([currentTask,formType])=>{
                    if(!currentTask){
                        this.currentTask = null;
                    }
                    else{
                        this.currentTask = currentTask;
                    }

            });
    }

    // searchTask(value:string){
    //     let taskSearch=new TaskSearch();
    //     taskSearch.searchKeyword = value;
    //     this.todoService.getAllManagerUserTask(null,null,taskSearch);
    // }
    sortBy(){
        if(this.sortedBy=='dueDate'){
            this.todoService.taskSearch.dueDate = true;    
            this.todoService.taskSearch.sortBy = this.sortedBy;

        }
        else{
            this.todoService.taskSearch.dueDate = false;    
            this.todoService.taskSearch.sortBy = this.sortedBy;
        }
        this.todoService.getAllManagerUserTask();
    }

    orderBy(){
        this.orderByASC = !this.orderByASC;
        if(this.orderByASC){
            this.todoService.taskSearch.customDirection = "asc";
        }
        else{
            this.todoService.taskSearch.customDirection = "desc";
        }
        this.todoService.getAllManagerUserTask();
        
    }

    deSelectCurrentBooking(){
        this.todoService.onCurrentBookingChanged.next([null,null]);
    }

    deSelectCurrentTodo()
    {
        this.todoService.onCurrentTodoChanged.next([null, null]);
    }

    ngOnDestroy()
    {
        this.onFiltersChanged.unsubscribe();
        if(this.onTaskAdded){
            this.onTaskAdded.unsubscribe();
        }
        if(this.onCurrentTaskChanged){
            this.onCurrentTaskChanged.unsubscribe();
        }
        this.todoService.taskSearch = new TaskSearch();
        this.onTaskChangedSubscription.unsubscribe();
       // this.onTagsChanged.unsubscribe();
        //this.onCurrentTodoChanged.unsubscribe();
    }

    toggleSelectAll()
    {
        this.todoService.toggleSelectAll();
    }

    selectTodos(filterParameter?, filterValue?)
    {
        this.todoService.selectTodos(filterParameter, filterValue);
    }

    deselectTodos()
    {
        this.todoService.deselectTodos();
    }

    toggleTagOnSelectedTodos(tagId)
    {
        this.todoService.toggleTagOnSelectedTodos(tagId);
    }

}
