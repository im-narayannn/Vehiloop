import { HttpRestClientService } from './../../../../../../core/security/http-client.service';
import { TodoService } from './../../todo.service';
import { Subscription } from 'rxjs/Subscription';
import { CommonService, DEFAULT_USER_IMAGE_PATH } from './../../../../../../core/services/common.service';
import { IMAGE_END_POINT } from './../../../../../../core/security/global';
import { SessionHelperService } from './../../../../../../core/security/session-helper.service';
import { TaskActivity, Task, TaskId } from './../../todo.model';
import { FusePerfectScrollbarDirective } from './../../../../../../core/directives/fuse-perfect-scrollbar/fuse-perfect-scrollbar.directive';
import { AfterViewInit, Component, OnInit, ViewChild, ViewChildren, Input, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { User } from '../../../users-new/users.model';
import { LOGGEDINUSER } from '../../../../../../core/services/common.service';


@Component({
    selector   : 'xyloop-chat-view',
    templateUrl: './chat-view.component.html',
    styleUrls  : ['./chat-view.component.scss']
})
export class ChatViewComponent implements OnInit, AfterViewInit,OnDestroy
{
    user: any;
    chat: any;
    dialog: any;
    contact: any;
    replyInput: any;
    selectedChat: any;
    @ViewChild(FusePerfectScrollbarDirective) directiveScroll: FusePerfectScrollbarDirective;
    @ViewChildren('replyInput') replyInputField;
    @ViewChild('replyForm') replyForm: NgForm;

    downloadImagePath:string = IMAGE_END_POINT;

    replyMessage:string;

    _updateTaskActivityEndPoints:string = "tasks/task/saveTaskActivity";

    @Input('comments') comments:TaskActivity[];
    loggedInUser:User = new User();
    
    onCurrentTaskChanged:Subscription;

    task:Task;

    constructor(private sessionHelper:SessionHelperService,
                private commonService:CommonService,
                private todoService:TodoService,
                private restClient: HttpRestClientService)
    {
    }

    // ngOnChanges(changes: SimpleChanges){
    //     for (let propName in changes) {
    //       let change = changes[propName];
    //       if(propName === 'comments'){
    //         this.comments=change.currentValue;
    //       }
    //     }
    // }


    getUserImage(comment:TaskActivity){
        let image = DEFAULT_USER_IMAGE_PATH;
        if(comment.userImagePath){
            image = this.downloadImagePath+comment.userImagePath;
        }
        return image;
    }

    ngOnInit()
    {
        // this.user = this.chatService.user;
        // this.chatService.onChatSelected
        //     .subscribe(chatData => {
        //         if ( chatData )
        //         {
        //             this.selectedChat = chatData;
        //             this.contact = chatData.contact;
        //             this.dialog = chatData.dialog;
        //             this.readyToReply();
        //         }
        //     });
        this.loggedInUser = this.sessionHelper.get(LOGGEDINUSER);
        this.replyMessage = "";
        this.onCurrentTaskChanged = this.todoService.onCurrentTaskChanged
        .subscribe(([task,formType])=>{
            if(task && formType === 'edit'){
                this.task = task;
                this.comments =task.taskActivity;
                // this.
                // this.buttonLabel= "Update";
                // this.parseTaskImageList(this.task);
        }
        });

    }

    ngAfterViewInit()
    {
        this.replyInput = this.replyInputField.first.nativeElement;
        this.readyToReply();
    }

    selectContact()
    {
       // this.chatService.selectContact(this.contact);
    }

    readyToReply()
    {
        setTimeout(() => {
            this.replyForm.reset();
            this.focusReplyInput();
            this.scrollToBottom();
        });

    }

    focusReplyInput()
    {
        setTimeout(() => {
            this.replyInput.focus();
        });
    }

    scrollToBottom(speed?: number)
    {
        speed = speed || 400;
        if ( this.directiveScroll )
        {
            this.directiveScroll.update();

            setTimeout(() => {
                this.directiveScroll.scrollToBottom(0, speed);
            });
        }
    }

    reply(event)
    {
        // Message
        this.scrollToBottom();
        let taskActivity = new TaskActivity();
        taskActivity.comment = this.replyMessage.trim();
        taskActivity.userActivityEvent = null;
        taskActivity.userId = this.loggedInUser.id;
        taskActivity.commentedOn = new Date();
        taskActivity.task = new TaskId();
        taskActivity.task.id = this.task.id;
        // Add the message to the chat
        this.comments.push(taskActivity);
        let sendingData:TaskActivity = JSON.parse(JSON.stringify(taskActivity));
        sendingData.commentedOn = <any>this.commonService.convertDateTimeLocalToGMT(null,null,sendingData.commentedOn);
        this.restClient.postData(this._updateTaskActivityEndPoints,sendingData).subscribe(
            value=>{
                if(value){
                    this.replyMessage = "";
                }
            },
            error=>{
                this.restClient.showMessage(" Message not send please try later ");
            }
        )

        // Update the server
        // this.chatService.updateDialog(this.selectedChat.chatId, this.dialog).then(response => {
        //     this.readyToReply();
        // });

    }
    ngOnDestroy(){
        this.onCurrentTaskChanged.unsubscribe();
    }
}
