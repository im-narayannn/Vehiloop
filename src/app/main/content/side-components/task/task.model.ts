
export class Pagination{
  first:boolean;
  last:boolean;
  number:number;
  numberOfElements:number;
  pageable:any;
  size:number;
  sort:string;
  total:number;
  totalElements:number;
  totalPages:number;
}


export class ManagerTasks extends Pagination{
  content:Task[];
  last:boolean;
  totalElements:number;
  totalPages:number;
  sort:string;
  first:boolean;
  numberOfElements:number;
  size:number;
  number:number;

  constructor(tast?){ super()}

}


export class Day{
  name:string;
  short:string;
  selected:boolean;
}

export const DAYS=[
      {
        name:"SUNDAY",
        short:"S",
        selected:false
      },
      {
        name:"MONDAY",
        short:"M",
        selected:false
      },
      {
        name:"TUESDAY",
        short:"T",
        selected:false
      },
      {
        name:"WEDNESDAY",
        short:"W",
        selected:false
      },
      {
        name:"THURSDAY",
        short:"T",
        selected:false
      },{
        name:"FRIDAY",
        short:"F",
        selected:false
      }
      ,{
        name:"SATURDAY",
        short:"S",
        selected:false
      }

    ]



export class Task{
    id:number;
    name:string;
    description:string;
    priority:PRIORITY;
    status:STATUSES;
    createdBy:number;
    createdOn:Date;
    dueDate:Date;
    moduleId:number;
    parentTask:string;
    currentAssignee:number;
    updatedOn:string;
    completedOn:Date;
    outletId:number;
    updatedBy:number;
    teamId:number;
    taskType:TASK_TYPE;
    taskSchedule:TaskSchedule;
    taskOnCompletionInfo:TaskOnCompletionInfo;
    taskActivity:TaskActivity[];
    isWatcher:boolean;
    constructor(task?){}
}

export enum PRIORITY {
  HIGH,
  MEDIUM,
  LOW
}

export namespace PRIORITY {

  export function values() {
    return Object.keys(PRIORITY).filter(
      (type) => isNaN(<any>type) && type !== 'values'
    );
  }
}

export enum STATUSES {
  OPEN,
  PENDING,
  COMPLETED
}

export namespace STATUSES {

  export function values() {
    return Object.keys(STATUSES).filter(
      (type) => isNaN(<any>type) && type !== 'values'
    );
  }
}

export enum TASK_TYPE {
  VISIT,
  MISC
}

export namespace TASK_TYPE {

  export function values() {
    return Object.keys(TASK_TYPE).filter(
      (type) => isNaN(<any>type) && type !== 'values'
    );
  }
}

export class Module{
  id:number;
  name:string;
  constructor(){}
}


export enum FREQUENCY_TYPE{
  DAY,
  DATE,
  ALL
}

export namespace FREQUENCY_TYPE {

  export function values() {
    return Object.keys(FREQUENCY_TYPE).filter(
      (type) => isNaN(<any>type) && type !== 'values'
    );
  }
}




export class TaskOnCompletionInfo{
  id:number;
  taskType:TASK_TYPE;
  taskTypeId:number;
  latitude:number;
  longitude:number;

  constructor(taskOnCompletionInfo?){}
}

export class TaskActivity{
  id:number;
  userId:number;
  comment:string;
  commentedOn:Date;
  userActivityEvent:string;

  constructor(){}
}

export class TaskSchedule{
  id:number;
  startDate:Date;
  endDate:Date;
  frequencyType:FREQUENCY_TYPE;
  frequency:string;

  constructor(){}
}


            // Task new Model

export class TaskSearch{
  content:any[];
  last:boolean;
  totalPages:number;
  totalElements:number;
  sort:string;
  first:boolean;
  numberOfElements:number;
  size:number;
  number:number;
  constructor(){}
}
