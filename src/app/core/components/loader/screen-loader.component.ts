import {Component,Input} from '@angular/core';

@Component({
    selector:"xyloop-screen-loader",
    styles:["./screen-loader.component.scss"],
    templateUrl:"./screen-loader.component.html"
})
export class ScreenLoader{

@Input() isResultsLoading:boolean;
}