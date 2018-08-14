import {Injectable} from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {UserActivity,User, CompletedTaskList} from '../../../main/content/side-components/dashboard/binos/binos.model';
import { IMAGE_END_POINT } from '../../security/global';

export const ATTND_IN = "ATTND_IN";
export const ATTND_OUT = "ATTND_OUT";
export const GPS_ON   = "GPS_ON";
export const GPS_OFF   = "GPS_OFF";
export const BREAK_ON   = "BREAK_ON";
export const BREAK_OFF   = "BREAK_OFF";
export const BATTERY_LOW   = "BATTERY_LOW";
export const MEETING   = "MEETING";
export const LOGD_IN   = "LOGD_IN";
export const LOGD_OUT   = "LOGD_OUT";
export const DRIVING   = "DRIVING";
export const STATIONARY   = "STATIONARY";
export const MOVING   = "MOVING";
export const GPS_OFF_D_BS   = "GPS_OFF_D_BS";
export const ATTND_OFF   = "ATTND_OFF";
export const AIR_MODE_ON = "AIR_MODE_ON";
export const TASK_COMPLETED = "TASK_COMPLETED";


@Injectable()
export class BinosCommonService{

    downloadImagePath = IMAGE_END_POINT;
    



    getUserImage(value:User):string{
        let imagePath:string;
        if(value.imagePath != null && value.imagePath!= undefined){
          imagePath = this.downloadImagePath+value.imagePath;
        }
        else{
          imagePath = "assets/images/avatars/profile.jpg";
        }
        return imagePath;
    }

} 