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

export class Role{
  id:number;
  name:string;
}

export class UserBasicDetailList extends Pagination{
  content  : UserBasicDetail[];
  constructor(){ super()};
}

export class UserBasicDetail{
  id         : number;
  firstName  : string;
  middleName : string;
  lastName   : string;
  imagePath  : string;
  selected   : boolean = false;
  constructor(){}
}

export class OutletSearch{
  id:number;
  name:string;
  address:Address;
  category:string;
  contactPerson:string;
  contactPersonDesignation:string;
  contactNumber:number;
  expectedBusiness:string;
  status:string;
  latitude:number;
  longitude:number;
  addressDetail:string;
  cityName:string;
  region:string;
  isActive: true;
  aadharNumber:number;
  panNumber:string;
  gstNumber:string;
  constructor(){}
}

export class OutletList extends Pagination{
  content:OutletSearch[];
  constructor(){super()}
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

  constructor(){
    super();
  };
}

export class Outlet{
  name:string;
  category:string;
  contactPerson:string;
  contactPersonDesignation:string;
  contactNumber:number;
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

export class Customer{
  id:number;
  name:string;
  mobile:number;
  email:string;
  constructor(){}
}

export class CustomerList extends Pagination{
  content:Customer[];
  constructor(){super();}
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


// export class Country{
//   id:number;
//   iso:string;
//   name:string;
//   niceName:string;
//   iso3:string;
//   numCode:number;
//   phoneCode:number;
//   constructor() {};
// }

// export class City{
//   id:number;
//   name:string;
//   state:State;
// }


export class OutletApprove{
  outletId:number;
  outletName: string;
  status: string;
  cityName:string;
  region:string;
  constructor(){}
}

export class PendingOutlets extends Pagination{
  content:OutletApprove[];
}

// export class State{
//   id:number;
//   name:string;
//   country:Country;
// }

export class Address{
  id:number;
  addressLine1:string;
  addressLine2:string;
  landmark:string;
  city:any;
  state:any;
  country:any;
  pincode:string;
  longitude:number;
  latitude:number;
  primaryAddress:boolean;
  billingAddress:boolean;
  shippingAddress:boolean;

  constructor(){}
}

export class City{
  id:number;
  name:string;
}
export class State{
  id:number;
  name:string;
}
export class Country{
  id:number;
  name:string;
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


export class DropDown{
  id:string;
  itemName: string;

  constructor(){}
}