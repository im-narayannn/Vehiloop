import {Input,Directive,HostListener,ElementRef} from '@angular/core';

@Directive({
  selector:'[lengthOfString]'
})
export class StringLength{
  constructor(private elementRef:ElementRef){}

  @Input() lengthOfString:number;
  @HostListener('keydown',['$event']) onKeyDown(event){
    let e=<KeyboardEvent>event;
    if(!(this.elementRef.nativeElement.value.length<this.lengthOfString) && e.keyCode!=8&&e.keyCode!=9 && event.keyCode != 46){
      e.preventDefault();
    }
  }
}
