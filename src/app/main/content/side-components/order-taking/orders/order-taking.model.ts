export const SUBMITTED = 'SUBMITTED';
export const APPROVED  = 'APPROVED';
export const ONHOLD    = 'ONHOLD';
export const REJECTED  = 'REJECTED';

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

export class OrderList extends Pagination{
    content:Order[];
    constructor(){super()};
}

export class OrderOperation{
    id:number;
    status: string;
    updatedBy:number;
  
    constructor(){}
}
  
export class Order{
    id:number;
    companyId:number;
    outletId:number;
    outletName:string;
    orderDate:Date;
    dueDate:Date;
    agentId:number;
    totalAmount:number;
    amountPaid:number;
    paymentStatus:string;
    status:string;
    agentName:string;
    contactPerson:string;
    // updatedOn:null,
    // createdOn:null,
    // updatedBy:null,
    orderNumber:string;
    orderDetailList:OrderDetails[];

    orderHistory:OrderHistory[];

    constructor(){}
}

export class OrderHistory{
       id       : number;
       status   : string;
       createdOn: Date;
       createdBy: number;
       userName : string;
}

export class OrderDetails{
    id:number
    item:Item;
    itemQuantity:number;
    discount:string;
    offerId:string;
    updatedOn:Date;
    updatedBy:string;

    constructor(){}
}

export class PaginateValue{
    length:number;
    pageIndex:number;
    pageSize:number;
    constructor(){};
}
  
export class Item{
    id:number;
    name:string;
    unitInStock:number;
    unitInOrder:number;
    unitPrice:number;
    companyId:number;
    createdOn:Date;
    updatedOn:Date;
    updatedBy:string;
    createdBy:string;
    itemImageList:Image[];
    itemDetail:ItemDetal;

    constructor(){}
}

export class Image{
    id:number;
    imagePath:string;
    constructor(){}
}

export class ItemDetal{
    id:number;
    shortDescription:string;
    longDescription:string;
    isActive:boolean;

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
   // public userEvent:UserEvent;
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
    constructor(){}
  }