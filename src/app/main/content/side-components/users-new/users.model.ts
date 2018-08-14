import { FuseUtils } from '../../../../core/fuseUtils';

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
export class Contact
{
    id: string;
    name: string;
    lastName: string;
    avatar: string;
    nickname: string;
    company: string;
    jobTitle: string;
    email: string;
    phone: string;
    address: string;
    birthday: string;
    notes: string;
    constructor(contact)
    {
    }
}

export class Outlet{
  id:number;
  name:string;
}
export class Role{
  id:number;
  name:string;
}


export class PlanSubscription{
  id:number;
  from:Date;
  validity:number;
  users:number;
  modules:Module[];

  constructor(){}
}

export class PendingUserObject extends Pagination{
  content:PendingUser[];
  constructor(){
    super();
  };
}

export class PendingUser{
  firstName:string;
  lastName:string;
  accountId:number;
  emailId:string;
  phoneNo:number;
  status:string;
  constructor(){}
}


export class Module{
  id:number;
  name:string;
  handler:any;
  hibernateLazyInitializer:any;

  constructor(module?){}
}


export class AccountAccesses{
  id:number;
  planSubscription:PlanSubscription;

  constructor(accountAccesses?){
    // this.id = accountAccesses.id || FuseUtils.generateGUID();
    // this.planSubscription = accountAccesses.planSubscription || new PlanSubscription();
  }
}

export class Plans{
  id:number;
  name:string;

  constructor(){}
}

export class AccountAddress{
  id:number;
  address:Address;
  constructor(){};
}

export class User{
  id:number;
  emailId:string;
  phoneNo:number;
  password:string;
  accountDetail:AccountDetails;
  devices:any;
  accountAddresses:AccountAddress[];
  plans:Plans;
  accountStatus:AccountStatus;
  constructor(user?){
    {
    }
  }
}

export class AccountStatus{
  id:number;
  status:string;
}

export class UserSearch extends Pagination{
  content:User[];
  constructor(){
    super()
  };
}

export class AccountDetails{
  id:number;
  firstName:string;
  lastName:string;
  middleName: string;
  status:boolean;
  createdBy:any;
  createdOn:Date;
  updatedBy:any;
  companyDetail:any;
  imagePath:string;

  constructor(account?){
  }

}


export class Country{
  id:number;
  iso:string;
  name:string;
  niceName:string;
  iso3:string;
  numCode:number;
  phoneCode:number;
  constructor() {};
}

export class City{
  id:number;
  name:string;
  state:State;
}

export class State{
  id:number;
  name:string;
  country:Country;
}

export class Address{
  id:number;
  addressLine1:string;
  addressLine2:string;
  landmark:string;
  city:City;
  pincode:string;
  longitude:number;
  latitude:number;
  primaryAddress:boolean;
  billingAddress:boolean;
  shippingAddress:boolean;
  handler:any;
  hibernateLazyInitializer:any

  constructor(){}
}

// "id":116,
// "addressLine1":"hno 271",
// "addressLine2":"test",
// "landmark":"landmark",
// "city":{},
// "pincode":"160059",
// "longitude":456.34,
// "latitude":345.456,
// "primaryAddress":true,
// "billingAddress":null,
// "shippingAddress":true,
// "handler":{},
// "hibernateLazyInitializer":{


export class Status{
  id:boolean;
  value:string;
  constructor(status?){}
}
