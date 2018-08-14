import { UserEvent } from '../../../main/content/side-components/dashboard/binos/binos.model';
export const ROUTE_SERVICE = "http://maps.xyloop.com/route/v1";

export class Size{
    width   : number;
    height  : number;

    constructor(){};
}

export class CustomLatLng{
    lat:number;
    lng:number;

    //constructor(){}
}


export class MarkerSpecs{
    id                  : number;
    size                : Size;
    userImagePath       : string;
    iconImagePath       : string;
    popupText           : string;
    lat                 : number;
    lng                 : number;
    riseOnHover         : boolean;
    
    userName            : string;
    taskName            : string;
    lastSeen            : any;
    assignedTaskDate    : any;
    taskCompletionDate  : any;
    dueDate             : any;
    userEvent           : UserEvent;
    recordedOn          : string;
    assigneeName        : string;
    currentAssignee     : string;
    completedOn         : string;
    outletName          : string;
    outletAddress       : string;

    _isUserIcon            :boolean;
    _isWaypoint            :boolean;
    _isDestination         :boolean;
    _isTaskCompleted       :boolean;
    _isOutletIcon          :boolean;
    _attendanceIn          :boolean  ;
    _attendanceOut         :boolean  ;
    _gpsOn                 :boolean  ;
    _gpsOff                :boolean  ;  
    _breakOn               :boolean  ; 
    _breakOff              :boolean  ;
    _batteryLow            :boolean  ;
    _meeting               :boolean  ;
    _driving               :boolean  ;
    _stationary            :boolean  ;
    _airModeOn             :boolean  ;
    _gpsOfDueToBatterySave :boolean  ;
    constructor(){};
}