import { FuseUtils } from '../../../../../../core/fuseUtils';
import { MatChipInputEvent } from '@angular/material';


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

export class ProductList extends Pagination{
    content:Product[];
    constructor(){super()}
}

  export class RequestPage{
  length:number;
  pageIndex:number;
  pageSize:number;
  constructor(){};
}

export class Product{
    id: number;
    name: string;
    unitPrice: number;
    unitInOrder: number;
    unitInStock: number;
    companyId: number;
    agentIdList: number[];
    categoryListIds:number[];
    createdOn: string;
    itemDetail: ProductDetail;
    firstCategoryBelongTo: string;
    categoryList: Category[];
    itemImageList: ProductImage[];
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
  
  
  export class UserActivity extends Pagination{
    content:Array<User>;
    last:boolean;
    numberOfElements:number;
    sort:string;
    first:boolean;
    singleUserData:User;
    constructor(){super();};
  }
  

export class ProductDetail{
    id: number;
    shortDescription: string;
    longDescription: string;
    isActive: boolean;
    constructor(){}
}

export class Category{
  id: number;
  name: string;
  categoryImagePath:string;
  childCategory:Category[];
  companyId:number;

  constructor(){}
}

export class CategoryList extends Pagination{
    
    content:Category[];
    constructor(){super()};

}

export class ProductImage{
  id: number;
  imagePath: string;

  constructor(){}
}

export class DropDown{
    id:string;
    itemName: string;

    constructor(){}
}