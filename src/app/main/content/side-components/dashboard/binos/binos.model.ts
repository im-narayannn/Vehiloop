import { OutletSearch } from './../../outlets-new/outlet-new.model';
export class Activities{
  public _embedded:Array<User>;
  public page:Pagination;
  constructor(){}
}

export class PaginateValue{
  length:number;
  pageIndex:number;
  pageSize:number;
  constructor(){};
}

export class CompletedTask{
  id: number;
  name: string;
  completedOn: Date;
  dueDate:Date;
  currentAssignee: number;
  assigneeName:string;
  userName: string;
  latitude: number;
  longitude: number; 
  outlet: OutletSearch
  constructor(){}
}

export class User{
  public id:number
  public userId:number;
  public firstName:string;
  public middleName:string;
  public lastName:string;
  public imagePath:string;
  public completedTask:number;
  public totalTask:number;
  public latitude:number;
  public longitude:number;
  public lastTimestamp:string;
  public userEvent:UserEvent;
  public batteryLevel:number;
  public deviceId:string;
  public playActive:boolean;
  public workTimeDuration:string;
  public haltTime:string;
  public hours:string;
  public minutes:string;
  public firstAttendanceIn:string;
  public lastAttendanceOut:string;
  public recordedOn:string;
  public phoneNo:string;
  public emailId:string
  constructor(){}
}

export class Pagination{
  public size:number;
  public totalElements:number;
  public totalPages:number;
  public number:number;
}


export class UserActivity extends Pagination{
  content:Array<User>;
  last:boolean;
  numberOfElements:number;
  sort:string;
  first:boolean;
  singleUserData:User;
  
  constructor(){super()};
}
 




export class LineMapObject{
  map:LineMap[];
  constructor(){}
}

export class LineMap{
  name:string;
  series:MapValue[];
  constructor(){}
}

export class MapValue{
  name:string;
  value:number;
  constructor(){}
}
export class TaskCards{

  openTask:number;
  pendingTask: number;
  completedTask:number;
  totalTask: number;
  date     : Date;
  constructor(){}
}



export class CompletedTaskList extends Pagination{
  content:CompletedTask[];
}

export class TaskCardsList extends Pagination{
  content:TaskCards[];
  constructor(){super()};
}

export class UserConnectivity{
  onlineUsers:number;
  offlineUsers:number;
  totalUsers:number;

  constructor(){}
}

export class ResultDay{
  key:number;
  value:string;
}


export class UserEvent{
  id:number;
  event:string;
  description:string;
  viewId:number;

  constructor(){}
}

export class Links{
  self:Url;
  userActivity:Url;
  userEvent:Url;
  constructor(){};
}

export class Url{
  href:string;
  constructor(){};
}

export class Attendance{
  presentUsers  : number;
  absentUsers   : number;
  totalUsers    : number;
  date          : Date;
  constructor(){}
}

export class AttendanceList extends Pagination{
  content:Attendance[];
  constructor(){super()};
}
/*
"content": [
   {
     "id": 1,
     "userId": 100,
     "latitude": 30.703208,
     "longitude": 76.701539,
     "recordedOn": "2018-02-23T19:03:00Z",
     "createdOn": "2018-02-23T19:13:00Z",
     "userEvent": {
       "id": 1,
       "description": "ATTND_IN"
     },
     "batteryLevel": 45,
     "deviceId": "Blackberry-IMEI-9382"
   }
 ],
 "last": true,
 "totalElements": 1,
 "totalPages": 1,
 "sort": [
   {
     "direction": "DESC",
     "property": "recordedOn",
     "ignoreCase": false,
     "nullHandling": "NATIVE",
     "ascending": false,
     "descending": true
   }
 ],
 "first": true,
 "numberOfElements": 1,
 "size": 10,
 "number": 0
}
*/
