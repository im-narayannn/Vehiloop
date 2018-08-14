import { NgModule } from "@angular/core";

import { Ng2UploaderModule } from 'ng2-uploader';
import {ImageUploaderComponent} from './image-uploader.component'

@NgModule({
    imports:[Ng2UploaderModule],
    declarations:[ImageUploaderComponent],
    exports:[ImageUploaderComponent]
})
export class XyImageUploaderModule{}