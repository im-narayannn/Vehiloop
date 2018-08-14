import { Component, OnDestroy, OnInit } from '@angular/core';
import { Todo } from '../todo.model';
import { ActivatedRoute } from '@angular/router';
import { TodoService } from '../todo.service';
import { Location } from '@angular/common';
import { Subscription } from 'rxjs/Subscription';
import { fuseAnimations } from '../../../../../core/animations';
import { ViewEncapsulation } from '@angular/core';
import {TaskList} from '../todo.model';

@Component({
    selector   : 'fuse-todo-list',
    templateUrl: './todo-list.component.html',
    styleUrls  : ['./todo-list.component.scss'],
    animations : fuseAnimations,
    encapsulation: ViewEncapsulation.None
})
export class FuseTodoListComponent implements OnInit, OnDestroy
{

    taskList:TaskList = new TaskList();
    
    totalElements:number = 0;
    size         :number = 0;

    todos: Todo[];
    currentTodo: Todo;

    //onTodosChanged: Subscription;
    onTasksChangedSubscription : Subscription;

    constructor(
        private route: ActivatedRoute,
        private taskService: TodoService,
        private location: Location
    )
    {
    }

    ngOnInit()
    {

        // Task List Rendering
        this.onTasksChangedSubscription = this.taskService.onTasksChanged.subscribe(
          (httpResponse:TaskList) =>{
            if(httpResponse){
                this.taskList = httpResponse;
            }
          }
        );

        // Subscribe to update todos on changes
        // this.onTodosChanged =
        //     this.taskService.onTodosChanged
        //         .subscribe(todos => {
        //             this.todos = todos;
        //         });
    }

    pageChanged(pageChange:PaginateValue){
      this.taskService.getAllManagerUserTask(pageChange.pageIndex,pageChange.pageSize);
    }

    ngOnDestroy()
    {
        this.onTasksChangedSubscription.unsubscribe();
    }

    /**
     * Read todo
     * @param todoId
     */
    readTask(taskId)
    {
        // Set current todo
        this.taskService.setCurrentTask(taskId);
    }

    onDrop(ev)
    {
        this.taskService.updateTodos(this.todos);
    }
}

export class PaginateValue{
  length:number;
  pageIndex:number;
  pageSize:number;
  constructor(){};
}
