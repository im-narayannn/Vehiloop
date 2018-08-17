export class Todo
{
    id: string;
    title: string;
    notes: string;
    startDate: string;
    dueDate: boolean;
    completed: boolean;
    starred: boolean;
    important: boolean;
    deleted: boolean;
    tags: [
        {
            'id': number,
            'name': string,
            'label': string,
            'color': string
        }
    ];

    constructor(todo)
    {
        {
            this.id = todo.id;
            this.title = todo.title;
            this.notes = todo.notes;
            this.startDate = todo.startDate;
            this.dueDate = todo.dueDate;
            this.completed = todo.completed;
            this.starred = todo.starred;
            this.important = todo.important;
            this.deleted = todo.deleted;
            this.tags = todo.tags;
        }
    }

    toggleStar()
    {
        this.starred = !this.starred;
    }

    toggleImportant()
    {
        this.important = !this.important;
    }

    toggleCompleted()
    {
        this.completed = !this.completed;
    }

    toggleDeleted()
    {
        this.deleted = !this.deleted;
    }
}


export const taskCompleteOptions = [{key:false,value:"No"},{key:true,value:"Yes"}];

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


export class TaskList extends Pagination{
  content:Task[];

  constructor(){ super()}
}

export const COMPLETION = "COMPLETION";
export const SIGNATURE = "SIGNATURE"

export class Day{
  name:string;
  short:string;
  selected:boolean;

  constructor(){}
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

export class TaskSearch{
  searchKeyword:string;
  status:string;
  priority:string;
  dueDate:boolean;
  duedf:Date;
  duedt:Date;
  createdf:Date;
  createdt:Date;
  repetitive:boolean;
  sortBy:string;
  customDirection:string;
  constructor(){
    
  }
}


export class Task{
    id:number;
    name:string;
    description:string;
    priority:PRIORITY;
    status:STATUSES;
    createdBy:number;
    createdOn:any;
    dueDate:any;
    moduleId:number;
    createdByMobile:number;
    createdByName:number;
    parentTask:string;
    currentAssignee:number;
    currentAssigneeMobile:number;
    currentAssigneeName:string;
    updatedOn:any;
    updatedByMobile:number;
    updatedByName:string;
    completedOn:any;
    outletId:number;
    outletName:string;
    outletAddress:string;
    updatedBy:number;
    teamId:number;
    taskType:TASK_TYPE;
    schedularType:string;
    taskSchedule:TaskSchedule;
    taskOnCompletionInfo:TaskOnCompletionInfo;
    taskActivity:TaskActivity[];
    isWatcher:boolean;
    uploadImage:boolean;
    taskImageList:TaskImage[];

    uploadSignature:boolean;
    constructor(task?){}
}

export class Booking{
  id:number;
  description:string;
  priority:PRIORITY;
  status:STATUSES;
  createdBy:number;
  createdOn:any;
  pickUpDate:any;
  customerId:number;
  bookingType:string;
  pickUpAddress:any;
  dropAddress:any;
  moduleId:number;
  createdByMobile:number;
  createdByName:number;
  parentTask:string;
  currentAssignee:number;
  currentAssigneeMobile:number;
  currentAssigneeName:string;
  updatedOn:any;
  updatedByMobile:number;
  updatedByName:string;
  completedOn:any;
  outletId:number;
  outletName:string;
  outletAddress:string;
  updatedBy:number;
  teamId:number;
  taskType:TASK_TYPE;
  schedularType:string;
  taskSchedule:TaskSchedule;
  taskOnCompletionInfo:TaskOnCompletionInfo;
  comments:TaskActivity[];
  isWatcher:boolean;
  uploadImage:boolean;
  taskImageList:TaskImage[];

  uploadSignature:boolean;
  constructor(booking?:Booking){
      this.pickUpAddress  = new PickAndDropAddress();
      this.dropAddress = new PickAndDropAddress();
      this.pickUpDate     = new Date();
      this.uploadImage    = taskCompleteOptions[0].key;
      this.uploadSignature= taskCompleteOptions[0].key; 
  }
}

export class Customer{
  id:number;
  name:string;
  email:string;
  mobile:string;
}

export class  PickAndDropAddress{
  id:number;
  completeAddress:string;
  latitude:number;
  longitude:number;

  constructor(){};

}

export class TaskActivity{
  id:number;
  userId:number;
  comment:string;
  commentedOn:Date;
  userActivityEvent:string;
  updatedOn:Date;
  userImagePath:string;
  userName:string;
  task:TaskId
  constructor(){}
}

export class TaskId{
  id:number;
  constructor(){}
}

export class TaskImage{
  imagePath:string;
  imageType:string;
}

export class TaskImageClass{
  source:string;
  alt:string;
  title:string;

  constructor(){};
}

export class User{
  id:number;
  image:string;
  firstName:string;
  middleName:string;
  lastName:string;
  email:string;
  contact:number;
  status:boolean;

  createdBy:any;
  createdOn:any;
  updatedBy:any;
  companyDetail:any;
  imagePath:any;

  constructor(user?){};
}

export class Outlet{
  id:number;
  name:number;
  category:string;
  contactPerson:string;
  contactPersonDesignation:string;
  contactNumber:number;
  expectedBusiness:string;
  constructor(){}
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
  MISC,
  DELIVERY,
  COLLECTION,
  LEAD
}

export class TaskType{
  key:string;
  value:string;

  constructor(){}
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



export class TaskSchedule{
  id:number;
  startDate:Date;
  endDate:Date;
  frequencyType:string;
  frequency:string;

  constructor(){}
}
