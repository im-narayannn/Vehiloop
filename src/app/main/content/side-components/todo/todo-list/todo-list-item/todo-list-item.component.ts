import { Booking } from './../../todo.model';
import { PRIORITY } from '../../todo.model';
import { Component, HostBinding, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Todo, STATUSES } from '../../todo.model';
import { TodoService } from '../../todo.service';
import { Subscription } from 'rxjs/Subscription';
import { ActivatedRoute } from '@angular/router';

import {Task} from '../../todo.model';
import { PENDING } from '@angular/forms/src/model';

@Component({
    selector     : 'fuse-todo-list-item',
    templateUrl  : './todo-list-item.component.html',
    styleUrls    : ['./todo-list-item.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class FuseTodoListItemComponent implements OnInit, OnDestroy
{

    @Input() task: Task;

    @Input() booking: Booking;


    @Input() todo: Todo;
    tags: any[];
    @HostBinding('class.selected') selected: boolean;
    @HostBinding('class.completed') completed: boolean;
    @HostBinding('class.move-disabled') moveDisabled: boolean;

    onSelectedTodosChanged: Subscription;
    onTagsChanged: Subscription;


    constructor(
        private todoService: TodoService,
        private route: ActivatedRoute
    )
    {
        // Disable move if path is not /all
        // if ( route.snapshot.url[0].path !== 'all' )
        // {
        //     this.moveDisabled = true;
        // }
    }

    ngOnInit()
    {
        // Set the initial values
      //  this.todo = new Todo(this.todo);
        // this.completed = this.todo.completed;

        // Subscribe to update on selected todo change
        this.onSelectedTodosChanged =
            this.todoService.onSelectedTodosChanged
                .subscribe(selectedTodos => {
                    this.selected = false;

                    if ( selectedTodos.length > 0 )
                    {
                        for ( const todo of selectedTodos )
                        {
                            if ( todo.id === this.todo.id )
                            {
                                this.selected = true;
                                break;
                            }
                        }
                    }
                });

        // Subscribe to update on tag change
        this.onTagsChanged =
            this.todoService.onTagsChanged
                .subscribe(tags => {
                    this.tags = tags;
                });
    }

    isTaskPending(task:Task):boolean{
        let result:boolean = false;
        let status:any = task.status;
        if(task.taskSchedule !=null && task.taskSchedule != undefined){
            if(task.taskSchedule.id != null && task.taskSchedule.id != undefined){
                result = false;
            }
        }
        else if (status == 'PENDING'){
            result = true;
        }
        else if (status == 'COMPLETED'){
            result = false;
        }
        else{
            if(task.taskSchedule ==null && task.taskSchedule == undefined){
                let dueDate = new Date(task.dueDate);
                    let currentDate = new Date();
                    if(currentDate > dueDate){
                        result = true;
                    }
            }
        }
        return result;
    }

    ngOnDestroy()
    {
        if(this.onSelectedTodosChanged){
            this.onSelectedTodosChanged.unsubscribe();
        }
        
    }

    removeWatcher(){
        
    }

    getTaskCompletionColor(task:Task){
        let taskCompletionDate = new Date(task.completedOn);
        let taskdueDate        = new Date(task.dueDate);
        if(taskCompletionDate>taskdueDate){
            return "red";
        }
        else{
            return "green";
        }
    }

    getTaskPriorityColor(task:Task){
        let priority = <any>task.priority
        if(priority == PRIORITY[0]){
            return "red";
        }
        else if(priority == PRIORITY[1]){
            return 'yellow';
        }
        else{
            return 'green';
        }

    }

    isTaskHasSchedular(task:Task){
        if(task.taskSchedule){
            if(task.taskSchedule.id){
                return true;
            }
        }
        return false;
    }

    onSelectedChange()
    {
      //  this.todoService.toggleSelectedTodo(this.todo.id);
    }

    /**
     * Toggle star
     */
    toggleStar(event)
    {
        event.stopPropagation();

        this.todo.toggleStar();
      //  this.todoService.updateTodo(this.todo);
    }

    /**
     * Toggle Important
     */
    toggleImportant(event)
    {
        event.stopPropagation();

        this.todo.toggleImportant();
      //  this.todoService.updateTodo(this.todo);
    }

    deleteTask(id:number){
        this.todoService.deleteTask(id);

    }

    /**
     * Toggle Completed
     */
    toggleCompleted(event)
    {
        event.stopPropagation();

        this.todo.toggleCompleted();
      //  this.todoService.updateTodo(this.todo);
    }
}
